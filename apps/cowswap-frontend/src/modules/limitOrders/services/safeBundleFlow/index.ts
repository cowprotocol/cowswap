import {
  captureError,
  getOrderSentryTags,
  ERROR_TYPES,
  normalizeError,
  isRejectRequestProviderError,
} from '@cowprotocol/common-utils'
import { SigningScheme } from '@cowprotocol/cow-sdk'
import { UiOrderType } from '@cowprotocol/types'
import { BatchNotSubmittedError } from '@cowprotocol/wallet'
import type { MetaTransactionData } from '@safe-global/types-kit'

import { tradingSdk } from 'tradingSdk/tradingSdk'

import { type BaseOrder, OrderStatus, rejectHiddenPresignOrder } from 'legacy/state/orders/actions'
import { partialOrderUpdate } from 'legacy/state/orders/utils'
import { mapUnsignedOrderToOrder, wrapErrorInOperatorError } from 'legacy/utils/trade'

import { removePermitHookFromAppData } from 'modules/appData'
import { fireOnBeforeApprovalHook } from 'modules/injectedWidget'
import { LOW_RATE_THRESHOLD_PERCENT } from 'modules/limitOrders/const/trade'
import { PriceImpactDeclineError, SafeBundleFlowContext } from 'modules/limitOrders/services/types'
import { calculateLimitOrdersDeadline } from 'modules/limitOrders/utils/calculateLimitOrdersDeadline'
import { buildApproveTx } from 'modules/operations/bundle/buildApproveTx'
import { buildZeroApproveTx } from 'modules/operations/bundle/buildZeroApproveTx'
import { emitPostedOrderEvent } from 'modules/orders'
import { addPendingOrderStep } from 'modules/trade/utils/addPendingOrderStep'
import { logTradeFlow } from 'modules/trade/utils/logger'
import { TradeFlowAnalyticsContext } from 'modules/trade/utils/tradeFlowAnalytics'
import { shouldZeroApprove as shouldZeroApproveFn } from 'modules/zeroApproval'

import { getSwapErrorMessage } from 'common/utils/getSwapErrorMessage'

import { TradeFlowParams } from '../../hooks/useTradeFlowParams'

const LOG_PREFIX = 'LIMIT ORDER SAFE BUNDLE FLOW'

// TODO: Break down this large function into smaller functions
// eslint-disable-next-line max-lines-per-function
export async function safeBundleFlow(
  params: SafeBundleFlowContext,
  { priceImpact, confirmPriceImpactWithoutFee, analytics, beforeTrade, settingsState, config }: TradeFlowParams,
): Promise<string> {
  logTradeFlow(LOG_PREFIX, 'STEP 1: confirm price impact')
  const isTooLowRate = params.rateImpact < LOW_RATE_THRESHOLD_PERCENT

  if (!isTooLowRate && priceImpact.priceImpact && !(await confirmPriceImpactWithoutFee(priceImpact.priceImpact))) {
    throw new PriceImpactDeclineError()
  }

  const { account, recipientAddressOrName, sellToken, buyToken, inputAmount, outputAmount, isSafeWallet } =
    params.postOrderParams

  const tracking = getBundleTracking(isSafeWallet, params.bundleConnectorId)
  const amountToApprove = params.amountToApprove ?? BigInt(inputAmount.quotient.toString())

  await fireOnBeforeApprovalHook({
    sellCurrency: sellToken,
    sellAmount: amountToApprove,
    walletAddress: account,
    spenderAddress: params.spender,
  })

  params.postOrderParams.appData = await removePermitHookFromAppData(params.postOrderParams.appData, params.typedHooks)

  const swapFlowAnalyticsContext: TradeFlowAnalyticsContext = {
    account,
    recipient: recipientAddressOrName,
    recipientAddress: recipientAddressOrName,
    marketLabel: [sellToken.symbol, buyToken.symbol].join(','),
    orderType: UiOrderType.LIMIT,
  }

  logTradeFlow(LOG_PREFIX, 'STEP 2: send transaction')
  analytics.approveAndPresign({
    ...swapFlowAnalyticsContext,
    quoteId: params.postOrderParams.quoteId,
    allowsOffchainSigning: params.postOrderParams.allowsOffchainSigning,
  })
  beforeTrade?.()

  const { chainId, postOrderParams, spender, dispatch } = params

  const validTo = calculateLimitOrdersDeadline(settingsState, params.quoteState)

  let orderUid: string | undefined
  let walletSubmissionStarted = false

  try {
    // For now, bundling ALWAYS includes 2 steps: approve and presign.
    // In the feature users will be able to sort/add steps as they see fit
    logTradeFlow(LOG_PREFIX, 'STEP 2: build approval tx')
    const approveTx = await buildApproveTx({
      tokenAddress: sellToken.address,
      spender,
      amountToApprove,
    })

    logTradeFlow(LOG_PREFIX, 'STEP 3: post order')
    const {
      orderId,
      signature,
      signingScheme,
      orderToSign: unsignedOrder,
    } = await wrapErrorInOperatorError(() =>
      tradingSdk.postLimitOrder(
        {
          sellAmount: postOrderParams.inputAmount.quotient.toString(),
          buyAmount: postOrderParams.outputAmount.quotient.toString(),
          sellToken: postOrderParams.sellToken.address,
          buyToken: postOrderParams.buyToken.address,
          sellTokenDecimals: postOrderParams.sellToken.decimals,
          buyTokenDecimals: postOrderParams.buyToken.decimals,
          kind: postOrderParams.kind,
          partiallyFillable: postOrderParams.partiallyFillable,
          receiver: postOrderParams.recipient,
          validTo,
          quoteId: postOrderParams.quoteId,
        },
        {
          appData: postOrderParams.appData.doc,
          additionalParams: {
            signingScheme: SigningScheme.PRESIGN,
          },
        },
      ),
    )
    orderUid = orderId

    const order = mapUnsignedOrderToOrder({
      unsignedOrder,
      additionalParams: {
        ...postOrderParams,
        orderId,
        signingScheme,
        signature,
      },
    })

    logTradeFlow(LOG_PREFIX, 'STEP 4: add order, but hidden')
    addPendingOrderStep(
      {
        id: orderId,
        chainId: chainId,
        order: {
          ...order,
          status: OrderStatus.PRESIGNATURE_PENDING,
          isHidden: true,
          isNonSafePresignBundle: !isSafeWallet,
        },
        isSafeWallet,
      },
      dispatch,
    )

    logTradeFlow(LOG_PREFIX, 'STEP 5: build presign tx')
    const presignTx = await tradingSdk.getPreSignTransaction({ orderUid: orderId })

    logTradeFlow(LOG_PREFIX, 'STEP 6: send approval and presign bundle')
    const safeTransactionData = await buildBundleTransactions(params, config, amountToApprove, approveTx, presignTx)

    walletSubmissionStarted = true
    const bundleId = await sendTrackedBundle(params, safeTransactionData, orderId)

    logTradeFlow(LOG_PREFIX, 'STEP 7: track bundle and unhide order')
    partialOrderUpdate(
      {
        chainId: chainId,
        order: {
          id: order.id,
          ...tracking(bundleId),
          isHidden: false,
        },
        isSafeWallet,
      },
      dispatch,
    )
    emitPostedOrderEvent({
      chainId,
      id: orderId,
      orderCreationHash: isSafeWallet ? bundleId : undefined,
      kind: postOrderParams.kind,
      quoteId: postOrderParams.quoteId,
      receiver: recipientAddressOrName,
      inputAmount,
      outputAmount,
      owner: account,
      uiOrderType: UiOrderType.LIMIT,
    })

    analytics.sign(swapFlowAnalyticsContext)

    return orderId
  } catch (err: unknown) {
    const error = normalizeError(err)

    rejectUnsubmittedNonSafeOrder(params, orderUid, walletSubmissionStarted)

    logTradeFlow(LOG_PREFIX, 'STEP 8: ERROR: ', error)
    const swapErrorMessage = getSwapErrorMessage(error, chainId)

    captureError(
      error,
      ERROR_TYPES.ON_SWAP,
      { swapErrorMessage },
      getOrderSentryTags({ orderUid, quoteId: postOrderParams.quoteId }),
    )
    analytics.error(error, swapErrorMessage, swapFlowAnalyticsContext)

    throw error
  }
}

