import type { Currency, Price } from '@cowprotocol/currency'

import { plural, t } from '@lingui/core/macro'

import type { TwapOrderItem } from 'modules/twap'

import type { DcaOrderSummary } from './dcaOrderSummary.utils'

interface PlanNoticeParams {
  order: TwapOrderItem
  spotPrice?: Price<Currency, Currency> | null
}

export function getPlanNotice(params: PlanNoticeParams, summary: DcaOrderSummary, now: number): string | undefined {
  const { order } = params
  const { first, scheduled, open } = summary
  if (order.status === 'Cancelling' && scheduled !== undefined) {
    const stopping = plural(scheduled, { one: 'Stopping # trade', other: 'Stopping # trades' })
    return open ? stopping + ' · ' + t`1 open may fill` : stopping
  }
  if (first && first > now && scheduled) {
    const days = Math.ceil((first - now) / 86400)
    return t`Starts in ${days}d · ${scheduled} scheduled`
  }
  return marketNotice(params, summary)
}

function marketNotice(
  { order, spotPrice }: PlanNoticeParams,
  { open, sellSymbol, buySymbol, priceProtectionKind }: DcaOrderSummary,
): string | undefined {
  if (!open || !spotPrice || spotPrice.numerator <= 0n) return
  const { minPartLimit, partSellAmount } = order.order
  if (spotPrice.numerator * BigInt(partSellAmount) >= spotPrice.denominator * BigInt(minPartLimit)) return
  const cap = priceProtectionKind === 'cap'
  const market = (cap ? spotPrice.invert() : spotPrice).toSignificant(5, { groupSeparator: ',' })
  const symbol = cap ? sellSymbol : buySymbol
  return t`Waiting for price · Market ${market} ${symbol}`
}
