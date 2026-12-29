import { EnrichedOrder, SupportedChainId as ChainId } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { CrossChainOrder } from '@cowprotocol/sdk-bridging'
import { BridgeOrderData, Nullish, UiOrderType } from '@cowprotocol/types'

import { Order, OrderStatus, type SerializedOrder } from 'legacy/state/orders/actions'
import { UNWATCHED_CREATING_ORDER_TIMEOUT } from 'legacy/state/orders/consts'
import { classifyOrder, OrderTransitionStatus } from 'legacy/state/orders/utils'

import { getIsOrderNotFoundError, getOrdersByUids } from 'api/cowProtocol'
import { getIsBridgeOrder } from 'common/utils/getIsBridgeOrder'
import { getIsComposableCowChildOrder } from 'utils/orderUtils/getIsComposableCowChildOrder'
import { getOrderFeeAmount } from 'utils/orderUtils/getOrderFeeAmount'
import { getUiOrderType } from 'utils/orderUtils/getUiOrderType'

import { UltimateOrderData } from '../../hooks/useUltimateOrder'
import { TradeAmounts } from '../../types'

export type OrderTransitionData = {
  status: OrderTransitionStatus
  order: EnrichedOrder
  orderType: UiOrderType
}

export type OrderTypesByUid = Record<string, UiOrderType>

export async function fetchAndClassifyOrders(
  ordersFromStore: Order[],
  chainId: ChainId,
): Promise<OrderTransitionData[]> {
  // Creating orders (EthFlow, Solana) aren't indexed by the order-book yet; _updateCreatingOrders handles those
  const orders = ordersFromStore.filter((order) => order.status !== OrderStatus.CREATING)
  // For ComposableCow child orders always request PROD order-book
  const childOrderUids = orders.filter(getIsComposableCowChildOrder).map(({ id }) => id)
  const otherOrderUids = orders.filter((order) => !getIsComposableCowChildOrder(order)).map(({ id }) => id)

  try {
    const apiOrders = await Promise.all([
      getOrdersByUids(chainId, otherOrderUids),
      getOrdersByUids(chainId, childOrderUids, 'prod'),
    ])
    const apiOrdersByUid = new Map(apiOrders.flat().map((order) => [order.uid, order]))

    return orders.flatMap((orderFromStore) => {
      const order = apiOrdersByUid.get(orderFromStore.id)

      return order ? [{ status: classifyOrder(order), order, orderType: getUiOrderType(orderFromStore) }] : []
    })
  } catch {
    console.debug(`[PendingOrdersUpdater] Failed to fetch orders on chain ${chainId}`)
    return []
  }
}

/**
 * Not every order-book response carries `class`/`fullAppData` (e.g. Solana's), so the order type
 * must come from the already-classified `orderTypesByUid` map rather than being re-derived from
 * the fetched API order.
 */
export function getFulfilledOrderUidsForSurplusQueue(
  fulfilledOrders: EnrichedOrder[],
  orderTypesByUid: OrderTypesByUid,
): string[] {
  return fulfilledOrders
    .filter((order) => orderTypesByUid[order.uid] === UiOrderType.SWAP && !getIsBridgeOrder(order))
    .map((order) => order.uid)
}

/**
 * Whether a creating order can be given up on: the order book says it does not exist, and nothing
 * else is in a position to ever say otherwise.
 *
 * An order whose creation transaction is known is failed by `FinalizeTxUpdater` once that
 * transaction dies. A sponsored Solana order has none — its bundle is handed to the order book
 * rather than broadcast — so no failure can reach it, and without this it is polled, and 404s, for
 * as long as the app is open.
 */
export function getIsAbandonedCreatingOrder(order: Order, error: unknown): boolean {
  if (order.orderCreationHash || !getIsOrderNotFoundError(error)) return false

  return Date.now() - new Date(order.creationTime).getTime() > UNWATCHED_CREATING_ORDER_TIMEOUT
}

