import { withTimeout } from 'viem'

import type { SupportedChainId } from '@cowprotocol/cow-sdk'
import type { TwapOrder, TwapPartOrderStatus } from '@cowprotocol/sdk-composable'

import { collectPages } from '../lib/collectPages'
import { getRunningPartIndex, type TwapPartStatus, type TwapSchedule } from '../lib/twapProgress'

import { programmaticOrderApi } from '@/shared/api'

const TWAP_ORDERS_PAGE_SIZE = 1000
const MAX_TWAP_ORDERS_PAGES = 10
const PART_REQUEST_TIMEOUT_MS = 3_000

/** TWAPs placed by `owner`, an EOA or a Safe, newest first. An EOA's TWAPs are owned by its CoW Shed */
export function collectTwapOrders<R>(
  chainId: SupportedChainId,
  owner: string,
  select: (twap: TwapOrder) => R | null,
): Promise<R[]> {
  return collectPages(
    (offset, limit) =>
      programmaticOrderApi
        .getTwapOrders({ resolvedOwner: owner, chainId }, { direction: 'desc', offset, limit })
        .then(({ items }) => items),
    select,
    { pageSize: TWAP_ORDERS_PAGE_SIZE, maxPages: MAX_TWAP_ORDERS_PAGES },
  )
}

export async function getLoadedTwapPart(
  { eventId, chainId }: Pick<TwapOrder, 'eventId' | 'chainId'>,
  schedule: TwapSchedule,
): Promise<TwapSchedule['loadedPart']> {
  const index = getRunningPartIndex(schedule, Date.now() / 1000)

  if (index < 0) return undefined

  try {
    const { items } = await withTimeout(
      () => programmaticOrderApi.getTwapPartOrders({ eventId, chainId }, { direction: 'asc', offset: index, limit: 1 }),
      { timeout: PART_REQUEST_TIMEOUT_MS, errorInstance: new Error('The TWAP part request timed out') },
    )

    return { index, status: getPartStatus(items[0]?.status) }
  } catch {
    return { index, status: 'open' }
  }
}

function getPartStatus(status: TwapPartOrderStatus | undefined): TwapPartStatus {
  if (!status || status === 'unconfirmed') return 'scheduled'

  return status === 'open' ? 'open' : 'finished'
}
