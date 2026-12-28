import {
  areAddressesEqual,
  type EnrichedOrder,
  OrderStatus,
  SigningScheme,
  type SupportedChainId,
} from '@cowprotocol/cow-sdk'
import type { TwapOrder } from '@cowprotocol/sdk-composable'

import { collectTwapOrders, getNewestTwapOrders } from './twapOrders'

import { getChainOrders, type OrdersRefresh, sortNewestFirst } from '../lib/chainOrders'
import { collectPages } from '../lib/collectPages'
import { getFilledFraction, toFraction } from '../lib/filledFraction'
import { getOrderType, type OrderType } from '../lib/orderType'
import { getSupportedChainIds, resolveCounterTokens, settleChains, type TradeLeg, toTradeLeg } from '../lib/tradeLeg'

import type { CowShedTwap } from './cancelCowShedTwap'
import type { TwapSchedule } from '../lib/twapProgress'
import type { RwaTokenSummary } from '@/entities/asset'

import { orderBookApi, programmaticOrderApi } from '@/shared/api'

const ORDERS_PAGE_SIZE = 1000
const MAX_ORDERS_PAGES = 10
const NEWEST_ORDERS_LIMIT = 20
const MAX_ORDERS_BY_ID = 5
const OPEN_STATUSES: readonly OrderStatus[] = [OrderStatus.OPEN, OrderStatus.PRESIGNATURE_PENDING]
const CANCELLATION_BUFFER_MS = 60_000
const OFF_CHAIN_SIGNING_SCHEMES: readonly SigningScheme[] = [SigningScheme.EIP712, SigningScheme.ETHSIGN]

export interface OpenOrder extends TradeLeg {
  /** Order UID, or the creation event ID for a TWAP */
  uid: string
  status: OrderStatus
  /** 0..1 */
  filledFraction: number
  /** Unix seconds */
  validTo: number
  /** ISO 8601 */
  creationDate: string
  /** Can be cancelled with a signed message, otherwise only with a transaction */
  isSoftCancellable: boolean
  isCancelling: boolean
  type: OrderType
  /** Set for a TWAP placed by an EOA, which is cancelled through its CoW Shed */
  cowShedTwap?: CowShedTwap
  /** Set for a TWAP */
  twapSchedule?: TwapSchedule
  postedUntil?: number
}

export interface OpenOrdersQuery {
  owner: string
  /** Only the orders involving these tokens are returned */
  tokens: RwaTokenSummary[]
}

export async function getOpenOrder(
  chainId: SupportedChainId,
  { uid, twapSchedule, counterToken }: OpenOrder,
  tokens: RwaTokenSummary[],
): Promise<OpenOrder | null> {
  const order = twapSchedule
    ? toTwapOpenOrder(chainId, tokens, await getTwap(chainId, uid))
    : toBookOpenOrder(chainId, tokens, await orderBookApi.getOrder(uid, { chainId }))

  return order && { ...order, counterToken }
}

/** Newest first */
export async function getOpenOrders(
  query: OpenOrdersQuery,
  getKnownOrders: () => OpenOrder[] = () => [],
  onChainLoaded: (orders: OpenOrder[]) => void = () => undefined,
): Promise<OpenOrder[]> {
  const failedChainIds: number[] = []
  const orders = await settleChains(getSupportedChainIds(query.tokens), (chainId) =>
    getChainOpenOrders(chainId, query, getKnownOrders).then(
      (chainOrders) => {
        onChainLoaded(chainOrders)

        return chainOrders
      },
      (err: unknown) => {
        failedChainIds.push(chainId)
        throw err
      },
    ),
  )
  const keptOrders = getKnownOrders().filter(({ chainId }) => failedChainIds.includes(chainId))

  return sortNewestFirst([...orders, ...keptOrders])
}

