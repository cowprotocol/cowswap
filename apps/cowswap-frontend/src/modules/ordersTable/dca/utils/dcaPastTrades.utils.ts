import { getExplorerOrderLink } from '@cowprotocol/common-utils'
import type { UID } from '@cowprotocol/cow-sdk'
import type { TwapPartOrder } from '@cowprotocol/sdk-composable'

import BigNumber from 'bignumber.js'

import type { TwapOrderItem } from 'modules/twap'

import { getTwapPartStartTime } from 'common/utils/getTwapPartStartTime.utils'

import { getDcaOrderStart } from './dcaOrderTiming.utils'

import type { OrderTableGroup } from '../../state/ordersTable.types'
import type { DcaPastTrade } from '../dcaPastTrades.types'

interface Part {
  id?: string
  start: number
  filled: boolean
  skipped: boolean
  sold?: string
  received?: string
  minimum: string
}

export function formatTradeAmount(value: string): string {
  return new BigNumber(value).precision(5).toFormat()
}

export function getPastTrades(
  item: OrderTableGroup,
  order: TwapOrderItem,
  isCap: boolean,
  { indexed, outputUsd }: { indexed?: { parts: TwapPartOrder[]; now: number }; outputUsd?: string } = {},
): DcaPastTrade[] {
  const parts =
    indexed?.parts.map((part) => indexedPart(part, order, indexed.now)) ??
    item.children.map((part) => localPart(part, order))
  const first = getDcaOrderStart(order)
  return parts
    .sort((a, b) => a.start - b.start)
    .flatMap((part, index) => {
      if (!part.filled && !part.skipped) return []
      const offset = (part.start - first) / order.order.t
      return [
        {
          number: Number.isInteger(offset) && offset >= 0 ? offset + 1 : index + 1,
          start: part.start,
          explorerUrl: part.id ? getExplorerOrderLink(order.chainId, part.id as UID) : undefined,
          status: part.filled ? ('filled' as const) : ('skipped' as const),
          ...amounts(part, item, isCap, outputUsd),
        },
      ]
    })
}

function amounts(part: Part, item: OrderTableGroup, isCap: boolean, outputUsd?: string): Partial<DcaPastTrade> {
  const { inputToken, outputToken } = item.parent
  if (!part.filled || !part.received || !part.sold) return {}
  const received = new BigNumber(part.received).shiftedBy(-outputToken.decimals)
  const sold = new BigNumber(part.sold).shiftedBy(-inputToken.decimals)
  if (!received.gt(0) || !sold.gt(0)) return {}
  const surplus = BigNumber.maximum(received.minus(new BigNumber(part.minimum).shiftedBy(-outputToken.decimals)), 0)
  return {
    sold: sold.toFixed(),
    received: received.toFixed(),
    fillPrice: (isCap ? sold.div(received) : received.div(sold)).toFixed(),
    surplusUsd: outputUsd ? '$' + surplus.times(outputUsd).toFormat(2) : undefined,
    surplus: surplus.div(received).times(100).toFixed(2),
  }
}

function indexedPart(part: TwapPartOrder, order: TwapOrderItem, now: number): Part {
  return {
    id: part.status === 'unconfirmed' ? undefined : part.orderUid,
    start: part.validTo === null ? part.createdAt : getTwapPartStartTime(part.validTo, order.order),
    filled: part.status === 'fulfilled',
    skipped:
      part.status === 'expired' ||
      part.status === 'unfilled' ||
      (part.status === 'unconfirmed' && part.validTo !== null && part.validTo < now),
    sold: part.executedSellAmount?.toString(),
    received: part.executedBuyAmount?.toString(),
    minimum: part.buyAmount.toString(),
  }
}

function localPart(part: OrderTableGroup['parent'], order: TwapOrderItem): Part {
  return {
    id: part.composableCowInfo?.isVirtualPart ? undefined : part.id,
    start: getTwapPartStartTime(part.expirationTime.getTime() / 1000, order.order),
    filled: part.status === 'fulfilled',
    skipped: part.status === 'expired',
    sold: part.executionData.executedSellAmount.toString(),
    received: part.executionData.executedBuyAmount.toString(),
    minimum: part.buyAmount,
  }
}
