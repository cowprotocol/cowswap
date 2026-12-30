import type { CurrencyAmount, Fraction, Token } from '@cowprotocol/currency'

import {
  getDefaultPriceProtectionPercent,
  getDcaMinPartLimit,
  getDefaultPriceProtectionKind,
  parseDcaPrice,
} from './dcaPriceProtection.utils'

import type { DcaPriceProtectionKind, DcaPriceProtectionDraft } from '../dcaPrice.types'
import type { DcaDraft } from '../state/dcaDraft.atoms'

export interface DcaPriceDetails {
  priceProtectionKind: DcaPriceProtectionKind
  priceProtectionPreset: number | 'custom'
  limit: DcaPriceProtectionDraft | null
  worstAcceptedPrice?: Fraction
  minPartLimit: CurrencyAmount<Token> | undefined
  marketPrice?: Fraction
}

export function getDcaPriceDetails(
  draft: Pick<DcaDraft, 'limit' | 'cadence'>,
  { sellToken, buyToken, numOfParts }: { sellToken?: Token; buyToken?: Token; numOfParts: number },
  partSellAmount: CurrencyAmount<Token> | undefined,
  buyPerSell: Fraction | undefined,
): DcaPriceDetails {
  const { limit } = draft
  const priceProtectionKind =
    limit?.priceProtectionKind ?? getDefaultPriceProtectionKind(sellToken, buyToken, buyPerSell)
  const marketPrice = priceProtectionKind === 'cap' ? buyPerSell?.invert() : buyPerSell
  const { priceProtectionPreset, worstAcceptedPrice } = getWorstAcceptedPrice(
    limit,
    marketPrice,
    priceProtectionKind,
    getDefaultPriceProtectionPercent(priceProtectionKind, draft.cadence, numOfParts),
  )
  const minPartLimit =
    partSellAmount && buyToken && worstAcceptedPrice
      ? getDcaMinPartLimit(partSellAmount, buyToken, { priceProtectionKind, worstAcceptedPrice })
      : undefined
  return { priceProtectionKind, limit, priceProtectionPreset, worstAcceptedPrice, minPartLimit, marketPrice }
}

function getWorstAcceptedPrice(
  limit: DcaPriceProtectionDraft | null,
  marketPrice: Fraction | undefined,
  priceProtectionKind: DcaPriceProtectionKind,
  defaultProtectionPercent: number,
): Pick<DcaPriceDetails, 'priceProtectionPreset' | 'worstAcceptedPrice'> {
  if (limit?.kind === 'custom')
    return { priceProtectionPreset: 'custom', worstAcceptedPrice: parseDcaPrice(limit.value) }
  const priceProtectionPreset = limit?.percent ?? defaultProtectionPercent
  const factor = priceProtectionKind === 'floor' ? 100 - priceProtectionPreset : 100 + priceProtectionPreset
  return { priceProtectionPreset, worstAcceptedPrice: marketPrice?.multiply(factor).divide(100) }
}

const NEAR_MARKET_CAP_PERCENT = 10

export function getPriceDelta(
  worstAcceptedPrice: Fraction | undefined,
  market: Fraction | undefined,
): number | undefined {
  if (!worstAcceptedPrice?.greaterThan(0) || !market?.greaterThan(0)) return undefined

  // The slider stores 12 significant digits, so rounding can put a 0% limit on either side of market.
  return Number(worstAcceptedPrice.divide(market).subtract(1).multiply(100).toFixed(4))
}

export function getPriceWarning(
  delta: number | undefined,
  isCap: boolean,
  initialDelta?: number,
): { percent: string; kind: 'outside' | 'high' | 'near'; marketMoved?: boolean } | undefined {
  if (delta === undefined) return undefined

  const outsideMarket = isCap ? delta < 0 : delta > 0
  const percent = Math.abs(delta).toFixed(0)
  if (outsideMarket) return { percent, kind: 'outside' }
  if (!isCap) return undefined
  if (delta > 100) return { percent, kind: 'high' }
  if (delta > NEAR_MARKET_CAP_PERCENT) return undefined
  return { percent, kind: 'near', marketMoved: initialDelta !== undefined && initialDelta > NEAR_MARKET_CAP_PERCENT }
}