export async function refreshOpenOrders(
  chainId: SupportedChainId,
  { owner, tokens }: OpenOrdersQuery,
  known: OpenOrder[],
): Promise<OrdersRefresh> {
  const [bookOrders, twaps] = await Promise.all([
    orderBookApi.getOrders({ owner, offset: 0, limit: NEWEST_ORDERS_LIMIT }, { chainId }),
    getNewestTwapOrders(chainId, owner, NEWEST_ORDERS_LIMIT).catch(() => null),
  ])
  const wholeOrders = bookOrders.filter((order) => getOrderType(order) !== 'twap')
  const replacedParts = twaps ? known.filter(isTwapPart) : []
  const newestUids = [
    ...wholeOrders.map(({ uid }) => uid),
    ...(twaps ?? []).map(({ eventId }) => eventId),
    ...replacedParts.map(({ uid }) => uid),
  ]
  const newestOrders = [
    ...wholeOrders.map((order) => toBookOpenOrder(chainId, tokens, order)),
    ...(twaps ?? []).map((twap) => toTwapOpenOrder(chainId, tokens, twap)),
  ].flatMap((order) => order ?? [])
  const olderOrders = await loadOrdersById(
    chainId,
    known.filter(({ uid }) => !newestUids.includes(uid)),
    tokens,
  )

  return {
    orders: [...(await addCounterTokens(chainId, newestOrders, known)), ...olderOrders.orders],
    checkedUids: [...newestUids, ...olderOrders.checkedUids],
  }
}

async function addCounterTokens(
  chainId: SupportedChainId,
  orders: OpenOrder[],
  known: OpenOrder[],
): Promise<OpenOrder[]> {
  const knownTokens = new Map(known.map(({ uid, counterToken }) => [uid, counterToken]))
  const newOrders = orders.filter(({ uid }) => !knownTokens.has(uid))

  return [
    ...orders.flatMap((order) => {
      const counterToken = knownTokens.get(order.uid)

      return counterToken === undefined ? [] : { ...order, counterToken }
    }),
    ...(await resolveCounterTokens(chainId, newOrders)),
  ]
}

function getBookOpenOrders(chainId: SupportedChainId, owner: string, tokens: RwaTokenSummary[]): Promise<OpenOrder[]> {
  return collectPages(
    (offset, limit) => orderBookApi.getOrders({ owner, offset, limit }, { chainId }),
    (order) => toBookOpenOrder(chainId, tokens, order),
    { pageSize: ORDERS_PAGE_SIZE, maxPages: MAX_ORDERS_PAGES },
  )
}

async function getChainOpenOrders(
  chainId: SupportedChainId,
  { owner, tokens }: OpenOrdersQuery,
  getKnownOrders: () => OpenOrder[] = () => [],
): Promise<OpenOrder[]> {
  const [bookOrders, twapOrders] = await Promise.all([
    getBookOpenOrders(chainId, owner, tokens),
    getTwapOpenOrders(chainId, owner, tokens).catch(() => {
      const knownTwaps = getChainOrders(getKnownOrders(), chainId).filter((order) => order.twapSchedule)

      return knownTwaps.length ? knownTwaps : null
    }),
  ])
  // A TWAP shows as one row instead of its parts, unless the TWAPs couldn't be loaded
  const openOrders = twapOrders ? [...bookOrders.filter((order) => order.type !== 'twap'), ...twapOrders] : bookOrders

  return sortNewestFirst(await resolveCounterTokens(chainId, openOrders))
}

function getOrderDetails(order: EnrichedOrder): Omit<OpenOrder, keyof TradeLeg> {
  return {
    uid: order.uid,
    status: order.status,
    filledFraction: getFilledFraction(order),
    validTo: order.validTo,
    creationDate: order.creationDate,
    // ETH-flow orders are owned by the ETH-flow contract, which can't sign a cancellation
    isSoftCancellable: !order.onchainOrderData && OFF_CHAIN_SIGNING_SCHEMES.includes(order.signingScheme),
    isCancelling: isBeingCancelled(order),
    type: getOrderType(order),
  }
}

