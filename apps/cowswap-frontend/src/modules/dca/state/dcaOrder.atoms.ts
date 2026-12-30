import { atom } from 'jotai'

import { getIsNativeToken } from '@cowprotocol/common-utils'
import { CurrencyAmount, Token, type Currency } from '@cowprotocol/currency'

import { advancedOrdersDerivedStateAtom } from 'modules/advancedOrders'

export const dcaPairAtom = atom((get) => {
  const { inputCurrency: input, outputCurrency: output } = get(advancedOrdersDerivedStateAtom)
  const sellToken = input instanceof Token ? input : undefined
  const buyToken = output instanceof Token ? output : undefined
  const pair = sellToken && buyToken ? [sellToken.chainId, sellToken.address, buyToken.address].join(':') : ''
  return { sellToken, buyToken, pair, nativeSell: input ? getIsNativeToken(input) : false }
})

export const dcaSellPerTradeAtom = atom((get) => {
  const { sellToken } = get(dcaPairAtom)
  const { dca } = get(advancedOrdersDerivedStateAtom)
  return getTokenAmount(sellToken, dca?.sellAmountPerTrade)
})

export const dcaFundedTradesAtom = atom((get) => {
  const balance = get(advancedOrdersDerivedStateAtom).inputCurrencyBalance
  const sellPerTrade = get(dcaSellPerTradeAtom)
  if (!balance || !sellPerTrade?.greaterThan(0n) || !balance.currency.equals(sellPerTrade.currency)) return undefined
  return balance.divide(sellPerTrade).quotient
})

export function getTokenAmount(
  token: Token | undefined,
  amount: CurrencyAmount<Currency> | null | undefined,
): CurrencyAmount<Token> | undefined {
  if (!token || !amount?.currency.equals(token)) return undefined
  return CurrencyAmount.fromFractionalAmount(token, amount.numerator, amount.denominator)
}
