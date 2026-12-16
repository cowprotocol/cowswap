import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { isEoaAtom, isSafeAppAtom, isSafeViaWcAtom, useIsTxBundlingSupported, useWalletInfo } from '@cowprotocol/wallet'

import { useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useGetReceiveAmountInfo } from 'modules/trade'
import { tradeFormValidationContextAtom } from 'modules/tradeFormValidation'

import { useFallbackHandlerVerification } from './useFallbackHandlerVerification'

import { getTwapFormState, TwapFormState } from '../pure/PrimaryActionButton/getTwapFormState'
import { twapTimeIntervalAtom } from '../state/twapOrderAtom'
import { twapOrdersSettingsAtom } from '../state/twapOrdersSettingsAtom'
import { isReceiveZeroFromNetworkCosts } from '../utils/isReceiveZeroFromNetworkCosts'

export function useTwapFormState(schedule?: {
  partTime: number
  numberOfParts: number | undefined
  isPerTrade: boolean
}): TwapFormState | null {
  const { chainId } = useWalletInfo()
  const { isTwapEoaEnabled } = useFeatureFlags()

  const receiveAmountInfo = useGetReceiveAmountInfo()
  const { inputCurrencyFiatAmount, dca } = useAdvancedOrdersDerivedState()
  const partTime = useAtomValue(twapTimeIntervalAtom)
  const settings = useAtomValue(twapOrdersSettingsAtom)
  const numberOfPartsValue = schedule?.numberOfParts ?? settings.numberOfPartsValue
  const isPerTrade = schedule?.isPerTrade ?? false
  const sellAmountPartFiat = useMemo(() => {
    if (isPerTrade) return dca?.sellFiatAmountPerTrade ?? null
    if (!inputCurrencyFiatAmount || !Number.isInteger(numberOfPartsValue) || numberOfPartsValue < 1) return null

    return inputCurrencyFiatAmount.divide(numberOfPartsValue)
  }, [inputCurrencyFiatAmount, isPerTrade, numberOfPartsValue, dca?.sellFiatAmountPerTrade])
  const tradeFormValidationContext = useAtomValue(tradeFormValidationContextAtom)

  const verification = useFallbackHandlerVerification()
  const isSafeApp = useAtomValue(isSafeAppAtom)
  const isSafeViaWc = useAtomValue(isSafeViaWcAtom)
  const isEoa = useAtomValue(isEoaAtom)
  const isTxBundlingSupported = useIsTxBundlingSupported()

  return getTwapFormState({
    isTxBundlingSupported,
    verification,
    sellAmountPartFiat,
    chainId,
    partTime: schedule?.partTime ?? partTime,
    tradeFormValidationContext,
    numberOfPartsValue,
    isTwapEoaEnabled: !!isTwapEoaEnabled,
    isSafeApp,
    isSafeViaWc,
    isEoa,
    isReceiveZeroFromNetworkCosts: isReceiveZeroFromNetworkCosts(receiveAmountInfo),
  })
}
