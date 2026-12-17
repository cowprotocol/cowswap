import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { ReceiveAmountInfo, useGetReceiveAmountInfo } from 'modules/trade'

import { twapOrdersSettingsAtom } from '../state/twapOrdersSettingsAtom'
import { calculateTwapReceivedAmountInfo } from '../utils/calculateTwapReceivedAmountInfo'

export function useScaledReceiveAmountInfo(reviewed?: {
  quote: ReceiveAmountInfo
  numOfParts: number
}): ReceiveAmountInfo | null {
  const { numberOfPartsValue } = useAtomValue(twapOrdersSettingsAtom)
  const liveQuote = useGetReceiveAmountInfo()
  const quote = reviewed?.quote ?? liveQuote
  const numOfParts = reviewed?.numOfParts ?? numberOfPartsValue

  return useMemo(() => {
    return calculateTwapReceivedAmountInfo(quote, numOfParts)
  }, [quote, numOfParts])
}
