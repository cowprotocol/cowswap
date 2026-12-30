import { useAtomValue } from 'jotai'

import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { isSafeViaWcAtom, isSafeWalletAtom } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'

import { useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useHasEnoughBalanceForAmount } from 'modules/combinedBalances'
import { getOrderTypeReceiveAmounts, useFreezeWhileConfirming, useTradeConfirmState } from 'modules/trade'
import { useUsdAmount } from 'modules/usdAmount'

import { useRateInfoParams } from 'common/hooks/useRateInfoParams'
import type { CurrencyPreviewInfo, CurrencyPreviewSecondaryAmount } from 'common/pure/CurrencyAmountPreview'

import { useEoaTwapSigningStep } from '../../hooks/useEoaTwapSigningStep'
import { useScaledReceiveAmountInfo } from '../../hooks/useScaledReceiveAmountInfo'
import { useTwapFormState } from '../../hooks/useTwapFormState'

import type { TWAPOrder } from '../../types'

export interface TwapOrderReview {
  order: Omit<TWAPOrder, 'appData'>
  quote: NonNullable<ReturnType<typeof useScaledReceiveAmountInfo>>
  recipient: string
  minimumPerTrade: CurrencyPreviewSecondaryAmount['amount']
}

interface UseTwapConfirmCurrencyPreviewReturn {
  inputCurrencyInfo: CurrencyPreviewInfo
  inputSymbolLabel: string
  isConfirmDisabled: boolean
  isEoaTwap: boolean
  isInsufficientBalance: boolean
  localFormValidation: ReturnType<typeof useTwapFormState>
  outputCurrencyInfo: CurrencyPreviewInfo
  rateInfoParams: ReturnType<typeof useRateInfoParams>
  receiveAmountInfo: ReturnType<typeof useScaledReceiveAmountInfo>
}

// eslint-disable-next-line complexity
export function useTwapConfirmCurrencyPreview(dca?: TwapOrderReview): UseTwapConfirmCurrencyPreviewReturn {
  const {
    inputCurrencyAmount,
    inputCurrencyFiatAmount,
    inputCurrencyBalance,
    outputCurrencyAmount,
    outputCurrencyFiatAmount,
    outputCurrencyBalance,
  } = useAdvancedOrdersDerivedState()
  const scaledQuote = useScaledReceiveAmountInfo(dca && { quote: dca.quote, numOfParts: dca.order.numOfParts })
  const receiveAmountInfo = useFreezeWhileConfirming(scaledQuote)
  const localFormValidation = useTwapFormState()
  const { isConfirming, pendingTrade } = useTradeConfirmState()
  const eoaTwapSigningStep = useEoaTwapSigningStep()
  const isSafeWallet = useAtomValue(isSafeWalletAtom)
  const isSafeViaWc = useAtomValue(isSafeViaWcAtom) === true
  const { isTwapEoaEnabled } = useFeatureFlags()
  const isInsufficientBalance = !useHasEnoughBalanceForAmount(inputCurrencyAmount) && !dca
  const dcaAmounts = useDcaCurrencyAmounts(dca)
  const { amountAfterFees, amountAfterSlippage } = receiveAmountInfo
    ? getOrderTypeReceiveAmounts(receiveAmountInfo)
    : { amountAfterFees: null, amountAfterSlippage: null }
  const amountAfterFeesUsd = useUsdAmount(amountAfterFees).value

  const inputSymbolLabel = inputCurrencyAmount?.currency?.symbol || t`token`
  const isEoaTwap = !!isTwapEoaEnabled && !isSafeWallet && !isSafeViaWc
  const showExpectedToReceive = isEoaTwap && (isConfirming || !!pendingTrade || !!eoaTwapSigningStep)

  const inputCurrencyInfo = {
    amount: dcaAmounts.sell ?? inputCurrencyAmount,
    fiatAmount: dca ? dcaAmounts.sellFiat : inputCurrencyFiatAmount,
    balance: inputCurrencyBalance,
    label: dca ? t`Sell each time` : t`Sell amount`,
  } satisfies CurrencyPreviewInfo

  const outputCurrencyInfo = (
    dca
      ? {
          amount: dcaAmounts.buy,
          fiatAmount: dcaAmounts.buyFiat,
          balance: outputCurrencyBalance,
          label: t`Expected per buy`,
          prefix: '≈',
          secondaryAmount: eoaTwapSigningStep ? getDcaMinimumPreview(dca.minimumPerTrade) : undefined,
        }
      : showExpectedToReceive
        ? {
            amount: amountAfterFees,
            fiatAmount: amountAfterFeesUsd,
            balance: outputCurrencyBalance,
            label: t`Expected to receive`,
            prefix: '≈',
            secondaryAmount: amountAfterSlippage
              ? {
                  amount: amountAfterSlippage,
                  prefix: `${t`Min.`} `,
                  tooltip: t`Minimum total if all parts fill. Parts that can't meet your price limit are skipped, so you may receive less overall and keep the unsold tokens.`,
                }
              : undefined,
          }
        : {
            amount: outputCurrencyAmount,
            fiatAmount: outputCurrencyFiatAmount,
            balance: outputCurrencyBalance,
            label: t`Receive (before fees)`,
          }
  ) satisfies CurrencyPreviewInfo

  const rateInfoParams = useRateInfoParams(
    inputCurrencyInfo.amount,
    dca?.quote.beforeAllFees.buyAmount ?? outputCurrencyInfo.amount,
  )

  return {
    inputCurrencyInfo,
    inputSymbolLabel,
    isConfirmDisabled: (!dca && !!localFormValidation) || isInsufficientBalance,
    isEoaTwap,
    isInsufficientBalance,
    localFormValidation,
    outputCurrencyInfo,
    rateInfoParams,
    receiveAmountInfo,
  }
}

function getDcaMinimumPreview(amount: TwapOrderReview['minimumPerTrade']): CurrencyPreviewSecondaryAmount {
  return {
    amount,
    prefix: `${t`Min.`} `,
    tooltip: t`The least you will receive after costs for each completed buy.`,
  }
}

function useDcaCurrencyAmounts(dca?: TwapOrderReview): {
  sell: CurrencyPreviewInfo['amount']
  buy: CurrencyPreviewInfo['amount']
  sellFiat: CurrencyPreviewInfo['fiatAmount']
  buyFiat: CurrencyPreviewInfo['fiatAmount']
} {
  const sell = dca?.order.sellAmount.divide(dca.order.numOfParts)
  const buy = dca && getOrderTypeReceiveAmounts(dca.quote).amountAfterFees
  const sellFiat = useUsdAmount(sell).value
  const buyFiat = useUsdAmount(buy).value
  return { sell, buy, sellFiat, buyFiat }
}
