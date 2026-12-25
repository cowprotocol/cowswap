import { useStore } from 'jotai'
import { useMemo } from 'react'

import { useConnection } from 'wagmi'

import { type CowWidgetEventListeners, CowWidgetEvents, type OnFulfilledOrderPayload } from '@cowprotocol/events'

import { queryClientAtom } from 'jotai-tanstack-query'

import { assetAccountTabAtomFamily } from './assetAccountTabAtom'

import { isAssetSwap } from '../lib/assetOrder'

import type { RwaTokenSummary } from '@/entities/asset'

import { RWA_QUERY_KEY_ROOT } from '@/shared/api'
import {
  awaitedActivityOrderAtom,
  awaitedOpenOrderAtom,
  type AwaitedOrder,
  filledOrdersAtom,
  type OpenOrder,
} from '@/widgets/account'

const AWAIT_ORDER_MS = 60_000

const ORDER_CLOSED_EVENTS = [
  CowWidgetEvents.ON_FULFILLED_ORDER,
  CowWidgetEvents.ON_CANCELLED_ORDER,
  CowWidgetEvents.ON_EXPIRED_ORDER,
] as const

type OrderOutcome = Pick<OnFulfilledOrderPayload, 'chainId' | 'order'>

export function useWidgetOrderEventListeners({
  ticker,
  tokens,
}: {
  ticker: string
  tokens: RwaTokenSummary[]
}): CowWidgetEventListeners {
  const store = useStore()
  const { address } = useConnection()

  return useMemo(() => {
    const refreshAccount = (): void => {
      const queryClient = store.get(queryClientAtom)

      void queryClient.invalidateQueries({ queryKey: [RWA_QUERY_KEY_ROOT, 'open-orders'] })
      void queryClient.invalidateQueries({ queryKey: [RWA_QUERY_KEY_ROOT, 'activity'] })
    }

    const removeOpenOrder = (uid: string): void => {
      store
        .get(queryClientAtom)
        .setQueriesData<
          OpenOrder[]
        >({ queryKey: [RWA_QUERY_KEY_ROOT, 'open-orders'] }, (orders) => orders?.filter((order) => order.uid !== uid))
    }

    return [
      {
        event: CowWidgetEvents.ON_POSTED_ORDER,
        handler: ({ orderUid, isSafeWallet }) => {
          if (!isSafeWallet) store.set(assetAccountTabAtomFamily(ticker), 'orders')
          store.set(awaitedOpenOrderAtom, getAwaitedOrder(orderUid, address, ticker))
          refreshAccount()
        },
      },
      ...ORDER_CLOSED_EVENTS.map((event) => ({
        event,
        handler: (payload: OrderOutcome) => {
          const { order } = payload

          store.set(awaitedOpenOrderAtom, (awaited) => (awaited?.id === order.uid ? null : awaited))
          if (event === CowWidgetEvents.ON_FULFILLED_ORDER) removeOpenOrder(order.uid)
          if (event === CowWidgetEvents.ON_FULFILLED_ORDER && isAssetSwap(tokens, payload)) {
            store.set(awaitedActivityOrderAtom, getAwaitedOrder(order.uid, address, ticker))
            store.set(filledOrdersAtom, (orders) => [...orders, { uid: order.uid, chainId: payload.chainId }])
          }
          refreshAccount()
        },
      })),
      { event: CowWidgetEvents.ON_PRESIGNED_ORDER, handler: refreshAccount },
    ]
  }, [store, ticker, tokens, address])
}

function getAwaitedOrder(id: string, owner: string | undefined, scope: string): AwaitedOrder | null {
  return owner ? { id, owner, scope, until: Date.now() + AWAIT_ORDER_MS } : null
}
