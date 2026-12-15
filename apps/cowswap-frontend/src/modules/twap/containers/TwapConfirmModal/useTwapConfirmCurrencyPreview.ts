import { useAtomValue } from 'jotai'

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
export function useTwapConfirmCurrencyPreview(dcaReview?: DcaReview): UseTwapConfirmCurrencyPreviewReturn {
  const {
    inputCurrencyAmount,
    inputCurrencyFiatAmount,
    inputCurrencyBalance,
    outputCurrencyAmount,
    outputCurrencyFiatAmount,
    outputCurrencyBalance,
  } = useAdvancedOrdersDerivedState()
  const dcaOrder = dcaReview?.order
  const scaledReceiveAmountInfo = useScaledReceiveAmountInfo()
  const liveReceiveAmountInfo = dcaReview?.quote ?? scaledReceiveAmountInfo
  const receiveAmountInfo = useFreezeWhileConfirming(liveReceiveAmountInfo)
  const localFormValidation = useTwapFormState(
    dcaOrder && { partTime: dcaOrder.timeInterval, numberOfParts: dcaOrder.numOfParts, isPerTrade: true },
  )
  const { isConfirming, pendingTrade } = useTradeConfirmState()
  const eoaTwapSigningStep = useEoaTwapSigningStep()
  const isSafeWallet = useAtomValue(isSafeWalletAtom)
  const isSafeViaWc = useAtomValue(isSafeViaWcAtom) === true
  const { isTwapEoaEnabled } = useFeatureFlags()
  const hasEnoughBalance = useHasEnoughBalanceForAmount(inputCurrencyAmount)
  const isInsufficientBalance = !dcaOrder && !hasEnoughBalance
  const sellEach = dcaOrder?.sellAmount.divide(dcaOrder.numOfParts)
  const sellEachUsd = useUsdAmount(sellEach).value
  const { amountAfterFees, amountAfterSlippage } = receiveAmountInfo
    ? getOrderTypeReceiveAmounts(receiveAmountInfo)
    : { amountAfterFees: null, amountAfterSlippage: null }
  const amountAfterFeesUsd = useUsdAmount(amountAfterFees).value

  const inputSymbolLabel = (dcaOrder?.sellAmount ?? inputCurrencyAmount)?.currency?.symbol || t`token`
  const isConfirmDisabled = !!localFormValidation || isInsufficientBalance
  const isEoaTwap = isTwapEoaEnabled && !isSafeWallet && !isSafeViaWc
  const showExpectedToReceive = isEoaTwap && (isConfirming || !!pendingTrade || !!eoaTwapSigningStep)

  const inputCurrencyInfo = {
    amount: sellEach ?? inputCurrencyAmount,
    fiatAmount: dcaOrder ? (isConfirming ? null : sellEachUsd) : inputCurrencyFiatAmount,
    balance: inputCurrencyBalance,
    label: dcaOrder ? t`Sell each time` : t`Sell amount`,
  } satisfies CurrencyPreviewInfo

  const minimum = dcaReview ? (isConfirming ? dcaReview.minimumPerTrade : null) : amountAfterSlippage
  const outputCurrencyInfo: CurrencyPreviewInfo =
    dcaReview || showExpectedToReceive
      ? {
          amount: amountAfterFees,
          fiatAmount: amountAfterFeesUsd,
          balance: outputCurrencyBalance,
          label: dcaReview ? t`Expected per trade` : t`Expected to receive`,
          prefix: '≈',
          secondaryAmount: minimum
            ? {
                amount: minimum,
                prefix: `${t`Min.`} `,
                tooltip: dcaReview
                  ? t`Minimum received after costs for each trade. Trades below this minimum are skipped.`
                  : t`Minimum total if all parts fill. Parts that can't meet your price limit are skipped, so you may receive less overall and keep the unsold tokens.`,
              }
            : undefined,
        }
      : {
          amount: outputCurrencyAmount,
          fiatAmount: outputCurrencyFiatAmount,
          balance: outputCurrencyBalance,
          label: t`Receive (before fees)`,
        }

  const rateInfoParams = useRateInfoParams(
    inputCurrencyInfo.amount,
    dcaReview?.quote.beforeAllFees.buyAmount ?? outputCurrencyInfo.amount,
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