async function buildBundleTransactions(
  params: SafeBundleFlowContext,
  config: TradeFlowParams['config'],
  amountToApprove: bigint,
  approveTx: Awaited<ReturnType<typeof buildApproveTx>>,
  presignTx: Awaited<ReturnType<typeof tradingSdk.getPreSignTransaction>>,
): Promise<MetaTransactionData[]> {
  const {
    postOrderParams: { sellToken },
    spender,
  } = params
  if (!approveTx.to || !approveTx.data) throw new Error('Invalid approval transaction')
  const safeTransactionData: MetaTransactionData[] = [
    { to: approveTx.to, data: approveTx.data, value: '0', operation: 0 },
    { to: presignTx.to, data: presignTx.data, value: '0', operation: 0 },
  ]

  const shouldZeroApprove = await shouldZeroApproveFn({
    tokenAddress: sellToken.address,
    spender,
    amountToApprove,
    forceApprove: true,
    config,
  })

  if (shouldZeroApprove) {
    const zeroApproveTx = await buildZeroApproveTx({
      tokenAddress: sellToken.address,
      spender,
    })
    if (!zeroApproveTx.to || !zeroApproveTx.data) throw new Error('Invalid zero approval transaction')
    safeTransactionData.unshift({
      to: zeroApproveTx.to,
      data: zeroApproveTx.data,
      value: '0',
      operation: 0,
    })
  }

  return safeTransactionData
}

function getBundleTracking(
  isSafeWallet: boolean,
  connectorId: string | undefined,
): (id: string) => Pick<BaseOrder, 'presignGnosisSafeTxHash' | 'presignBatch'> {
  if (isSafeWallet) return (id) => ({ presignGnosisSafeTxHash: id, presignBatch: undefined })
  if (!connectorId) throw new Error('Missing wallet connector for approval bundle')
  return (id) => ({ presignBatch: { id, connectorId }, presignGnosisSafeTxHash: undefined })
}

function rejectUnsubmittedNonSafeOrder(
  params: SafeBundleFlowContext,
  orderUid: string | undefined,
  walletSubmissionStarted: boolean,
): void {
  if (!params.postOrderParams.isSafeWallet && orderUid && !walletSubmissionStarted) {
    params.dispatch(rejectHiddenPresignOrder({ chainId: params.chainId, orderId: orderUid }))
  }
}

async function sendTrackedBundle(
  params: SafeBundleFlowContext,
  transactions: MetaTransactionData[],
  orderId: string,
): Promise<string> {
  const {
    chainId,
    dispatch,
    sendBatchTransactions,
    postOrderParams: { isSafeWallet },
  } = params
  try {
    return await sendBatchTransactions(transactions, !isSafeWallet)
  } catch (err: unknown) {
    const error = normalizeError(err)
    const isNotSubmitted = error instanceof BatchNotSubmittedError || isRejectRequestProviderError(error)
    if (!isSafeWallet && isNotSubmitted) {
      dispatch(rejectHiddenPresignOrder({ chainId, orderId }))
    }
    throw error
  }
}
