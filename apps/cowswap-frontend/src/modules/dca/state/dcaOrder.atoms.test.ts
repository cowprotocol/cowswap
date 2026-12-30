import { createStore } from 'jotai'

import { USDC_MAINNET, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { CurrencyAmount, Fraction } from '@cowprotocol/currency'

import { advancedOrdersDerivedStateAtom } from 'modules/advancedOrders'
import type { ReceiveAmountInfo } from 'modules/trade'

import { dcaScheduleDraftAtom, dcaDispatchAtom } from './dcaDraft.atoms'
import {
  dcaPricingInputsAtom,
  dcaFundedTradesAtom,
  dcaHasOutputAtom,
  dcaBalanceAtom,
  getTokenAmount,
} from './dcaOrder.atoms'

import { getDcaPriceDetails } from '../utils/dcaPriceDetails.utils'
import { getDcaReview, getDcaDestination, isSameOrder } from '../utils/dcaReview.utils'
import { getDcaTiming } from '../utils/dcaTiming.utils'

jest.mock('modules/advancedOrders', () => {
  const { atom } = jest.requireActual('jotai')
  return { advancedOrdersDerivedStateAtom: atom({}) }
})

it('updates funding independently and detects a changed minimum after a refresh', () => {
  const store = createStore()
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
  const destination = getDcaDestination(USDC_MAINNET.address, undefined)
  function readReview(rate: Fraction): ReturnType<typeof getDcaReview> {
    const inputs = store.get(dcaPricingInputsAtom)
    const details = getDcaPriceDetails(inputs, { ...inputs.pair, tradeCount: timing.tradeCount }, inputs.sell, rate)
    return getDcaReview(timing, details, destination, {
      quote,
      cadence: inputs.cadence,
      balance: getTokenAmount(inputs.pair.sellToken, store.get(dcaBalanceAtom)),
      funded: store.get(dcaFundedTradesAtom),
    })
  }
  const pricing = store.get(dcaPricingInputsAtom)
  const rate = new Fraction(1, 2000)
  const review = readReview(rate)
  if (!review) throw new Error('Expected a review with a zero balance')
  expect(review.funded).toBe(0n)
  store.set(advancedOrdersDerivedStateAtom, (prev) => ({ ...prev, inputCurrencyBalance: sell.multiply(3) }))
  expect(readReview(rate)?.funded).toBe(3n)
  expect(store.get(dcaPricingInputsAtom)).toBe(pricing)
  const refreshed = readReview(new Fraction(1, 2200))
  if (!refreshed) throw new Error('Expected an updated review')
  expect(isSameOrder(review.order, refreshed.order)).toBe(false)
  store.set(dcaDispatchAtom, {
    type: 'limitChanged',
    limit: { pair: pricing.pair.pair, side: 'cap', value: '2100' },
  })
  expect(readReview(rate)?.price.equalTo(2100)).toBe(true)
  store.set(advancedOrdersDerivedStateAtom, (prev) => ({ ...prev, outputCurrency: null, outputCurrencyAmount: null }))
  expect(store.get(dcaHasOutputAtom)).toBe(false)
  expect(store.get(dcaPricingInputsAtom).limit).toBeNull()
  expect(readReview(rate)).toBeUndefined()
})
