import { useAtomValue } from 'jotai'
import { useEffect, useMemo } from 'react'

import { usePrevious } from '@cowprotocol/common-hooks'

import { Field } from 'legacy/state/types'

import { useGetReceiveAmountInfo, useUpdateCurrencyAmount } from 'modules/trade'
import { useTradeQuote } from 'modules/tradeQuote'

import { getTwapTotalAmount } from 'common/utils/twapOrderAmounts'

import { useAdvancedOrdersDerivedState } from '../../advancedOrders'
import { twapOrdersSettingsAtom } from '../state/twapOrdersSettingsAtom'

export function QuoteObserverUpdater(): null {
  const { outputCurrency, inputCurrencyAmount, dca } = useAdvancedOrdersDerivedState()
  const { quote, isLoading, hasParamsChanged, isQuoteOutdated } = useTradeQuote()
  const { numberOfPartsValue: twapParts } = useAtomValue(twapOrdersSettingsAtom)
  const numberOfPartsValue = dca?.tradeCount ?? twapParts
  const prevNumberOfParts = usePrevious(numberOfPartsValue)

  const updateCurrencyAmount = useUpdateCurrencyAmount()
  const receiveAmountInfo = useGetReceiveAmountInfo()

  const amounts = receiveAmountInfo?.beforeAllFees
  const buyAmount = amounts?.buyAmount
  const dcaQuoteMatches = !!(
    dca?.sellAmountPerTrade &&
    inputCurrencyAmount &&
    amounts?.sellAmount.currency.equals(dca.sellAmountPerTrade.currency) &&
    amounts.sellAmount.equalTo(dca.sellAmountPerTrade) &&
    outputCurrency &&
    buyAmount?.currency.equals(outputCurrency) &&
    buyAmount.greaterThan(0n) &&
    !hasParamsChanged &&
    !isQuoteOutdated
  )

  const quoteBuyAmount = useMemo(() => {
    const numOfPartsChanged = numberOfPartsValue !== prevNumberOfParts

    if (!buyAmount || !numberOfPartsValue || isLoading) {
      return null
    }

    if (dca ? !dcaQuoteMatches : numOfPartsChanged) {
      return null
    }

    const adjustedForParts = dca
      ? getTwapTotalAmount(buyAmount, numberOfPartsValue)
      : buyAmount.multiply(numberOfPartsValue)
    return adjustedForParts?.quotient.toString() ?? null
  }, [isLoading, numberOfPartsValue, buyAmount, prevNumberOfParts, dca, dcaQuoteMatches])

  useEffect(() => {
    if (!outputCurrency || !quote || !quoteBuyAmount) {
      return
    }

    updateCurrencyAmount({
      amount: { isTyped: false, value: quoteBuyAmount },
      currency: outputCurrency,
      field: Field.OUTPUT,
    })
  }, [outputCurrency, quote, updateCurrencyAmount, quoteBuyAmount])

  return null
}
