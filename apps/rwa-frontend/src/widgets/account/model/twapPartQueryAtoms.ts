import { atom } from 'jotai'

import type { Query } from '@tanstack/react-query'

import { atomFamily } from 'jotai-family'
import { atomWithQuery } from 'jotai-tanstack-query'

import { orderCancellationsAtom } from './orderCancellations'

import { getLoadedTwapPart } from '../api/twapOrders'
import { getSecondsUntilTwapUpdate, type LoadedTwapPart, type TwapSchedule } from '../lib/twapProgress'

import { RWA_QUERY_KEY_ROOT } from '@/shared/api'

interface TwapPartQueryParams {
  uid: string
  chainId: number
  schedule: TwapSchedule
}

const REFRESH_INTERVAL_MS = 15_000
const DUE_REFRESH_INTERVAL_MS = 1_000

export function getTwapPartRefreshInterval(schedule: TwapSchedule, now: number): number {
  const msUntilUpdate = Math.ceil(getSecondsUntilTwapUpdate(schedule, now / 1000) * 1000)

  return Math.max(DUE_REFRESH_INTERVAL_MS, Math.min(REFRESH_INTERVAL_MS, msUntilUpdate))
}

export const noTwapPartAtom = atom<{ data: LoadedTwapPart | null | undefined }>({ data: undefined })

export const twapPartQueryAtomFamily = atomFamily(
  ({ uid, chainId, schedule }: TwapPartQueryParams) =>
    atomWithQuery((get) => {
      const isCancelling = get(orderCancellationsAtom)[uid]?.status === 'pending'

      return {
        queryKey: [RWA_QUERY_KEY_ROOT, 'twap-part', chainId, uid],
        queryFn: () => getLoadedTwapPart({ eventId: uid, chainId }, schedule),
        staleTime: 0,
        refetchInterval: ({ state }: Query<LoadedTwapPart | null, Error>) =>
          isCancelling
            ? REFRESH_INTERVAL_MS
            : getTwapPartRefreshInterval({ ...schedule, loadedPart: state.data ?? undefined }, Date.now()),
      }
    }),
  (a, b) => a.uid === b.uid && a.chainId === b.chainId,
)
