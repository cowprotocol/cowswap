import { atom } from 'jotai'

import { getIsNativeToken } from '@cowprotocol/common-utils'
import { CurrencyAmount, Token, type Currency } from '@cowprotocol/currency'
import { walletInfoAtom } from '@cowprotocol/wallet'

import { advancedOrdersDerivedStateAtom, advancedOrdersSettingsAtom } from 'modules/advancedOrders'

import { dcaCadenceAtom, dcaLimitAtom } from './dcaDraft.atoms'

import { getDcaDestination } from '../utils/dcaReview.utils'

export const dcaInputAtom = atom((get) => get(advancedOrdersDerivedStateAtom).inputCurrency)
const outputAtom = atom((get) => get(advancedOrdersDerivedStateAtom).outputCurrency)
export const dcaAmountAtom = atom((get) => get(advancedOrdersDerivedStateAtom).dca?.sellAmountPerTrade ?? null)
export const dcaFiatAtom = atom((get) => get(advancedOrdersDerivedStateAtom).dca?.sellFiatAmountPerTrade ?? null)
export const dcaBalanceAtom = atom((get) => get(advancedOrdersDerivedStateAtom).inputCurrencyBalance)
export const dcaHasOutputAtom = atom((get) => !!get(advancedOrdersDerivedStateAtom).outputCurrencyAmount)
const dcaRecipientAtom = atom((get) => get(advancedOrdersDerivedStateAtom).recipient)
const dcaRecipientAddressAtom = atom((get) => get(advancedOrdersDerivedStateAtom).recipientAddress)

const targetAtom = atom(
  (get) => (get(advancedOrdersSettingsAtom).showRecipient && get(dcaRecipientAtom)) || get(walletInfoAtom).account,
)

export const dcaDestinationAtom = atom((get) => getDcaDestination(get(targetAtom), get(dcaRecipientAddressAtom)))

export const dcaPairAtom = atom((get) => {
  const input = get(dcaInputAtom)
  const output = get(outputAtom)
  const sellToken = input instanceof Token ? input : undefined
  const buyToken = output instanceof Token ? output : undefined
  const pair = sellToken && buyToken ? [sellToken.chainId, sellToken.address, buyToken.address].join(':') : ''
  return { sellToken, buyToken, pair, nativeSell: input ? getIsNativeToken(input) : false }
})

export const dcaPairLimitAtom = atom((get) => {
  const limit = get(dcaLimitAtom)
  return limit?.pair === get(dcaPairAtom).pair ? limit : null
})

export const dcaSellPerTradeAtom = atom((get) => {
  const { sellToken } = get(dcaPairAtom)
  return getTokenAmount(sellToken, get(dcaAmountAtom))
})

export const dcaTokenBalanceAtom = atom((get) => getTokenAmount(get(dcaPairAtom).sellToken, get(dcaBalanceAtom)))

export const dcaPricingInputsAtom = atom((get) => ({
  cadence: get(dcaCadenceAtom),
  limit: get(dcaPairLimitAtom),
  pair: get(dcaPairAtom),
  sell: get(dcaSellPerTradeAtom),
}))

export const dcaFundedTradesAtom = atom((get) => {
  const balance = get(dcaBalanceAtom)
  const sellPerTrade = get(dcaSellPerTradeAtom)
  if (!balance || !sellPerTrade?.greaterThan(0n) || !balance.currency.equals(sellPerTrade.currency)) return undefined
  return balance.divide(sellPerTrade).quotient
})

function getTokenAmount(
  token: Token | undefined,
  amount: CurrencyAmount<Currency> | null | undefined,
): CurrencyAmount<Token> | undefined {
  if (!token || !amount?.currency.equals(token)) return undefined
  return CurrencyAmount.fromFractionalAmount(token, amount.numerator, amount.denominator)
}
