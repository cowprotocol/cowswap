import { withTimeout } from '@cowprotocol/common-utils'
import { isSolanaChain } from '@cowprotocol/cow-sdk'

import { orderBookSDK } from 'cowSdk'

import { getSettledOrderIds, isSolanaTxSignature, orderNormalizer, tradesNormalizer } from 'api/solanaOrderbook'

import { backoffOpts } from './operator.constants'
import {
  GetOrderParams,
  GetTxOrdersParams,
  RawOrder,
  RawTrade,
  GetTradesParams,
  GetOrderCompetitionStatusParams,
  GetSolverCompetitionByTxHashParams,
  OrderCompetitionStatus,
  SolverCompetitionResponse,
} from './types'

export { getAccountOrders } from './accountOrderUtils'

const ENV_REQUEST_TIMEOUT_MS = 12_000

/**
 * Gets a single order by id.
 *
 * Uses `Promise.any` to fetch from both prod and barn at the same time. The first fulfilled promise wins.
 * Only BARN requests are time-bounded to avoid hangs in the optional fallback env.
 */
export async function getOrder(params: GetOrderParams): Promise<RawOrder> {
  const { networkId, orderId } = params
  const context = { chainId: networkId, backoffOpts }
  const normalize = orderNormalizer(networkId)

  const orderPromise = orderBookSDK
    .getOrder(orderId, context)
    .then(normalize)
    .catch((error) => {
      console.error('[getOrder] Error getting PROD order', orderId, networkId, error)
      throw error
    })

  const orderPromiseBarn = withBarnTimeout(orderBookSDK.getOrder(orderId, { ...context, env: 'staging' }), 'getOrder')
    .then(normalize)
    .catch((error) => {
      console.error('[getOrder] Error getting BARN order', orderId, networkId, error)
      throw error
    })

  return Promise.any([orderPromise, orderPromiseBarn])
}

/**
 * Gets order competition status from prod and staging (barn).
 *
 * Uses `Promise.any`, so the first fulfilled response wins.
 * Only BARN requests are time-bounded to avoid hangs in the optional fallback env.
 * Returns `undefined` if neither environment has status data.
 */
export async function getOrderCompetitionStatus(
  params: GetOrderCompetitionStatusParams,
): Promise<OrderCompetitionStatus | undefined> {
  const { networkId, orderId } = params
  const context = { chainId: networkId, backoffOpts }

  const statusPromise = orderBookSDK
    .getOrderCompetitionStatus(orderId, context)
    .then((result) => ensureOrderCompetitionStatus(result, 'PROD'))
    .catch((error) => {
      if (!(error instanceof EmptyCompetitionResultError)) {
        console.error('[getOrderCompetitionStatus] Error getting PROD order status', orderId, networkId, error)
      }
      throw error
    })

  const statusPromiseBarn = withBarnTimeout(
    orderBookSDK.getOrderCompetitionStatus(orderId, { ...context, env: 'staging' }),
    'getOrderCompetitionStatus',
  )
    .then((result) => ensureOrderCompetitionStatus(result, 'BARN'))
    .catch((error) => {
      if (!(error instanceof EmptyCompetitionResultError)) {
        console.error('[getOrderCompetitionStatus] Error getting BARN order status', orderId, networkId, error)
      }
      throw error
    })

  return Promise.any([statusPromise, statusPromiseBarn]).catch(() => undefined)
}

/**
 * Gets solver competition data by transaction hash from prod and staging (barn).
 *
 * Uses `Promise.any`, so the first fulfilled response wins.
 * Only BARN requests are time-bounded to avoid hangs in the optional fallback env.
 * Returns `undefined` if neither environment has competition data.
 */
export async function getSolverCompetitionByTxHash(
  params: GetSolverCompetitionByTxHashParams,
): Promise<SolverCompetitionResponse | undefined> {
  const { networkId, txHash } = params
  const context = { chainId: networkId, backoffOpts }

  const prodPromise = orderBookSDK
    .getSolverCompetition(txHash, context)
    .then((result) => ensureSolverCompetition(result, 'PROD'))
    .catch((error) => {
      if (!(error instanceof EmptyCompetitionResultError)) {
        console.error('[getSolverCompetitionByTxHash] Error getting PROD competition', txHash, networkId, error)
      }
      throw error
    })

  const barnPromise = withBarnTimeout(
    orderBookSDK.getSolverCompetition(txHash, { ...context, env: 'staging' }),
    'getSolverCompetitionByTxHash',
  )
    .then((result) => ensureSolverCompetition(result, 'BARN'))
    .catch((error) => {
      if (!(error instanceof EmptyCompetitionResultError)) {
        console.error('[getSolverCompetitionByTxHash] Error getting BARN competition', txHash, networkId, error)
      }
      throw error
    })

  return Promise.any([prodPromise, barnPromise]).catch(() => undefined)
}

/**
 * Gets a list of trades
 *
 * Optional filters:
 *  - owner: address
 *  - orderId: string
 *
 * Both filters cannot be used at the same time
 */