async function getTwap(chainId: SupportedChainId, eventId: string): Promise<TwapOrder> {
  const twap = await programmaticOrderApi.getTwapOrder({ eventId, chainId })

  if (!twap) throw new Error(`TWAP ${eventId} is not found`)

  return twap
}

function getTwapDetails({
  eventId,
  hash,
  owner,
  resolvedOwner,
  schedule,
  executedAmounts,
  createdAt,
}: TwapOrder): Omit<OpenOrder, keyof TradeLeg> {
  const { partSellAmount, numberOfParts, effectiveStartTime, timeBetweenParts } = schedule

  return {
    uid: eventId,
    status: OrderStatus.OPEN,
    filledFraction: toFraction(executedAmounts.executedSellAmount, partSellAmount * BigInt(numberOfParts)),
    validTo: effectiveStartTime + timeBetweenParts * numberOfParts,
    creationDate: new Date(createdAt * 1000).toISOString(),
    isSoftCancellable: false,
    isCancelling: false,
    type: 'twap',
    // A Safe owns its TWAPs, an EOA's are owned by its CoW Shed
    cowShedTwap: areAddressesEqual(owner, resolvedOwner) ? undefined : { eventId, hash, cowShedAddress: owner },
    twapSchedule: toTwapSchedule(schedule),
  }
}

/** TWAPs placed by an EOA are owned by its CoW Shed proxy, so the order book can't find them by the EOA */
function getTwapOpenOrders(chainId: SupportedChainId, owner: string, tokens: RwaTokenSummary[]): Promise<OpenOrder[]> {
  return collectTwapOrders(chainId, owner, (twap) => toTwapOpenOrder(chainId, tokens, twap))
}

function isBeingCancelled(order: EnrichedOrder): boolean {
  return (
    order.status === OrderStatus.CANCELLED &&
    getFilledFraction(order) < 1 &&
    Date.now() - Date.parse(order.creationDate) <= CANCELLATION_BUFFER_MS
  )
}

function isTwapPart({ type, twapSchedule }: OpenOrder): boolean {
  return type === 'twap' && !twapSchedule
}

async function loadOrdersById(
  chainId: SupportedChainId,
  known: OpenOrder[],
  tokens: RwaTokenSummary[],
): Promise<OrdersRefresh> {
  const results = await Promise.all(
    known
      .filter((order) => !isTwapPart(order))
      .slice(0, MAX_ORDERS_BY_ID)
      .map((order) =>
        getOpenOrder(chainId, order, tokens).then(
          (latest) => ({ uid: order.uid, latest }),
          () => null,
        ),
      ),
  )

  return {
    orders: results.flatMap((result) => result?.latest ?? []),
    checkedUids: results.flatMap((result) => result?.uid ?? []),
  }
}

function toBookOpenOrder(chainId: SupportedChainId, tokens: RwaTokenSummary[], order: EnrichedOrder): OpenOrder | null {
  if (!OPEN_STATUSES.includes(order.status) && !isBeingCancelled(order)) return null

  const leg = toTradeLeg(chainId, tokens, order)

  return leg ? { ...leg, ...getOrderDetails(order) } : null
}

function toTwapOpenOrder(chainId: SupportedChainId, tokens: RwaTokenSummary[], twap: TwapOrder): OpenOrder | null {
  if (twap.status !== 'open') return null

  const { sellToken, buyToken, partSellAmount, minPartLimit } = twap.schedule
  const leg = toTradeLeg(chainId, tokens, {
    sellToken,
    sellAmount: partSellAmount.toString(),
    buyToken,
    buyAmount: minPartLimit.toString(),
  })

  return leg ? { ...leg, ...getTwapDetails(twap) } : null
}

function toTwapSchedule({
  effectiveStartTime,
  timeBetweenParts,
  durationOfPart,
  numberOfParts,
}: TwapOrder['schedule']): TwapSchedule {
  return {
    startTime: effectiveStartTime,
    interval: timeBetweenParts,
    partDuration: durationOfPart || timeBetweenParts,
    partsCount: numberOfParts,
  }
}
