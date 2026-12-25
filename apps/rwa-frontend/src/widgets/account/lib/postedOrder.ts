import { areAddressesEqual, OrderStatus } from '@cowprotocol/cow-sdk'
import type { OnPostedOrderPayload } from '@cowprotocol/events'

import { sortNewestFirst } from './chainOrders'
import { findAssetToken, toTradeLeg } from './tradeLeg'

import type { OrderType } from './orderType'
import type { OpenOrder } from '../api/openOrders'
import type { RwaTokenSummary } from '@/entities/asset'

export const AWAIT_ORDER_MS = 60_000

const POSTED_ORDER_TYPES: Partial<Record<string, OrderType>> = { SWAP: 'swap', LIMIT: 'limit' }
const UID_VALID_TO_LENGTH = 8

export interface AccountOrdersTarget {
  owner: string
  tokens: RwaTokenSummary[]
}

export interface PostedOrder {
  /** Order UID, or the ComposableCoW order hash for a TWAP */
  id: string
  owner: string
  chainId: number
  /** ms */
  postedAt: number
  /** `null` when the order can't be shown before the server lists it */
  type: OrderType | null
  isCrossChain: boolean
  inputToken: PostedToken
  outputToken: PostedToken
  /** Atoms */
  inputAmount: string
  /** Atoms */
  outputAmount: string
}

interface PostedToken {
  address: string
  symbol: string
  decimals: number
}

export function getAwaitedOrders(
  posted: PostedOrder[],
  target: AccountOrdersTarget,
  orders: OpenOrder[] | undefined,
  now: number,
): PostedOrder[] {
  return posted.filter(
    (order) =>
      !order.type &&
      order.postedAt + AWAIT_ORDER_MS > now &&
      isPostedIn(order, target) &&
      !orders?.some(({ uid, cowShedTwap }) => uid === order.id || cowShedTwap?.hash === order.id),
  )
}

export function getPostedOpenOrders(posted: PostedOrder[], target: AccountOrdersTarget): OpenOrder[] {
  return posted
    .filter((order) => isPostedIn(order, target))
    .flatMap((order) => toPostedOpenOrder(order, target.tokens) ?? [])
}

export function getUnlistedPostedOrders(known: OpenOrder[], loaded: OpenOrder[], now: number): OpenOrder[] {
  return known.filter(
    ({ uid, postedUntil }) => postedUntil !== undefined && postedUntil > now && !loaded.some((o) => o.uid === uid),
  )
}

export function isPostedOrder(value: unknown): value is PostedOrder {
  if (typeof value !== 'object' || value === null) return false

  const { id, owner, chainId, postedAt, inputToken, outputToken, inputAmount, outputAmount } = value as Partial<
    Record<keyof PostedOrder, unknown>
  >

  return (
    [id, owner, inputAmount, outputAmount].every((item) => typeof item === 'string') &&
    [chainId, postedAt].every((item) => typeof item === 'number') &&
    [inputToken, outputToken].every(isPostedToken)
  )
}

export function keepPostedOrders(
  known: OpenOrder[],
  loaded: OpenOrder[],
  closedUids: string[],
  now: number,
): OpenOrder[] {
  const posted = getUnlistedPostedOrders(known, loaded, now).filter(({ uid }) => !closedUids.includes(uid))

  return posted.length ? sortNewestFirst([...loaded, ...posted]) : loaded
}

export function toPostedOrder(payload: OnPostedOrderPayload, owner: string, now: number): PostedOrder {
  const { orderUid, chainId, orderType, inputToken, outputToken, inputAmount, outputAmount, isCrossChain } = payload
  const isListedByServerOnly = payload.isSafeWallet || payload.isEthFlow || isCrossChain

  return {
    id: orderUid,
    owner,
    chainId,
    postedAt: now,
    type: (!isListedByServerOnly && POSTED_ORDER_TYPES[orderType]) || null,
    isCrossChain: !!isCrossChain,
    inputToken: toPostedToken(inputToken),
    outputToken: toPostedToken(outputToken),
    inputAmount: inputAmount.toString(),
    outputAmount: outputAmount.toString(),
  }
}

function isPostedIn(order: PostedOrder, { owner, tokens }: AccountOrdersTarget): boolean {
  const { chainId, inputToken, outputToken, isCrossChain } = order

  return (
    areAddressesEqual(order.owner, owner) &&
    (!!findAssetToken(tokens, chainId, inputToken.address) ||
      (!isCrossChain && !!findAssetToken(tokens, chainId, outputToken.address)))
  )
}

function isPostedToken(value: unknown): value is PostedToken {
  if (typeof value !== 'object' || value === null) return false

  const { address, symbol, decimals } = value as Partial<Record<keyof PostedToken, unknown>>

  return typeof address === 'string' && typeof symbol === 'string' && typeof decimals === 'number'
}

function toPostedOpenOrder(order: PostedOrder, tokens: RwaTokenSummary[]): OpenOrder | null {
  const { id, chainId, postedAt, type, inputToken, outputToken, inputAmount, outputAmount } = order
  const leg = toTradeLeg(chainId, tokens, {
    sellToken: inputToken.address,
    sellAmount: inputAmount,
    buyToken: outputToken.address,
    buyAmount: outputAmount,
  })

  if (!type || !leg) return null

  return {
    ...leg,
    counterToken: { chainId, ...(leg.side === 'buy' ? inputToken : outputToken) },
    uid: id,
    status: OrderStatus.OPEN,
    filledFraction: 0,
    validTo: parseInt(id.slice(-UID_VALID_TO_LENGTH), 16),
    creationDate: new Date(postedAt).toISOString(),
    isSoftCancellable: true,
    isCancelling: false,
    type,
    postedUntil: postedAt + AWAIT_ORDER_MS,
  }
}

function toPostedToken({ address, symbol, decimals }: OnPostedOrderPayload['inputToken']): PostedToken {
  return { address, symbol: symbol ?? '', decimals }
}
