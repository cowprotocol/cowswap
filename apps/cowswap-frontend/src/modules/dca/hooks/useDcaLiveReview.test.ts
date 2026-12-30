import { getDefaultStore } from 'jotai'

import { USDC_MAINNET, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { CurrencyAmount, Fraction } from '@cowprotocol/currency'

import { act, renderHook } from '@testing-library/react'

import { advancedOrdersDerivedStateAtom } from 'modules/advancedOrders'
import type { ReceiveAmountInfo } from 'modules/trade'

import { useDcaLiveReview } from './useDcaLiveReview'

import { dcaScheduleDraftAtom, dcaDispatchAtom } from '../state/dcaDraft.atoms'
import { dcaPairAtom } from '../state/dcaOrder.atoms'
import { isSameOrder } from '../utils/dcaReview.utils'
import { getDcaTiming } from '../utils/dcaTiming.utils'

jest.mock('modules/advancedOrders', () => {
  const { atom } = jest.requireActual('jotai')
  return { advancedOrdersDerivedStateAtom: atom({}), advancedOrdersSettingsAtom: atom({ showRecipient: false }) }
})
jest.mock('@cowprotocol/wallet', () => ({
  useWalletInfo: () => ({ account: '0x1111111111111111111111111111111111111111' }),
}))
jest.mock('modules/tradeFormValidation', () => ({ useGetTradeFormValidations: () => [] }))

it('updates funding independently and detects a changed minimum after a refresh', () => {
  const store = getDefaultStore()
  const sell = CurrencyAmount.fromRawAmount(USDC_MAINNET, 100_000_000n)
  const buy = CurrencyAmount.fromRawAmount(WRAPPED_NATIVE_CURRENCIES[1], 10n ** 17n)
  store.set(advancedOrdersDerivedStateAtom, (prev) => ({
    ...prev,
    inputCurrency: sell.currency,
    outputCurrency: buy.currency,
    outputCurrencyAmount: buy,
    inputCurrencyBalance: sell.multiply(0),
    dca: { sellAmountPerTrade: sell, sellFiatAmountPerTrade: null, tradeCount: 30 },
  }))
  const timing = getDcaTiming(store.get(dcaScheduleDraftAtom), sell, 1800000000, undefined)
  const quote = {} as ReceiveAmountInfo
  const { result, rerender } = renderHook(
    (rate: Fraction) => useDcaLiveReview(timing, { quote, marketRate: rate, hasMatchingQuote: true }),
    { initialProps: new Fraction(1, 2000) },
  )
  const {
    pricing,
    live: { review },
  } = result.current
  if (!review) throw new Error('Expected a review with a zero balance')
  expect(review.funded).toBe(0n)
  act(() => {
    store.set(advancedOrdersDerivedStateAtom, (prev) => ({ ...prev, inputCurrencyBalance: sell.multiply(3) }))
  })
  expect(result.current.live.review?.funded).toBe(3n)
  expect(result.current.pricing).toBe(pricing)
  rerender(new Fraction(1, 2200))
  const refreshed = result.current.live.review
  if (!refreshed) throw new Error('Expected an updated review')
  expect(isSameOrder(review.order, refreshed.order)).toBe(false)
  act(() => {
    store.set(dcaDispatchAtom, {
      type: 'limitChanged',
      limit: { pair: store.get(dcaPairAtom).pair, side: 'cap', value: '2100' },
    })
  })
  expect(result.current.pricing.price?.equalTo(2100)).toBe(true)
  act(() => {
    store.set(advancedOrdersDerivedStateAtom, (prev) => ({ ...prev, outputCurrency: null, outputCurrencyAmount: null }))
  })
  expect(result.current.pricing.limit).toBeNull()
  expect(result.current.live.review).toBeUndefined()
})
