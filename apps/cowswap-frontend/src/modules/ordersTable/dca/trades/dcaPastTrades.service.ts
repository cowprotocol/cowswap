import type { TwapPartOrder } from '@cowprotocol/sdk-composable'

import { programmaticOrdersApi, type TwapOrderItem } from 'modules/twap'

const PAGE_SIZE = 100

export async function fetchDcaParts(order: TwapOrderItem): Promise<TwapPartOrder[]> {
  const count = order.partOrdersCount ?? 0
  const parts: TwapPartOrder[] = []
  const ids = new Set<string>()
  for (let page = 1; parts.length < count; page++) {
    const { items, totalCount } = await programmaticOrdersApi.fetchEoaTwapPartOrders(
      order.id,
      order.chainId,
      page,
      PAGE_SIZE,
    )
    if (totalCount !== count || items.length !== Math.min(PAGE_SIZE, count - parts.length)) {
      throw new Error('Incomplete DCA order history')
    }
    for (const part of items) {
      if (ids.has(part.orderUid)) throw new Error('Duplicate DCA part')
      ids.add(part.orderUid)
      parts.push(part)
    }
  }
  return parts
}
