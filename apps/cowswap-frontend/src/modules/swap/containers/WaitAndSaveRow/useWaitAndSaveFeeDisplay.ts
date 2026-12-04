import { useMemo } from 'react'

import type { ReceiveAmountInfo, TradeDerivedState } from 'modules/trade'
import { useGetTradeFormValidations } from 'modules/tradeFormValidation'

import { isWaitAndSaveFeeLoading, isWaitAndSaveFeePlaceholderBlocked } from './WaitAndSaveRow.utils'

export interface WaitAndSaveFeeDisplay {
  isFeeLoading: boolean
  saveAmount: string | undefined
}

export interface WaitAndSaveFeeDisplayInput {
  trade: TradeDerivedState | null
  receiveAmountInfo: ReceiveAmountInfo | null
  quoteInFlight: boolean
  hasQuoteError: boolean
  saveAmount: string | undefined
  hasSettledQuoteError: boolean
}

// eslint-disable-next-line complexity
export function useWaitAndSaveFeeDisplay({
  trade,
  receiveAmountInfo,
  quoteInFlight,
  hasQuoteError,
  saveAmount,
  hasSettledQuoteError,
}: WaitAndSaveFeeDisplayInput): WaitAndSaveFeeDisplay {
  const validations = useGetTradeFormValidations()
  const blockFeePlaceholder = useMemo(() => isWaitAndSaveFeePlaceholderBlocked(validations), [validations])

  const rawFeeLoading = isWaitAndSaveFeeLoading({
    inputCurrencyAmount: trade?.inputCurrencyAmount,
    outputCurrencyAmount: trade?.outputCurrencyAmount,
    inputCurrency: trade?.inputCurrency,
    outputCurrency: trade?.outputCurrency,
    quoteSellCurrency: receiveAmountInfo?.beforeAllFees.sellAmount.currency,
    quoteBuyCurrency: receiveAmountInfo?.beforeAllFees.buyAmount.currency,
    quoteInFlight: hasSettledQuoteError ? false : quoteInFlight,
    hasQuoteError: hasSettledQuoteError || hasQuoteError,
  })

  return {
    isFeeLoading: rawFeeLoading && !blockFeePlaceholder,
    saveAmount: rawFeeLoading || hasSettledQuoteError ? undefined : saveAmount,
  }
}
