import { CurrencyAmount, Token } from '@cowprotocol/currency'
import { BatchNotSubmittedError } from '@cowprotocol/wallet'

import { tradingSdk } from 'tradingSdk/tradingSdk'

import { OrderStatus, rejectHiddenPresignOrder } from 'legacy/state/orders/actions'
import { partialOrderUpdate } from 'legacy/state/orders/utils'

import { fireOnBeforeApprovalHook, WidgetHookDeclineError } from 'modules/injectedWidget'
import { buildApproveTx } from 'modules/operations/bundle/buildApproveTx'
import { emitPostedOrderEvent } from 'modules/orders'
import { addPendingOrderStep } from 'modules/trade/utils/addPendingOrderStep'
import { shouldZeroApprove } from 'modules/zeroApproval'

import { SafeBundleFlowContext } from '../types'

import { safeBundleFlow } from './index'

jest.mock('modules/appData', () => ({
  removePermitHookFromAppData: jest.fn().mockResolvedValue({ fullAppData: '{}', doc: {} }),
}))

jest.mock('modules/injectedWidget', () => ({
  fireOnBeforeApprovalHook: jest.fn().mockResolvedValue(undefined),
  WidgetHookDeclineError: class WidgetHookDeclineError extends Error {},
}))

jest.mock('modules/operations/bundle/buildApproveTx', () => ({
  buildApproveTx: jest.fn().mockResolvedValue({ to: '0xapprove', data: '0xapprovedata', value: 0n }),
}))

jest.mock('modules/operations/bundle/buildZeroApproveTx', () => ({
  buildZeroApproveTx: jest.fn().mockResolvedValue({ to: '0xzeroapprove', data: '0xzeroapprovedata', value: 0n }),
}))

jest.mock('modules/orders', () => ({ emitPostedOrderEvent: jest.fn() }))

jest.mock('modules/trade/utils/addPendingOrderStep', () => ({ addPendingOrderStep: jest.fn() }))

jest.mock('modules/trade/utils/logger', () => ({ logTradeFlow: jest.fn() }))

jest.mock('modules/zeroApproval', () => ({ shouldZeroApprove: jest.fn().mockResolvedValue(false) }))

jest.mock('legacy/utils/trade', () => ({
  mapUnsignedOrderToOrder: jest.fn().mockReturnValue({ id: '0xorder' }),
  wrapErrorInOperatorError: (fn: () => unknown) => fn(),
}))

jest.mock('legacy/state/orders/utils', () => ({ partialOrderUpdate: jest.fn() }))

jest.mock('tradingSdk/tradingSdk', () => ({
  tradingSdk: {
    postLimitOrder: jest.fn().mockResolvedValue({
      orderId: '0xorder',
      signature: '0xsig',
      signingScheme: 'presign',
      orderToSign: {},
    }),
    getPreSignTransaction: jest.fn().mockResolvedValue({ to: '0xpresign', data: '0xpresigndata', value: '0' }),
  },
}))

const VALID_TO = 1700000000