export async function getTrades(params: GetTradesParams): Promise<RawTrade[]> {
  const { networkId, owner, orderId: orderUid, offset, limit } = params
  const context = { chainId: networkId, backoffOpts }
  const normalize = tradesNormalizer(networkId)

  console.log(`[getTrades] Fetching trades on network ${networkId} with filters`, { owner, orderUid, offset, limit })

  const tradesPromise = orderBookSDK.getTrades({ owner, orderUid, offset, limit }, context).then(normalize)

  const tradesPromiseBarn = withBarnTimeout(
    orderBookSDK.getTrades({ owner, orderUid, offset, limit }, { ...context, env: 'staging' }),
    'getTrades',
  ).then(normalize)

  // There might be orders in both PROD and BARN, so we need to merge the results of both request, as the SDK doesn't do
  // it yet:
  const trades = await Promise.allSettled([tradesPromise, tradesPromiseBarn])

  const prodTrades = trades[0].status === 'fulfilled' ? trades[0].value : []
  const barnTrades = trades[1].status === 'fulfilled' ? trades[1].value : []

  if (trades[0].status === 'rejected') {
    console.error('[getTrades] Error getting PROD trades', params, trades[0].reason)
  }
  if (trades[1].status === 'rejected') {
    console.error('[getTrades] Error getting BARN trades', params, trades[1].reason)
  }

  if (trades[0].status === 'rejected' && trades[1].status === 'rejected') {
    throw new AggregateError(
      [trades[0].reason, trades[1].reason],
      '[getTrades] Failed to fetch trades from all environments',
    )
  }

  return [...prodTrades, ...barnTrades]
}

/**
 * Gets orders for a tx from prod and staging (barn).
 *
 * Uses `Promise.any`, with some custom error handling, so:
 * - The first non-empty array wins.
 * - If one env returns `[]`, we still wait for the other.
 * - If both envs return `[]`, we return `[]`.
 * - If both fail, throws the corresponding `AggregateError`.
 *
 * Both env requests are time-bounded: an env that never responds rejects on timeout instead of
 * leaving `Promise.any` pending forever (which would hang the tx-details search on "loading").
 */
export async function getTxOrders(params: GetTxOrdersParams): Promise<RawOrder[]> {
  const { networkId, txHash } = params
  const context = { chainId: networkId, backoffOpts }
  const isSolana = isSolanaChain(networkId)

  if (isSolana !== isSolanaTxSignature(txHash)) return []

  console.log(`[getTxOrders] Fetching tx orders on network ${networkId}`)

  if (isSolana) return getSolanaTxOrders(params)

  const rejectIfEmpty = (orders: RawOrder[]): RawOrder[] => {
    if (!orders?.length) throw new EmptyTxOrdersResultError()
    return orders
  }

  const orderPromises = withProdTimeout(orderBookSDK.getTxOrders(txHash, context), 'getTxOrders')
    .then(rejectIfEmpty)
    .catch((error) => {
      if (!(error instanceof EmptyTxOrdersResultError)) {
        console.error('[getTxOrders] Error getting PROD orders', networkId, txHash, error)
      }

      throw error
    })

  const orderPromisesBarn = withBarnTimeout(
    orderBookSDK.getTxOrders(txHash, { ...context, env: 'staging' }),
    'getTxOrders',
  )
    .then(rejectIfEmpty)
    .catch((error) => {
      if (!(error instanceof EmptyTxOrdersResultError)) {
        console.error('[getTxOrders] Error getting BARN orders', networkId, txHash, error)
      }

      throw error
    })

  return Promise.any([orderPromises, orderPromisesBarn]).catch((error) => {
    if (error instanceof AggregateError && error.errors?.some((e) => e instanceof EmptyTxOrdersResultError)) {
      return []
    }

    throw error
  })
}

/** Thrown when a competition endpoint returns an empty value so Promise.any can fallback to the other env. */
class EmptyCompetitionResultError extends Error {
  override readonly name = 'EmptyCompetitionResultError'
}

/** Thrown when an env returns [] so Promise.any waits for the other; not logged. */
class EmptyTxOrdersResultError extends Error {
  override readonly name = 'EmptyTxOrdersResultError'
}

function ensureOrderCompetitionStatus(
  status: OrderCompetitionStatus | undefined,
  contextLabel: string,
): OrderCompetitionStatus {
  if (status == null) {
    throw new EmptyCompetitionResultError(`${contextLabel}: empty order competition status`)
  }

  return status
}

function ensureSolverCompetition(
  competition: SolverCompetitionResponse | undefined,
  contextLabel: string,
): SolverCompetitionResponse {
  if (!competition?.solutions?.length) {
    throw new EmptyCompetitionResultError(`${contextLabel}: empty solver competition`)
  }

  return competition
}

async function getSolanaTxOrders({ networkId, txHash }: GetTxOrdersParams): Promise<RawOrder[]> {
  const competition = await withProdTimeout(getSolverCompetitionByTxHash({ networkId, txHash }), 'getTxOrders')
  const orderIds = getSettledOrderIds(competition, txHash)
  const orders = await Promise.allSettled(
    orderIds.map((orderId) => withProdTimeout(getOrder({ networkId, orderId }), 'getTxOrders')),
  )

  return orders.flatMap((order) => (order.status === 'fulfilled' ? [order.value] : []))
}

function withBarnTimeout<T>(promise: Promise<T>, operation: string): Promise<T> {
  return withTimeout(promise, {
    timeout: ENV_REQUEST_TIMEOUT_MS,
    timeoutMessage: `${operation}: BARN. Timeout after ${ENV_REQUEST_TIMEOUT_MS} ms`,
  })
}

function withProdTimeout<T>(promise: Promise<T>, operation: string): Promise<T> {
  return withTimeout(promise, {
    timeout: ENV_REQUEST_TIMEOUT_MS,
    timeoutMessage: `${operation}: PROD. Timeout after ${ENV_REQUEST_TIMEOUT_MS} ms`,
  })
}
