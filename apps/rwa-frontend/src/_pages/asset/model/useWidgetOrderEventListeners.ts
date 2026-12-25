import { useStore } from 'jotai'
import { useMemo } from 'react'

import { useConnection } from 'wagmi'

import { type CowWidgetEventListeners, CowWidgetEvents, type OnFulfilledOrderPayload } from '@cowprotocol/events'

import { queryClientAtom } from 'jotai-tanstack-query'

import { assetAccountTabAtomFamily } from './assetAccountTabAtom'

import { isAssetSwap, isPostedAssetSwap } from '../lib/assetOrder'

import type { RwaTokenSummary } from '@/entities/asset'

import { RWA_QUERY_KEY_ROOT } from '@/shared/api'
import {
  addFilledOrderAtom,
  addPostedOrderAtom,
  AWAIT_ORDER_MS,
  awaitedActivityOrderAtom,
  awaitedOpenOrderAtom,
  type AwaitedOrder,
  filledOrdersAtom,
  type OpenOrder,
} from '@/widgets/account'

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
        handler: (payload) => {
          const { orderUid, isSafeWallet } = payload

          if (!isSafeWallet) store.set(assetAccountTabAtomFamily(ticker), 'orders')
          if (isPostedAssetSwap(tokens, payload)) {
            store.set(awaitedOpenOrderAtom, getAwaitedOrder(orderUid, address, ticker))
          }
          if (address) store.set(addPostedOrderAtom, { owner: address, scope: ticker, tokens }, payload)
          refreshAccount()
        },
      },
      ...ORDER_CLOSED_EVENTS.map((event) => ({
        event,
        handler: (payload: OrderOutcome) => {
          const { order } = payload

          store.set(awaitedOpenOrderAtom, (awaited) => (awaited?.id === order.uid ? null : awaited))
          if (event === CowWidgetEvents.ON_FULFILLED_ORDER && isAssetSwap(tokens, payload)) {
            if (address) store.set(addFilledOrderAtom, { owner: address, scope: ticker, tokens }, payload)
            store.set(awaitedActivityOrderAtom, getAwaitedOrder(order.uid, address, ticker))
            store.set(filledOrdersAtom, (orders) => [
              ...orders,
              { uid: order.uid, chainId: payload.chainId, executedBuyAmount: order.executedBuyAmount },
            ])
          }
          removeOpenOrder(order.uid)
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