/**
 * A hidden non-Safe bundle whose presignature never arrived, e.g. the wallet request failed.
 * The user never saw it in the app.
 */
export function getIsNeverSignedHiddenOrder(order: SerializedOrder | undefined): boolean {
  return !!order?.isHidden && !!order.isNonSafePresignBundle && !order.isPresignConfirmedByApi
}

export function getOrdersFromTransitionData(orderData: OrderTransitionData[]): EnrichedOrder[] {
  return orderData.map(({ order }) => order)
}

export function getOrderTypesByUid(orderData: OrderTransitionData[]): OrderTypesByUid {
  return orderData.reduce<OrderTypesByUid>((acc, { order, orderType }) => {
    acc[order.uid] = orderType
    return acc
  }, {})
}

export function getUltimateOrderTradeAmounts({
  orderFromStore,
  bridgeOrderFromStore,
  bridgeOrderFromApi,
}: UltimateOrderData): TradeAmounts {
  const genericOrder = orderFromStore.apiAdditionalInfo ?? orderFromStore
  const { status } = genericOrder

  const { inputToken, outputToken } = orderFromStore
  const executedBuyAmount = orderFromStore.apiAdditionalInfo?.executedBuyAmount
  const executedSellAmount = orderFromStore.apiAdditionalInfo?.executedSellAmount
  const isFulfilled = status === OrderStatus.FULFILLED && executedBuyAmount && executedSellAmount

  // Bridge order
  if (bridgeOrderFromStore) {
    return getBridgeTradeAmounts(bridgeOrderFromStore, bridgeOrderFromApi)
  }

  // Executed swap order
  if (isFulfilled) {
    return {
      inputAmount: stringToCurrency(executedSellAmount, inputToken),
      outputAmount: stringToCurrency(executedBuyAmount, outputToken),
    }
  }

  const sellAmount = genericOrder.sellAmount
  const feeAmount = getOrderFeeAmount({ feeAmount: genericOrder.feeAmount, inputToken })
  const buyAmount = genericOrder.buyAmount

  // Any other swap orders
  return {
    inputAmount: stringToCurrency(sellAmount, inputToken).add(stringToCurrency(feeAmount, inputToken)),
    outputAmount: stringToCurrency(buyAmount, outputToken),
  }
}

/**
 * Resolves the validTo to store once a creating order (EthFlow, Solana) is confirmed indexed by the
 * order-book. EthFlow's `userValidTo` is the most specific/authoritative source; the order-book's
 * generic `validTo` (present on every order, unlike `ethflowData`) covers everything else, including
 * Solana, whose order gets created with whatever the SDK originally quoted until this refresh.
 */
export function resolveValidToOnCreation(orderData: EnrichedOrder, storedValidTo: number): number {
  return orderData.ethflowData?.userValidTo || orderData.validTo || storedValidTo
}

function getBridgeTradeAmounts(
  bridgeOrderFromStore: BridgeOrderData,
  bridgeOrderFromApi?: Nullish<CrossChainOrder>,
): TradeAmounts {
  // Executed order
  if (bridgeOrderFromApi?.bridgingParams.outputAmount) {
    return {
      inputAmount: bridgeOrderFromStore.quoteAmounts.swapSellAmount,
      outputAmount: CurrencyAmount.fromRawAmount(
        bridgeOrderFromStore.quoteAmounts.bridgeMinReceiveAmount.currency,
        bridgeOrderFromApi.bridgingParams.outputAmount.toString(),
      ),
    }
  }

  return {
    inputAmount: bridgeOrderFromStore.quoteAmounts.swapSellAmount,
    outputAmount: bridgeOrderFromStore.quoteAmounts.bridgeMinReceiveAmount,
  }
}

function stringToCurrency(amount: string, currency: Currency): CurrencyAmount<Currency> {
  return CurrencyAmount.fromRawAmount(currency, amount)
}