describe('limit orders safeBundleFlow - Send analytics payload', () => {
  const sellToken = new Token(1, '0x1111111111111111111111111111111111111111', 18, 'SELL', 'Sell Token')
  const buyToken = new Token(1, '0x2222222222222222222222222222222222222222', 18, 'BUY', 'Buy Token')
  const inputAmount = CurrencyAmount.fromRawAmount(sellToken, '1000000000000000000')
  const outputAmount = CurrencyAmount.fromRawAmount(buyToken, '2000000000000000000')

  const analytics = {
    trade: jest.fn(),
    approveAndPresign: jest.fn(),
    sign: jest.fn(),
    error: jest.fn(),
  }

  const sendBatchTransactions = jest.fn().mockResolvedValue('0xsafetxhash')

  const dispatch = jest.fn()

  function buildParams(
    quoteId: number | undefined,
    allowsOffchainSigning: boolean,
    amountToApprove?: bigint,
    isSafeWallet = true,
  ): SafeBundleFlowContext {
    return {
      chainId: 1,
      dispatch,
      config: {},
      spender: '0xspender',
      sendBatchTransactions,
      quoteState: {},
      amountToApprove,
      bundleConnectorId: 'wallet',
      postOrderParams: {
        class: 'limit',
        kind: 'sell',
        account: '0xaccount',
        chainId: 1,
        signer: {},
        sellToken,
        buyToken,
        recipient: '0xaccount',
        recipientAddressOrName: '0xaccount',
        allowsOffchainSigning,
        feeAmount: CurrencyAmount.fromRawAmount(sellToken, 0),
        inputAmount,
        outputAmount,
        sellAmountBeforeFee: inputAmount,
        partiallyFillable: false,
        appData: { fullAppData: '{}', doc: {} },
        quoteId,
        isSafeWallet,
      },
    } as unknown as SafeBundleFlowContext
  }

  function run(
    quoteId: number | undefined,
    allowsOffchainSigning: boolean,
    amountToApprove?: bigint,
    isSafeWallet = true,
  ): Promise<string> {
    return safeBundleFlow(buildParams(quoteId, allowsOffchainSigning, amountToApprove, isSafeWallet), VALID_TO, {
      priceImpact: { priceImpact: undefined } as never,
      settingsState: {} as never,
      confirmPriceImpactWithoutFee: jest.fn().mockResolvedValue(true),
      analytics: analytics as never,
      beforeTrade: jest.fn(),
      beforePermit: jest.fn().mockResolvedValue(undefined),
      config: {} as never,
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('propagates quoteId and allowsOffchainSigning on the approveAndPresign analytics event', async () => {
    await run(123, false)

    expect(analytics.approveAndPresign).toHaveBeenCalledWith(
      expect.objectContaining({ quoteId: 123, allowsOffchainSigning: false }),
    )
  })

  it('posts the order with the given deadline', async () => {
    await run(123, false)

    expect(tradingSdk.postLimitOrder).toHaveBeenCalledWith(
      expect.objectContaining({ validTo: VALID_TO }),
      expect.anything(),
    )
  })

  it('uses the amountToApprove from context for the approve tx instead of an unlimited amount', async () => {
    await run(123, false, 555n)

    expect(buildApproveTx).toHaveBeenCalledWith(expect.objectContaining({ amountToApprove: 555n }))
  })

  it('approves only the sell amount when amountToApprove is not provided', async () => {
    await run(123, false, undefined)

    expect(buildApproveTx).toHaveBeenCalledWith(expect.objectContaining({ amountToApprove: 1000000000000000000n }))
  })

  it('checks zero-approval against the same amount used for the real approve tx', async () => {
    await run(123, false, 555n)

    expect(shouldZeroApprove).toHaveBeenCalledWith(expect.objectContaining({ amountToApprove: 555n }))
  })

  it('checks zero-approval against the sell amount when amountToApprove is not provided', async () => {
    await run(123, false, undefined)

    expect(buildApproveTx).toHaveBeenCalledWith(expect.objectContaining({ amountToApprove: 1000000000000000000n }))
    expect(shouldZeroApprove).toHaveBeenCalledWith(expect.objectContaining({ amountToApprove: 1000000000000000000n }))
  })

  it.each([false, true])('asks the widget host about the approval before posting for Safe=%s', async (isSafeWallet) => {
    await run(123, false, 555n, isSafeWallet)

    expect(fireOnBeforeApprovalHook).toHaveBeenCalledWith({
      sellCurrency: sellToken,
      sellAmount: 555n,
      walletAddress: '0xaccount',
      spenderAddress: '0xspender',
    })
  })

  it.each([false, true])(
    'places nothing when the widget host declines the approval for Safe=%s',
    async (isSafeWallet) => {
      jest.mocked(fireOnBeforeApprovalHook).mockRejectedValueOnce(new WidgetHookDeclineError())

      await expect(run(123, false, 555n, isSafeWallet)).rejects.toBeInstanceOf(WidgetHookDeclineError)

      expect(tradingSdk.postLimitOrder).not.toHaveBeenCalled()
      expect(addPendingOrderStep).not.toHaveBeenCalled()
      expect(sendBatchTransactions).not.toHaveBeenCalled()
      expect(analytics.approveAndPresign).not.toHaveBeenCalled()
      expect(analytics.error).not.toHaveBeenCalled()
    },
  )

  it('stores a non-Safe bundle separately and starts in signing even for an offchain-signing wallet', async () => {
    await run(123, true, undefined, false)
    expect(sendBatchTransactions).toHaveBeenCalledWith(expect.any(Array), true)
    expect(addPendingOrderStep).toHaveBeenCalledWith(
      expect.objectContaining({
        isSafeWallet: false,
        order: expect.objectContaining({
          status: OrderStatus.PRESIGNATURE_PENDING,
          isHidden: true,
          isNonSafePresignBundle: true,
        }),
      }),
      expect.any(Function),
    )
    expect(partialOrderUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        order: expect.objectContaining({
          presignBatch: { id: '0xsafetxhash', connectorId: 'wallet' },
          presignGnosisSafeTxHash: undefined,
          isHidden: false,
        }),
      }),
      expect.any(Function),
    )
  })

  it('keeps the existing Safe transaction hash tracking', async () => {
    await run(123, false)
    expect(sendBatchTransactions).toHaveBeenCalledWith(expect.any(Array), false)
    expect(addPendingOrderStep).toHaveBeenCalledWith(
      expect.objectContaining({ order: expect.objectContaining({ isNonSafePresignBundle: false }) }),
      expect.any(Function),
    )
    expect(partialOrderUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        order: expect.objectContaining({ presignGnosisSafeTxHash: '0xsafetxhash', presignBatch: undefined }),
      }),
      expect.any(Function),
    )
  })
  it('does not expose a locally hidden order when the wallet rejects submission before returning a bundle ID', async () => {
    sendBatchTransactions.mockRejectedValueOnce(new Error('User rejected the request'))
    await expect(run(123, true, undefined, false)).rejects.toThrow('User rejected the request')
    expect(partialOrderUpdate).not.toHaveBeenCalled()
    expect(dispatch).toHaveBeenCalledWith(rejectHiddenPresignOrder({ chainId: 1, orderId: '0xorder' }))
  })

  it.each([false, true])('handles presign preparation failure for Safe=%s', async (isSafeWallet) => {
    jest.mocked(tradingSdk.getPreSignTransaction).mockRejectedValueOnce(new Error('Preparation failed'))
    await expect(run(123, true, undefined, isSafeWallet)).rejects.toThrow('Preparation failed')
    expect(sendBatchTransactions).not.toHaveBeenCalled()
    expect(partialOrderUpdate).not.toHaveBeenCalled()
    if (isSafeWallet) {
      expect(dispatch).not.toHaveBeenCalled()
    } else {
      expect(dispatch).toHaveBeenCalledWith(rejectHiddenPresignOrder({ chainId: 1, orderId: '0xorder' }))
    }
  })

  it('cleans up when zero-approval preparation fails', async () => {
    jest.mocked(shouldZeroApprove).mockRejectedValueOnce(new Error('Preparation failed'))
    await expect(run(123, true, undefined, false)).rejects.toThrow('Preparation failed')
    expect(sendBatchTransactions).not.toHaveBeenCalled()
    expect(dispatch).toHaveBeenCalledWith(rejectHiddenPresignOrder({ chainId: 1, orderId: '0xorder' }))
  })

  it.each([false, true])('handles a batch that never reached the wallet for Safe=%s', async (isSafeWallet) => {
    sendBatchTransactions.mockRejectedValueOnce(new BatchNotSubmittedError('Not supported'))
    await expect(run(123, true, undefined, isSafeWallet)).rejects.toThrow('Not supported')
    expect(partialOrderUpdate).not.toHaveBeenCalled()
    if (isSafeWallet) {
      expect(dispatch).not.toHaveBeenCalled()
    } else {
      expect(dispatch).toHaveBeenCalledWith(rejectHiddenPresignOrder({ chainId: 1, orderId: '0xorder' }))
    }
  })

  it('preserves the hidden order when wallet submission has an ambiguous failure', async () => {
    sendBatchTransactions.mockRejectedValueOnce(new Error('Network timeout'))
    await expect(run(123, true, undefined, false)).rejects.toThrow('Network timeout')
    expect(dispatch).not.toHaveBeenCalled()
    expect(partialOrderUpdate).not.toHaveBeenCalled()
  })

  it('does not clean up an order when approval preparation fails before posting', async () => {
    jest.mocked(buildApproveTx).mockRejectedValueOnce(new Error('Preparation failed'))
    await expect(run(123, true, undefined, false)).rejects.toThrow('Preparation failed')
    expect(addPendingOrderStep).not.toHaveBeenCalled()
    expect(dispatch).not.toHaveBeenCalled()
  })

  it('does not clean up an order when posting fails', async () => {
    jest.mocked(tradingSdk.postLimitOrder).mockRejectedValueOnce(new Error('Posting failed'))
    await expect(run(123, true, undefined, false)).rejects.toThrow('Posting failed')
    expect(addPendingOrderStep).not.toHaveBeenCalled()
    expect(dispatch).not.toHaveBeenCalled()
  })

  it.each([false, true])('reports the wallet type of the posted order for Safe=%s', async (isSafeWallet) => {
    await run(123, false, undefined, isSafeWallet)

    expect(emitPostedOrderEvent).toHaveBeenCalledWith(expect.objectContaining({ isSafeWallet }))
  })
})
