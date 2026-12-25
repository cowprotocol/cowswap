import { atom } from 'jotai'
import { atomWithStorage, createJSONStorage, unstable_withStorageValidator } from 'jotai/utils'

import type { OnPostedOrderPayload } from '@cowprotocol/events'

import { isPostedOrder, type PostedOrder, toPostedOrder } from '../lib/postedOrder'

export const POSTED_ORDERS_STORAGE_KEY = 'rwaPostedOrders:v1'

const MAX_POSTED_ORDERS = 50
const NO_ORDERS: PostedOrder[] = []

const storage = unstable_withStorageValidator(isPostedOrders)(createJSONStorage())
const storedPostedOrdersAtom = atomWithStorage<PostedOrder[]>(POSTED_ORDERS_STORAGE_KEY, NO_ORDERS, storage, {
  getOnInit: true,
})

export const postedOrdersAtom = atom((get) => get(storedPostedOrdersAtom))

export const addPostedOrderAtom = atom(null, (_get, set, owner: string, payload: OnPostedOrderPayload) => {
  const order = toPostedOrder(payload, owner, Date.now())
  const others = readPostedOrders().filter(({ id }) => id !== order.id)

  set(storedPostedOrdersAtom, [order, ...others].slice(0, MAX_POSTED_ORDERS))
})

export const removePostedOrdersAtom = atom(null, (_get, set, ids: string[]) => {
  const stored = readPostedOrders()
  const rest = stored.filter(({ id }) => !ids.includes(id))

  if (rest.length !== stored.length) set(storedPostedOrdersAtom, rest)
})

function isPostedOrders(value: unknown): value is PostedOrder[] {
  return Array.isArray(value) && value.every(isPostedOrder)
}

function readPostedOrders(): PostedOrder[] {
  return storage.getItem(POSTED_ORDERS_STORAGE_KEY, NO_ORDERS)
}
