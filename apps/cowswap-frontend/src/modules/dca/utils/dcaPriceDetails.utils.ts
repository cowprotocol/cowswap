import type { CurrencyAmount, Fraction, Token } from '@cowprotocol/currency'

import { getDcaDefaultLimit, getDcaMinimumPerTrade, getDcaPriceSide, parseDcaPrice } from './dcaPriceLimit.utils'

import type { DcaDraft } from '../state/dcaDraft.atoms'

export interface DcaPriceDetails {
  side: 'cap' | 'floor'
  pricePreset: number | 'custom'
  limit: DcaDraft['limit']
  price: Fraction | undefined
  minimum: CurrencyAmount<Token> | undefined
  marketPrice: Fraction | undefined
}

export function getDcaPriceDetails(
  draft: DcaDraft,
  { pair, sellToken, buyToken, tradeCount }: { pair: string; sellToken?: Token; buyToken?: Token; tradeCount: number },
  sellPerTrade: CurrencyAmount<Token> | undefined,
  rate: Fraction | undefined,
): DcaPriceDetails {
  const limit = draft.limit?.pair === pair ? draft.limit : null
  const side = limit?.side ?? getDcaPriceSide(sellToken, buyToken, rate)
  const marketPrice = side === 'cap' ? rate?.invert() : rate
  const { pricePreset, price } = getLimitPrice(
    limit,
    marketPrice,
    side,
    getDcaDefaultLimit(side, draft.cadence, tradeCount),
  )
  const minimum =
    sellPerTrade && buyToken && price ? getDcaMinimumPerTrade(sellPerTrade, buyToken, { side, price }) : undefined
  return { side, limit, pricePreset, price, minimum, marketPrice }
}

function getLimitPrice(
  limit: DcaDraft['limit'],
  marketPrice: Fraction | undefined,
  side: DcaPriceDetails['side'],
  defaultLimit: number,
): Pick<DcaPriceDetails, 'pricePreset' | 'price'> {
  if (limit && limit.preset === undefined) return { pricePreset: 'custom', price: parseDcaPrice(limit.value) }
  const pricePreset = limit?.preset ?? defaultLimit
  const factor = side === 'floor' ? 100 - pricePreset : 100 + pricePreset
  return { pricePreset, price: marketPrice?.multiply(factor).divide(100) }
}

const NEAR_MARKET_CAP_PERCENT = 10

export function getPriceDelta(price: Fraction | undefined, market: Fraction | undefined): number | undefined {
  if (!price?.greaterThan(0) || !market?.greaterThan(0)) return undefined

  // The slider stores 12 significant digits, so rounding can put a 0% limit on either side of market.
  return Number(price.divide(market).subtract(1).multiply(100).toFixed(4))
}

export function getPriceWarning(
  delta: number | undefined,
  isCap: boolean,
): { percent: string; kind: 'outside' | 'high' | 'near' } | undefined {
  if (delta === undefined) return undefined

  const outsideMarket = isCap ? delta < 0 : delta > 0
  const percent = Math.abs(delta).toFixed(0)
  if (outsideMarket) return { percent, kind: 'outside' }
  if (!isCap) return undefined
  if (delta > 100) return { percent, kind: 'high' }
  return delta <= NEAR_MARKET_CAP_PERCENT ? { percent, kind: 'near' } : undefined
}
