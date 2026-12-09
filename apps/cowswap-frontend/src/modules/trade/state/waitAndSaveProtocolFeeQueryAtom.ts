import { atom, type Getter, type Setter } from 'jotai'

import { getCurrencyAddress, normalizeError } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'

import { captchaCanQuoteAtom } from 'entities/captcha/state/captchaCanQuoteAtom'
import { atomEffect } from 'jotai-effect'
import { atomWithQuery } from 'jotai-tanstack-query'
import { bridgingSdk } from 'tradingSdk/bridgingSdk'

import { tradeQuoteParamsAtom, type QuoteParams } from 'modules/tradeQuote'

import { atomCache } from 'common/state/atomCache'

import { derivedTradeStateAtom } from './derivedTradeStateAtom'
import {
  PROTOCOL_FEE_BPS_CACHE_MAX_SIZE,
  PROTOCOL_FEE_BPS_CACHE_TTL_MS,
  protocolFeeBpsCacheAtom,
} from './protocolFeeBpsCacheAtom'
import { isWaitAndSaveAvailableAtom, waitAndSaveEnabledAtom } from './waitAndSaveEnabledAtom'

import { fetchWaitAndSaveProtocolFeeBps } from '../services/fetchWaitAndSaveProtocolFeeBps'
import {
  getProtocolFeeBpsCacheKey,
  rememberProtocolFeeBps,
  shouldFetchWaitAndSaveProtocolFeeBps,
  type ProtocolFeeBpsCacheTrade,
} from '../utils/protocolFeeBpsCache'
import { shouldApplyWaitAndSaveProtocolFeeResult } from '../utils/waitAndSaveProtocolFeeQuery.utils'

/** Pairs whose off quote came back without a rate. Expires with the same TTL as remembered rates. */
const attemptedWaitAndSaveProtocolFeeKeysAtom = atomCache<{ requestedAt: number }>(
  {},
  {
    ttl: PROTOCOL_FEE_BPS_CACHE_TTL_MS,
    maxSize: PROTOCOL_FEE_BPS_CACHE_MAX_SIZE,
    updateLastUsedOnRead: false,
  },
)

/** Query updates already copied into the fee or attempt cache. */
const consumedWaitAndSaveProtocolFeeUpdatesAtom = atomCache<{ dataUpdatedAt: number }>(
  {},
  {
    ttl: PROTOCOL_FEE_BPS_CACHE_TTL_MS,
    maxSize: PROTOCOL_FEE_BPS_CACHE_MAX_SIZE,
    updateLastUsedOnRead: false,
  },
)

const waitAndSaveProtocolFeeQueryAtom = atomWithQuery<number | null>((get) => waitAndSaveProtocolFeeQueryOptions(get))

const waitAndSaveProtocolFeeEffectAtom = atomEffect((get, set) => {
  const result = get(waitAndSaveProtocolFeeQueryAtom)

  // status stays 'success' during refetch; rewriting would refresh TTL on stale data.
  if (result.status !== 'success' || result.isFetching) return

  const key = protocolFeeCacheKey(get(derivedTradeStateAtom))
  if (!key) return

  const dataUpdatedAt = result.dataUpdatedAt
  const consumedDataUpdatedAt = get(consumedWaitAndSaveProtocolFeeUpdatesAtom)[key]?.dataUpdatedAt
  if (!shouldApplyWaitAndSaveProtocolFeeResult(consumedDataUpdatedAt, dataUpdatedAt, Date.now())) return

  set(consumedWaitAndSaveProtocolFeeUpdatesAtom, (current) => {
    if (current[key]?.dataUpdatedAt === dataUpdatedAt) return current

    return { ...current, [key]: { dataUpdatedAt } }
  })

  const protocolFeeBps = result.data
  if (typeof protocolFeeBps !== 'number') {
    rememberAttempt(set, key)
    return
  }

  set(protocolFeeBpsCacheAtom, (current) => rememberProtocolFeeBps(current, key, protocolFeeBps, Date.now()))
})

