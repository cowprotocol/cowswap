import { OrderStatus } from '@cowprotocol/cow-sdk'
import type { OnPostedOrderPayload } from '@cowprotocol/events'

import { sortNewestFirst } from './chainOrders'
import { toTradeLeg } from './tradeLeg'

import type { OrderType } from './orderType'
import type { OpenOrder } from '../api/openOrders'
import type { RwaTokenSummary } from '@/entities/asset'

const POSTED_ORDER_TYPES: Partial<Record<string, OrderType>> = { SWAP: 'swap', LIMIT: 'limit' }
const UID_VALID_TO_LENGTH = 8

export function getUnlistedPostedOrders(known: OpenOrder[], loaded: OpenOrder[], now: number): OpenOrder[] {
  return known.filter(
    ({ uid, postedUntil }) => postedUntil !== undefined && postedUntil > now && !loaded.some((o) => o.uid === uid),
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

export function toPostedOrder(
  payload: OnPostedOrderPayload,
  tokens: RwaTokenSummary[],
  now: number,
  postedUntil: number,
): OpenOrder | null {
  const { orderUid, chainId, inputToken, outputToken, inputAmount, outputAmount } = payload
  const type = POSTED_ORDER_TYPES[payload.orderType]

  if (!type || payload.isSafeWallet || payload.isEthFlow || payload.isCrossChain) return null

  const leg = toTradeLeg(chainId, tokens, {
    sellToken: inputToken.address,
    sellAmount: inputAmount.toString(),
    buyToken: outputToken.address,
    buyAmount: outputAmount.toString(),
  })

  if (!leg) return null

  const { address, symbol, decimals } = leg.side === 'buy' ? inputToken : outputToken

  return {
    ...leg,
    counterToken: { chainId, address, symbol: symbol ?? '', decimals },
    uid: orderUid,
    status: OrderStatus.OPEN,
    filledFraction: 0,
    validTo: parseInt(orderUid.slice(-UID_VALID_TO_LENGTH), 16),
    creationDate: new Date(now).toISOString(),
    isSoftCancellable: true,
    isCancelling: false,
    type,
    postedUntil,
  }
}
