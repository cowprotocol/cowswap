import { atom, type Getter } from 'jotai'
import { atomWithStorage, createJSONStorage, unstable_withStorageValidator } from 'jotai/utils'

import type { OnPostedOrderPayload } from '@cowprotocol/events'

import { isPostedOrder, type PostedOrder, toPostedOrder } from '../lib/postedOrder'

import { getPageBackendEnv } from '@/shared/config'

export const POSTED_ORDERS_STORAGE_KEY = `rwaPostedOrders:${getPageBackendEnv()}:v1`

const MAX_POSTED_ORDERS = 50
const NO_ORDERS: PostedOrder[] = []

const storage = unstable_withStorageValidator(isPostedOrders)(createJSONStorage())
const storedPostedOrdersAtom = atomWithStorage<PostedOrder[]>(POSTED_ORDERS_STORAGE_KEY, NO_ORDERS, storage, {
  getOnInit: true,
})

export const postedOrdersAtom = atom((get) => get(storedPostedOrdersAtom))

export const addPostedOrderAtom = atom(null, (get, set, payload: OnPostedOrderPayload) => {
  const order = toPostedOrder(payload, Date.now())
  const others = readPostedOrders(get).filter(({ id }) => id !== order.id)

  set(storedPostedOrdersAtom, [order, ...others].slice(0, MAX_POSTED_ORDERS))
})

export const removePostedOrdersAtom = atom(null, (get, set, ids: string[]) => {
  const stored = readPostedOrders(get)
  const rest = stored.filter(({ id }) => !ids.includes(id))

  if (rest.length !== stored.length) set(storedPostedOrdersAtom, rest)
})

function isPostedOrders(value: unknown): value is PostedOrder[] {
  return Array.isArray(value) && value.every(isPostedOrder)
}

function readPostedOrders(get: Getter): PostedOrder[] {
  return storage.getItem(POSTED_ORDERS_STORAGE_KEY, get(storedPostedOrdersAtom))
}
