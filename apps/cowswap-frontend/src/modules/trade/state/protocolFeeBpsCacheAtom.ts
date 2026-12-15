import { jotaiStore } from '@cowprotocol/core'

import { observe } from 'jotai-effect'
import ms from 'ms.macro'

import { currentTradeQuoteAtom } from 'modules/tradeQuote'

import { atomCache } from 'common/state/atomCache'

import { derivedTradeStateAtom } from './derivedTradeStateAtom'

import { nextProtocolFeeBpsCache } from '../utils/protocolFeeBpsCache'

export interface ProtocolFeeBpsCacheEntry {
  protocolFeeBps: number
  requestedAt: number
}

/** A remembered rate older than this is removed and can be fetched again. */
export const PROTOCOL_FEE_BPS_CACHE_TTL_MS = ms`30m`

export const PROTOCOL_FEE_BPS_CACHE_MAX_SIZE = 32

export const protocolFeeBpsCacheAtom = atomCache<ProtocolFeeBpsCacheEntry>(
  {},
  {
    ttl: PROTOCOL_FEE_BPS_CACHE_TTL_MS,
    maxSize: PROTOCOL_FEE_BPS_CACHE_MAX_SIZE,
    updateLastUsedOnRead: false,
  },
)

/**
 * Remember `protocolFeeBps` from the current off quote while this cache is subscribed.
 * `derivedTradeStateAtom` is read too, because the order kind can change before the quote object does.
 * `setCache` is the mounting store's setter. Writing this atom from inside `observe` would subscribe it again.
 */
protocolFeeBpsCacheAtom.onMount = (setCache) => {
  return observe((get) => {
    const quoteState = get(currentTradeQuoteAtom)
    const trade = get(derivedTradeStateAtom)

    setCache((current) => nextProtocolFeeBpsCache(current, quoteState, trade, Date.now()))
  }, jotaiStore)
}
