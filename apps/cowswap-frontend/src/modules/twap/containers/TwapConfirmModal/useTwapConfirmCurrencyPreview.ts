import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { isSafeViaWcAtom, isSafeWalletAtom } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'

import { useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useHasEnoughBalanceForAmount } from 'modules/combinedBalances'
import { getOrderTypeReceiveAmounts, useFreezeWhileConfirming, useTradeConfirmState } from 'modules/trade'
import { useUsdAmount } from 'modules/usdAmount'

import { useRateInfoParams } from 'common/hooks/useRateInfoParams'
import { CurrencyPreviewInfo } from 'common/pure/CurrencyAmountPreview'

import { useEoaTwapSigningStep } from '../../hooks/useEoaTwapSigningStep'
import { useScaledReceiveAmountInfo } from '../../hooks/useScaledReceiveAmountInfo'
import { useTwapFormState } from '../../hooks/useTwapFormState'
import { calculateTwapReceivedAmountInfo } from '../../utils/calculateTwapReceivedAmountInfo'

import type { DcaReview } from '../../utils/dcaReview.utils'

interface UseTwapConfirmCurrencyPreviewReturn {
  inputCurrencyInfo: CurrencyPreviewInfo
  inputSymbolLabel: string
  isConfirmDisabled: boolean
  isInsufficientBalance: boolean
  localFormValidation: ReturnType<typeof useTwapFormState>
  outputCurrencyInfo: CurrencyPreviewInfo
  rateInfoParams: ReturnType<typeof useRateInfoParams>
  receiveAmountInfo: ReturnType<typeof useScaledReceiveAmountInfo>
}

// eslint-disable-next-line complexity
export function useTwapConfirmCurrencyPreview(dca?: DcaReview): UseTwapConfirmCurrencyPreviewReturn {
  const {
    inputCurrencyAmount,
    inputCurrencyFiatAmount,
    inputCurrencyBalance,
    outputCurrencyAmount,
    outputCurrencyFiatAmount,
    outputCurrencyBalance,
  } = useAdvancedOrdersDerivedState()
  const scaledTwapQuote = useScaledReceiveAmountInfo()
  const scaledDcaQuote = useMemo(() => scaleReviewedQuote(dca), [dca])
  const receiveAmountInfo = useFreezeWhileConfirming(scaledDcaQuote ?? scaledTwapQuote)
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
  const isConfirmDisabled = (!dca && !!localFormValidation) || isInsufficientBalance
  const isEoaTwap = isTwapEoaEnabled && !isSafeWallet && !isSafeViaWc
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
          label: t`Estimated per trade`,
          prefix: '≈',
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
    isConfirmDisabled,
    isInsufficientBalance,
    localFormValidation,
    outputCurrencyInfo,
    rateInfoParams,
    receiveAmountInfo,
  }
}

function scaleReviewedQuote(dca?: DcaReview): ReturnType<typeof useScaledReceiveAmountInfo> {
  if (!dca) return null
  const { sellAmount, buyAmount, numOfParts } = dca.order
  const scaled = calculateTwapReceivedAmountInfo(dca.quote, numOfParts)
  if (!scaled) return null
  const signedAmounts = { sellAmount, buyAmount }
  return { ...scaled, afterSlippage: signedAmounts, amountsToSign: signedAmounts }
}

function useDcaCurrencyAmounts(dca?: DcaReview): {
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
