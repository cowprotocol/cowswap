/* eslint-disable @typescript-eslint/no-restricted-imports */ // TODO: Don't use 'modules' import
import { useAtomValue, useSetAtom } from 'jotai'
import { useCallback, useEffect, useMemo, useRef } from 'react'

import { NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { EnrichedOrder, EthflowData, SupportedChainId as ChainId } from '@cowprotocol/cow-sdk'
import { TokensByAddress, useAllActiveTokens } from '@cowprotocol/tokens'
import { OrderClass, UiOrderType } from '@cowprotocol/types'
import { isSafeWalletAtom, useWalletInfo } from '@cowprotocol/wallet'

import { useAddOrderToSurplusQueue } from 'entities/surplusModal'

import { Order, OrderStatus } from 'legacy/state/orders/actions'
import { useAddOrUpdateOrders, useAllOrdersMap, useClearOrdersStorage } from 'legacy/state/orders/hooks'
import { PartialOrdersMap } from 'legacy/state/orders/reducer'
import { classifyOrder, isOrderInvalidated, OrderTransitionStatus } from 'legacy/state/orders/utils'
import { deserializeOrder } from 'legacy/state/orders/utils/deserializeOrder'

import { getTokensListFromOrders, useTokensForOrdersList } from 'modules/orders'
import { apiOrdersAtom } from 'modules/orders/state/apiOrdersAtom'

import { useOrdersFromOrderBook } from 'api/cowProtocol/hooks'
import { getIsBridgeOrder } from 'common/utils/getIsBridgeOrder'
import { getTokenFromMapping } from 'utils/orderUtils/getTokenFromMapping'
import { getUiOrderType } from 'utils/orderUtils/getUiOrderType'

// TODO: update this for ethflow states
const statusMapping: Record<OrderTransitionStatus, OrderStatus | undefined> = {
  cancelled: OrderStatus.CANCELLED,
  expired: OrderStatus.EXPIRED,
  fulfilled: OrderStatus.FULFILLED,
  presignaturePending: OrderStatus.PRESIGNATURE_PENDING,
  pending: OrderStatus.PENDING,
  presigned: OrderStatus.PENDING, // presigned is still pending
  unknown: undefined,
}

/**
 * Orders that just transitioned into `FULFILLED` (per `allOrdersMap`'s previously-known status) and
 * are eligible for the "Transaction completed" surplus modal — mirrors `PendingOrdersUpdater`'s own
 * eligibility check (plain swap orders only, not bridge legs). An order with no previously-known
 * status (never seen locally before, e.g. a past order the API returns on first load) is excluded —
 * only a genuine local pending→fulfilled transition should pop the modal.
 */
export function _getOrdersToQueueForSurplusModal(orders: Order[], allOrdersMap: PartialOrdersMap): Order[] {
  return orders.filter((order) => {
    if (order.status !== OrderStatus.FULFILLED) return false

    const previousStatus = deserializeOrder(allOrdersMap[order.id])?.status
    if (previousStatus === undefined || previousStatus === OrderStatus.FULFILLED) return false

    return getUiOrderType(order) === UiOrderType.SWAP && !getIsBridgeOrder(order)
  })
}

// The order book returns `class: limit` for every order, so a swap is only recognised by its appData
export function _getStoreOrderClass(order: EnrichedOrder): OrderClass {
  return getUiOrderType(order) === UiOrderType.SWAP ? OrderClass.MARKET : OrderClass.LIMIT
}

/**
 * Whether the user cancelled an EthFlow order on-chain, which also returns its ETH.
 * An order rejected at placement can be `cancelled` too, but its ETH stays in the contract until the refund.
 */
export function _isEthFlowOrderCancelled(order: EnrichedOrder): boolean {
  return !!order.ethflowData && order.status === 'cancelled' && order.invalidated
}

/**
 * Updater for orders
 *
 * This updater fetches orders from CoWProtocol backend API instead of onchain (since we work with offline orders)
 * It will:
 * - Fetch the most recent orders (up to ~100), once, on every account/chainId change
 * - Transform them from `OrderMetaData` into the local order representation type `Order`
 * - Identify and try to load tokens present in the orders but not in the local list of tokens
 * - Ignore orders for which a token could not be found
 * - Persist the new tokens and orders on redux
 */
export function OrdersFromApiUpdater(): null {
  const isSafeWallet = useAtomValue(isSafeWalletAtom)
  const clearOrderStorage = useClearOrdersStorage()

  const { account, chainId } = useWalletInfo()
  const allTokens = useAllActiveTokens().tokens
  const tokensAreLoaded = useMemo(() => Object.keys(allTokens).length > 0, [allTokens])
  const addOrUpdateOrders = useAddOrUpdateOrders()
  const addOrderToSurplusQueue = useAddOrderToSurplusQueue()
  const updateApiOrders = useSetAtom(apiOrdersAtom)
  const { orders: ordersFromOrderBook, isLoadingMore } = useOrdersFromOrderBook()
  const getTokensForOrdersList = useTokensForOrdersList()
  const allOrdersMap = useAllOrdersMap({ chainId })

  // Using a ref to store allTokens to avoid re-fetching when new tokens are added
  // but still use the latest whenever the callback is invoked
  const allTokensRef = useRef(allTokens)
  // Updated on every change
  // eslint-disable-next-line react-hooks/refs
  allTokensRef.current = allTokens

  // Same reasoning as `allTokensRef`: read the latest inside `updateOrders` without adding it to
  // that callback's own deps (it changes on every order update, which would otherwise recreate the
  // callback — and the interval effect that calls it — on every poll).
  const allOrdersMapRef = useRef(allOrdersMap)
  // eslint-disable-next-line react-hooks/refs
  allOrdersMapRef.current = allOrdersMap

  const updateOrders = useCallback(
    async (chainId: ChainId): Promise<void> => {
      try {
        if (!ordersFromOrderBook?.length) {
          return
        }

        const tokensToFetch = getTokensListFromOrders(ordersFromOrderBook)
        // Merge fetched tokens with what's currently loaded
        const reallyAllTokens = await getTokensForOrdersList(tokensToFetch)

        // Build store order objects, for all orders which we found both input/output tokens
        // Don't add order for those we didn't
        const orders = _filterOrders(ordersFromOrderBook, reallyAllTokens, chainId)
        console.debug(`OrdersFromApiUpdater::will add/update ${orders.length} out of ${ordersFromOrderBook.length}`)

        /**
         * This updater and `PendingOrdersUpdater` both poll independently and write order status
         * into the same store — `PendingOrdersUpdater` is the one that normally detects a
         * pending→fulfilled transition and queues the "Transaction completed" surplus modal, but it
         * only sees orders still in its own locally-tracked "pending" bucket. If this updater's poll
         * (interval configurable via `ORDER_BOOK_API_UPDATE_INTERVAL`, which e2e's fast-polling mode
         * compresses down to the same ~2s as `PendingOrdersUpdater`'s own interval, making the race
         * far more likely than in production where it normally polls every 30s) writes the fulfilled
         * status here first, the order drops out of that pending bucket before `PendingOrdersUpdater`
         * ever gets a chance to notice the transition — the modal then silently never appears
         */
        const ordersToQueue = _getOrdersToQueueForSurplusModal(orders, allOrdersMapRef.current)

        // Add orders to redux state
        orders.length && addOrUpdateOrders({ orders, chainId, isSafeWallet })

        ordersToQueue.forEach((order) => addOrderToSurplusQueue(order.id))
        // TODO: Replace any with proper type definitions
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (e: any) {
        console.error(`OrdersFromApiUpdater::Failed to fetch orders`, e)
      }
    },
    [addOrUpdateOrders, addOrderToSurplusQueue, ordersFromOrderBook, getTokensForOrdersList, isSafeWallet],
  )

  useEffect(() => {
    updateApiOrders({ orders: ordersFromOrderBook, isLoadingMore })
  }, [isLoadingMore, ordersFromOrderBook, updateApiOrders])

  useEffect(() => {
    if (account && chainId && tokensAreLoaded) {
      updateOrders(chainId)
    }
  }, [account, chainId, tokensAreLoaded, updateOrders])

  useEffect(() => {
    clearOrderStorage()

    return function () {
      clearOrderStorage()
    }
  }, [clearOrderStorage])

  return null
}

function _filterOrders(orders: EnrichedOrder[], tokens: TokensByAddress, chainId: ChainId): Order[] {
  return orders.reduce<Order[]>((acc, order) => {
    const storeOrder = _transformOrderBookOrderToStoreOrder(order, chainId, tokens)
    if (storeOrder) {
      acc.push(storeOrder)
    }
    return acc
  }, [])
}

function _getInputToken(
  isEthFlow: boolean,
  chainId: ChainId,
  sellToken: string,
  allTokens: TokensByAddress,
): ReturnType<typeof getTokenFromMapping> {
  return isEthFlow ? NATIVE_CURRENCIES[chainId] : getTokenFromMapping(sellToken, chainId, allTokens)
}

// TODO: Reduce function complexity by extracting logic
// eslint-disable-next-line complexity
function _transformOrderBookOrderToStoreOrder(
  order: EnrichedOrder,
  chainId: ChainId,
  allTokens: TokensByAddress,
): Order | undefined {
  const {
    uid: id,
    sellToken,
    buyToken,
    creationDate: creationTime,
    receiver,
    ethflowData: ethflowDataRaw,
    owner,
    onchainOrderData,
  } = order
  // Hack, because Swagger doesn't have isRefunded property and backend is going to delete it soon
  const ethflowData: (EthflowData & { isRefunded?: boolean }) | undefined = ethflowDataRaw

  const isEthFlow = Boolean(ethflowData)

  const inputToken = _getInputToken(isEthFlow, chainId, sellToken, allTokens)
  const outputToken = getTokenFromMapping(buyToken, chainId, allTokens)

  const apiStatus = classifyOrder(order)
  const status = statusMapping[apiStatus]

  if (!status) {
    console.warn(`OrdersFromApiUpdater::Order ${id} in unknown internal state: ${apiStatus}`)
    return
  }
  if (!inputToken || !outputToken) {
    console.warn(
      `OrdersFromApiUpdater::Tokens not found for order ${id}: sellToken ${
        !inputToken ? sellToken : 'found'
      } - buyToken ${!outputToken ? buyToken : 'found'}`,
    )
    return
  }

  const storeOrder: Order = {
    ...order,
    class: _getStoreOrderClass(order),
    sellAmountBeforeFee: order.sellAmount,
    inputToken,
    outputToken,
    id,
    creationTime,
    status,
    receiver: receiver || '',
    fullAppData: order.fullAppData,
    apiAdditionalInfo: order,
    isCancelling: apiStatus === 'pending' && isOrderInvalidated(order), // already cancelled in the API, not yet in the UI
    // EthFlow related
    owner: onchainOrderData?.sender || owner,
    validTo: ethflowData?.userValidTo || order.validTo,
    isRefunded: ethflowData?.isRefunded, // TODO: this will be removed from the API
    refundHash: ethflowData?.refundTxHash || undefined,
    buyTokenBalance: order.buyTokenBalance,
    sellTokenBalance: order.sellTokenBalance,
  }

  // EthFlow adjustments
  // It can happen that EthFlow cancellation is identified in the app before the API is aware
  // In that case
  if (_isEthFlowOrderCancelled(order)) {
    storeOrder.status = OrderStatus.CANCELLED
    storeOrder.isCancelling = false
  }

  return storeOrder
}
