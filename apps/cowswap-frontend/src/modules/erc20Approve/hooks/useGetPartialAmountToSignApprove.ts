import { createContext, useContext, useMemo } from 'react'

import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { useAmountsToSignFromQuote } from 'modules/trade'

import { useGetUserApproveAmountState } from '../state'

// A recurring order quotes one trade, but its approval must cover the entire plan.
export const ApprovalAmountContext = createContext<CurrencyAmount<Currency> | undefined>(undefined)

export function useGetPartialAmountToSignApprove(): CurrencyAmount<Currency> | null {
  const maximumSendSellAmount = useMinimumApprovalAmount()
  const { amountSetByUser } = useGetUserApproveAmountState() || {}

  return useMemo(() => {
    if (!maximumSendSellAmount) return null
    if (!amountSetByUser || amountSetByUser.equalTo('0')) {
      return maximumSendSellAmount
    }

    const areCurrenciesEqualAndUserAmountIsHigher =
      amountSetByUser.currency.equals(maximumSendSellAmount.currency) &&
      amountSetByUser.greaterThan(maximumSendSellAmount)

    return areCurrenciesEqualAndUserAmountIsHigher ? amountSetByUser : maximumSendSellAmount
  }, [maximumSendSellAmount, amountSetByUser])
}

export function useMinimumApprovalAmount(): CurrencyAmount<Currency> | undefined {
  const planAmount = useContext(ApprovalAmountContext)
  const quote = useAmountsToSignFromQuote()
  return planAmount ?? quote?.maximumSendSellAmount
}
