import { createStore } from 'jotai'

import { getAddressKey, PriceQuality } from '@cowprotocol/cow-sdk'

import { tradeQuotesAtom, updatePendingQuotesAtom } from './tradeQuoteAtom'

import { TradeQuoteFetchParams } from '../types'

const SELL_TOKEN = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'

function fetchParams(priceQuality: PriceQuality, fetchStartTimestamp = 1): TradeQuoteFetchParams {
  return { hasParamsChanged: false, priceQuality, fetchStartTimestamp }
}

function setup(): {
  start(params: TradeQuoteFetchParams): void
  settle(params: TradeQuoteFetchParams): void
  pending(): TradeQuoteFetchParams[] | null
} {
  const store = createStore()

  return {
    start: (params) => store.set(updatePendingQuotesAtom, SELL_TOKEN, params, false),
    settle: (params) => store.set(updatePendingQuotesAtom, SELL_TOKEN, params, true),
    pending: () => store.get(tradeQuotesAtom)[getAddressKey(SELL_TOKEN)]?.pendingQuotes?.requests ?? null,
  }
}

describe('updatePendingQuotesAtom', () => {
  it('Clears the round once the final quote settles, even while the fast quote of the round is still pending', () => {
    const { start, settle, pending } = setup()
    const fast = fetchParams(PriceQuality.FAST)
    const verified = fetchParams(PriceQuality.VERIFIED)

    start(fast)
    start(verified)
    settle(verified)

    expect(pending()).toBeNull()

    // The late fast request settling afterwards is a no-op
    settle(fast)
    expect(pending()).toBeNull()
  })

  it('Keeps waiting for the final quote when the fast quote settles first', () => {
    const { start, settle, pending } = setup()
    const fast = fetchParams(PriceQuality.FAST)
    const verified = fetchParams(PriceQuality.VERIFIED)

    start(fast)
    start(verified)
    settle(fast)

    expect(pending()).toEqual([verified])

    settle(verified)
    expect(pending()).toBeNull()
  })

  it('Keeps a second final request of the same round pending', () => {
    const { start, settle, pending } = setup()
    const fast = fetchParams(PriceQuality.FAST)
    const verified = fetchParams(PriceQuality.VERIFIED)
    const verified2 = fetchParams(PriceQuality.VERIFIED)

    start(fast)
    start(verified)
    start(verified2)
    settle(verified)

    expect(pending()).toEqual([verified2])
  })

  it('Ignores a final request of a previous round settling', () => {
    const { start, settle, pending } = setup()
    const oldVerified = fetchParams(PriceQuality.VERIFIED, 1)
    const fast = fetchParams(PriceQuality.FAST, 2)
    const verified = fetchParams(PriceQuality.VERIFIED, 2)

    start(oldVerified)
    start(fast)
    start(verified)
    settle(oldVerified)

    expect(pending()).toEqual([fast, verified])
  })
})