/**
 * Reading this fetches a missing protocol-fee rate while Wait & Save is on and stores it in the shared cache.
 * The value is that query, so callers can follow `isFetching` while the rate is still in flight.
 */
export const waitAndSaveProtocolFeeAtom = atom((get) => {
  get(waitAndSaveProtocolFeeEffectAtom)

  return get(waitAndSaveProtocolFeeQueryAtom)
})

function currenciesMatch(request: NonNullable<QuoteParams['quoteParams']>, trade: ProtocolFeeBpsCacheTrade): boolean {
  const sell = trade.inputCurrency
  const buy = trade.outputCurrency
  if (!sell || !buy) return false

  return (
    request.sellTokenChainId === sell.chainId &&
    request.buyTokenChainId === buy.chainId &&
    areAddressesEqual(request.sellTokenAddress, getCurrencyAddress(sell)) &&
    areAddressesEqual(request.buyTokenAddress, getCurrencyAddress(buy))
  )
}

function protocolFeeCacheKey(trade: ProtocolFeeBpsCacheTrade | null): string | undefined {
  if (!trade?.inputCurrency || !trade.outputCurrency) return undefined

  return getProtocolFeeBpsCacheKey({
    orderKind: trade.orderKind,
    sellCurrency: trade.inputCurrency,
    buyCurrency: trade.outputCurrency,
  })
}

function quoteParamsMatchTrade(params: QuoteParams | null, trade: ProtocolFeeBpsCacheTrade | null): boolean {
  const request = params?.quoteParams
  if (!request || !params.appData || !trade) return false
  if (request.kind !== trade.orderKind) return false

  return currenciesMatch(request, trade)
}

async function readProtocolFeeBps(params: QuoteParams | null): Promise<number | null> {
  if (!params?.quoteParams || !params.appData) return null

  try {
    const protocolFeeBps = await fetchWaitAndSaveProtocolFeeBps(
      params.quoteParams,
      params.appData,
      bridgingSdk.getQuote.bind(bridgingSdk),
    )

    return protocolFeeBps ?? null
  } catch (err: unknown) {
    const error = normalizeError(err)
    console.error('[waitAndSaveProtocolFeeQueryAtom] failed to read protocol fee', error)
    throw error
  }
}

function rememberAttempt(set: Setter, key: string): void {
  const requestedAt = Date.now()

  set(attemptedWaitAndSaveProtocolFeeKeysAtom, (current) => {
    const existing = current[key]
    if (existing && requestedAt - existing.requestedAt < PROTOCOL_FEE_BPS_CACHE_TTL_MS) return current

    return { ...current, [key]: { requestedAt } }
  })
}

function waitAndSaveProtocolFeeQueryOptions(get: Getter): {
  queryKey: readonly [string, string | undefined, string, boolean]
  enabled: boolean
  retry: false
  refetchOnWindowFocus: false
  refetchOnReconnect: false
  staleTime: 0
  queryFn: () => Promise<number | null>
} {
  const trade = get(derivedTradeStateAtom)
  const params = get(tradeQuoteParamsAtom)
  const key = protocolFeeCacheKey(trade)

  return {
    queryKey: [
      'waitAndSaveProtocolFeeBps',
      key,
      params?.quoteParams?.amount.toString() ?? '',
      params?.quoteParams?.partiallyFillable ?? false,
    ],
    enabled: shouldFetchWaitAndSaveProtocolFeeBps({
      isEnabled: get(waitAndSaveEnabledAtom),
      isAvailable: get(isWaitAndSaveAvailableAtom),
      canQuote: get(captchaCanQuoteAtom),
      key,
      cache: get(protocolFeeBpsCacheAtom),
      attempts: get(attemptedWaitAndSaveProtocolFeeKeysAtom),
      hasQuoteParams: quoteParamsMatchTrade(params, trade),
      now: Date.now(),
    }),
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: 0,
    queryFn: () => readProtocolFeeBps(params),
  }
}
