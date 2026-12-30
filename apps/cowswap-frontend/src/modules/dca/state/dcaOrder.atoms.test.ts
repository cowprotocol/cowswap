import { createStore } from 'jotai'

import { USDC_MAINNET, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { CurrencyAmount, Fraction } from '@cowprotocol/currency'

import { advancedOrdersDerivedStateAtom, advancedOrdersSettingsAtom } from 'modules/advancedOrders'
import type { ReceiveAmountInfo } from 'modules/trade'

import { dcaScheduleDraftAtom, dcaDispatchAtom } from './dcaDraft.atoms'
import {
  dcaPricingInputsAtom,
  dcaFundedPartsAtom,
  dcaHasOutputAtom,
  dcaTokenBalanceAtom,
  dcaDestinationAtom,
} from './dcaOrder.atoms'

import { getDcaDerivedState } from '../utils/dcaDerivedState.utils'
import { getDcaPriceDetails } from '../utils/dcaPriceDetails.utils'
import { getDcaReview, hasSameOrderTerms } from '../utils/dcaReview.utils'
import { getDcaTiming } from '../utils/dcaTiming.utils'

jest.mock('modules/advancedOrders', () => {
  const { atom } = jest.requireActual('jotai')
  return { advancedOrdersDerivedStateAtom: atom({}), advancedOrdersSettingsAtom: atom({ showRecipient: false }) }
})

jest.mock('@cowprotocol/wallet', () => ({
  walletInfoAtom: jest.requireActual('jotai').atom({ account: '0x1111111111111111111111111111111111111111' }),
}))

it('uses the wallet until the custom recipient is enabled', () => {
  const store = createStore()
  store.set(advancedOrdersDerivedStateAtom, (prev) => ({
    ...prev,
    recipient: 'alice.eth',
    recipientAddress: USDC_MAINNET.address,
  }))
  expect(store.get(dcaDestinationAtom)?.receiver).toBe('0x1111111111111111111111111111111111111111')
  store.set(advancedOrdersSettingsAtom, (prev) => ({ ...prev, showRecipient: true }))
  expect(store.get(dcaDestinationAtom)).toEqual({ recipient: 'alice.eth', receiver: USDC_MAINNET.address })
})

it('updates funding independently and detects a changed minimum after a refresh', () => {
  const store = createStore()
  const sell = CurrencyAmount.fromRawAmount(USDC_MAINNET, 100_000_000n)
  const buy = CurrencyAmount.fromRawAmount(WRAPPED_NATIVE_CURRENCIES[1], 10n ** 17n)
  const timing = getDcaTiming(store.get(dcaScheduleDraftAtom), sell, 1800000000, undefined)
  const state = getDcaDerivedState(
    {
      ...store.get(advancedOrdersDerivedStateAtom),
      inputCurrency: sell.currency,
      inputCurrencyAmount: sell,
      outputCurrency: buy.currency,
      outputCurrencyAmount: buy,
      inputCurrencyBalance: sell.multiply(0),
    },
    timing.numOfParts,
  )
  expect(state.inputCurrencyAmount?.quotient).toBe(3_000_000_000n)
  expect(state.dca?.partSellAmount).toBe(sell)
  store.set(advancedOrdersDerivedStateAtom, state)
  const quote = {} as ReceiveAmountInfo
  const destination = store.get(dcaDestinationAtom)
  function readReview(rate: Fraction): ReturnType<typeof getDcaReview> {
    const inputs = store.get(dcaPricingInputsAtom)
    const details = getDcaPriceDetails(inputs, { ...inputs.pair, numOfParts: timing.numOfParts }, inputs.sell, rate)
    return getDcaReview(timing, details, destination, {
      quote,
      cadence: inputs.cadence,
      balance: store.get(dcaTokenBalanceAtom),
      fundedParts: store.get(dcaFundedPartsAtom),
    })
  }
  const pricing = store.get(dcaPricingInputsAtom)
  const rate = new Fraction(1, 2000)
  const review = readReview(rate)
  if (!review) throw new Error('Expected a review with a zero balance')
  expect(review.fundedParts).toBe(0n)
  store.set(advancedOrdersDerivedStateAtom, (prev) => ({ ...prev, inputCurrencyBalance: sell.multiply(3) }))
  expect(readReview(rate)?.fundedParts).toBe(3n)
  expect(store.get(dcaPricingInputsAtom)).toBe(pricing)
  const refreshed = readReview(new Fraction(1, 2200))
  if (!refreshed) throw new Error('Expected an updated review')
  expect(hasSameOrderTerms(review.order, refreshed.order)).toBe(false)
  store.set(dcaDispatchAtom, {
    type: 'limitChanged',
    limit: {
      pairKey: pricing.pair.pairKey,
      kind: 'custom',
      source: 'token',
      priceProtectionKind: 'cap',
      value: '2100',
    },
  })
  expect(readReview(rate)?.worstAcceptedPrice.equalTo(2100)).toBe(true)
  store.set(advancedOrdersDerivedStateAtom, (prev) => ({ ...prev, outputCurrency: null, outputCurrencyAmount: null }))
  expect(store.get(dcaHasOutputAtom)).toBe(false)
  expect(store.get(dcaPricingInputsAtom).limit).toBeNull()
  expect(readReview(rate)).toBeUndefined()
})
