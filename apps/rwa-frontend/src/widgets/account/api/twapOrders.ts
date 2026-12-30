import type { SupportedChainId } from '@cowprotocol/cow-sdk'
import type { TwapOrder, TwapPartOrderStatus } from '@cowprotocol/sdk-composable'

import { collectPages } from '../lib/collectPages'
import { getRunningPartIndex, type LoadedTwapPart, type TwapPartStatus, type TwapSchedule } from '../lib/twapProgress'

import { programmaticOrderApi } from '@/shared/api'

const TWAP_ORDERS_PAGE_SIZE = 1000
const MAX_TWAP_ORDERS_PAGES = 10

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
): Promise<LoadedTwapPart | null> {
  const index = getRunningPartIndex(schedule, Date.now() / 1000)

  if (index < 0) return null

  const { items } = await programmaticOrderApi.getTwapPartOrders(
    { eventId, chainId },
    { direction: 'asc', offset: index, limit: 1 },
  )

  return { index, status: getPartStatus(items[0]?.status) }
}

export function getNewestTwapOrders(chainId: SupportedChainId, owner: string, limit: number): Promise<TwapOrder[]> {
  return programmaticOrderApi
    .getTwapOrders({ resolvedOwner: owner, chainId }, { direction: 'desc', offset: 0, limit })
    .then(({ items }) => items)
}

function getPartStatus(status: TwapPartOrderStatus | undefined): TwapPartStatus {
  if (!status || status === 'unconfirmed') return 'scheduled'

  return status === 'open' ? 'open' : 'finished'
}
