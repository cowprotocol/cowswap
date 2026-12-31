import type { TwapPartOrder } from '@cowprotocol/sdk-composable'

import { programmaticOrdersApi, type TwapOrderItem } from 'modules/twap'

const PAGE_SIZE = 100
const MAX_CONCURRENT_PAGES = 3

export async function fetchDcaParts(order: TwapOrderItem): Promise<TwapPartOrder[]> {
  const count = order.partOrdersCount ?? 0
  const parts: TwapPartOrder[] = []
  const pages = Math.ceil(count / PAGE_SIZE)
  for (let first = 1; first <= pages; first += MAX_CONCURRENT_PAGES) {
    const length = Math.min(MAX_CONCURRENT_PAGES, pages - first + 1)
    const batch = await Promise.all(
      Array.from({ length }, (_, i) =>
        programmaticOrdersApi.fetchEoaTwapPartOrders(order.id, order.chainId, first + i, PAGE_SIZE),
      ),
    )
    for (const { items, totalCount } of batch) {
      if (totalCount !== count || items.length !== Math.min(PAGE_SIZE, count - parts.length)) {
        throw new Error('Incomplete DCA order history')
      }
      parts.push(...items)
    }
  }
  if (new Set(parts.map((part) => part.orderUid)).size !== count) throw new Error('Duplicate DCA part')
  return parts
}
