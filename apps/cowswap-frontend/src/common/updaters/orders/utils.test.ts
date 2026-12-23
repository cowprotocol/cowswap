import {
  EnrichedOrder,
  OrderKind,
  OrderStatus as ApiOrderStatus,
  SigningScheme,
  SupportedChainId,
} from '@cowprotocol/cow-sdk'
import { Token } from '@cowprotocol/currency'
import { OrderClass, UiOrderType } from '@cowprotocol/types'

import { Order, OrderStatus, type SerializedOrder } from 'legacy/state/orders/actions'
import { UNWATCHED_CREATING_ORDER_TIMEOUT } from 'legacy/state/orders/consts'

import { getOrdersByUids } from 'api/cowProtocol'
import { getIsBridgeOrder } from 'common/utils/getIsBridgeOrder'

import {
  fetchAndClassifyOrders,
  getIsAbandonedCreatingOrder,
  getFulfilledOrderUidsForSurplusQueue,
  getIsNeverSignedHiddenOrder,
  getOrdersFromTransitionData,
  getOrderTypesByUid,
  getUltimateOrderTradeAmounts,
  OrderTransitionData,
  resolveValidToOnCreation,
} from './utils'

jest.mock('api/cowProtocol', () => ({
  getOrdersByUids: jest.fn(),
  getIsOrderNotFoundError: jest.requireActual('api/cowProtocol/getIsOrderNotFoundError').getIsOrderNotFoundError,
}))

jest.mock('common/utils/getIsBridgeOrder', () => ({
  getIsBridgeOrder: jest.fn(() => false),
}))

const getOrdersByUidsMock = getOrdersByUids as jest.MockedFunction<typeof getOrdersByUids>
const getIsBridgeOrderMock = getIsBridgeOrder as jest.MockedFunction<typeof getIsBridgeOrder>

const CHAIN_ID = SupportedChainId.MAINNET

function buildApiOrder(overrides: Partial<EnrichedOrder> = {}): EnrichedOrder {
  return {
    uid: '0xapi-order',
    owner: '0xowner',
    sellToken: '0x0000000000000000000000000000000000000001',
    buyToken: '0x0000000000000000000000000000000000000002',
    receiver: null,
    sellAmount: '100',
    buyAmount: '100',
    validTo: Math.floor(Date.now() / 1000) + 3600,
    feeAmount: '0',
    kind: OrderKind.SELL,
    partiallyFillable: false,
    signingScheme: SigningScheme.EIP712,
    signature: '0xsignature',
    creationDate: new Date().toISOString(),
    class: OrderClass.LIMIT,
    executedSellAmount: '100',
    executedSellAmountBeforeFees: '100',
    executedBuyAmount: '100',
    executedFeeAmount: '0',
    invalidated: false,
    status: ApiOrderStatus.OPEN,
    totalFee: '0',
    ...overrides,
  } as EnrichedOrder
}

function buildStoredOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: '0xstored-order',
    owner: '0xowner',
    class: OrderClass.LIMIT,
    status: OrderStatus.PENDING,
    creationTime: new Date().toISOString(),
    sellAmountBeforeFee: '100',
    fullAppData: undefined,
    ...overrides,
  } as Order
}

describe('order updater utils', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('fetchAndClassifyOrders', () => {
    function mockApiOrders(...apiOrders: EnrichedOrder[]): void {
      getOrdersByUidsMock.mockImplementation(async (_chainId, uids) =>
        apiOrders.filter((order) => uids.includes(order.uid)),
      )
    }

    it('keeps the fetched API order intact while deriving TWAP from the stored child order metadata', async () => {
      const apiOrder = buildApiOrder({
        uid: '0xtwap-child',
        fullAppData: undefined,
      })
      const storedOrder = buildStoredOrder({
        id: '0xtwap-child',
        class: OrderClass.LIMIT,
        composableCowInfo: { parentId: '0xtwap-parent', isVirtualPart: false },
      })

      mockApiOrders(apiOrder)

      const result = await fetchAndClassifyOrders([storedOrder], CHAIN_ID)

      expect(getOrdersByUidsMock).toHaveBeenCalledWith(CHAIN_ID, ['0xtwap-child'], 'prod')
      expect(result).toEqual([
        {
          status: 'fulfilled',
          order: apiOrder,
          orderType: UiOrderType.TWAP,
        },
      ])
      expect(result[0].order).toBe(apiOrder)
    })

    it.each([
      {
        name: 'market swap',
        storedOrder: buildStoredOrder({ id: '0xswap', class: OrderClass.MARKET }),
        expectedOrderType: UiOrderType.SWAP,
      },
      {
        name: 'limit order',
        storedOrder: buildStoredOrder({ id: '0xlimit', class: OrderClass.LIMIT }),
        expectedOrderType: UiOrderType.LIMIT,
      },
    ])('derives $expectedOrderType from the stored $name', async ({ storedOrder, expectedOrderType }) => {
      const apiOrder = buildApiOrder({ uid: storedOrder.id })

      mockApiOrders(apiOrder)

      await expect(fetchAndClassifyOrders([storedOrder], CHAIN_ID)).resolves.toMatchObject([
        {
          status: 'fulfilled',
          order: apiOrder,
          orderType: expectedOrderType,
        },
      ])
      expect(getOrdersByUidsMock).toHaveBeenCalledWith(CHAIN_ID, [storedOrder.id])
    })

    it('fetches all orders in one call and leaves out the ones the API does not return', async () => {
      const found = buildStoredOrder({ id: '0xfound' })
      const missing = buildStoredOrder({ id: '0xmissing' })

      mockApiOrders(buildApiOrder({ uid: '0xfound' }))

      const result = await fetchAndClassifyOrders([found, missing], CHAIN_ID)

      expect(getOrdersByUidsMock).toHaveBeenCalledWith(CHAIN_ID, ['0xfound', '0xmissing'])
      expect(result.map(({ order }) => order.uid)).toEqual(['0xfound'])
    })

    it('returns nothing when the request fails', async () => {
      getOrdersByUidsMock.mockRejectedValue(new Error('429'))

      await expect(fetchAndClassifyOrders([buildStoredOrder()], CHAIN_ID)).resolves.toEqual([])
    })

    it('does not fetch creating orders', async () => {
      const storedOrder = buildStoredOrder({ status: OrderStatus.CREATING })

      mockApiOrders()

      await expect(fetchAndClassifyOrders([storedOrder], CHAIN_ID)).resolves.toEqual([])
      expect(getOrdersByUidsMock.mock.calls.flatMap(([, uids]) => uids)).toEqual([])
    })
  })

  describe('getFulfilledOrderUidsForSurplusQueue', () => {
    afterEach(() => {
      getIsBridgeOrderMock.mockReturnValue(false)
    })

    it('queues a swap order even when the API response omits class/fullAppData (Solana orders)', () => {
      // Solana order-book responses don't include `class`/`fullAppData`, unlike EVM's EnrichedOrder,
      // so the order type must come from the already-computed orderTypesByUid, not the API order itself.
      const solanaShapedOrder = buildApiOrder({ uid: '0xsolana-order', class: undefined, fullAppData: undefined })

      const result = getFulfilledOrderUidsForSurplusQueue([solanaShapedOrder], { '0xsolana-order': UiOrderType.SWAP })

      expect(result).toEqual(['0xsolana-order'])
    })

    it('does not queue non-swap order types', () => {
      const limitOrder = buildApiOrder({ uid: '0xlimit' })

      const result = getFulfilledOrderUidsForSurplusQueue([limitOrder], { '0xlimit': UiOrderType.LIMIT })

      expect(result).toEqual([])
    })

    it('does not queue bridge orders', () => {
      const bridgeOrder = buildApiOrder({ uid: '0xbridge' })
      getIsBridgeOrderMock.mockReturnValue(true)

      const result = getFulfilledOrderUidsForSurplusQueue([bridgeOrder], { '0xbridge': UiOrderType.SWAP })

      expect(result).toEqual([])
    })
  })

  describe('resolveValidToOnCreation', () => {
    it("falls back to the order-book's generic validTo when there is no ethFlow data (Solana orders)", () => {
      // Solana orders have no `ethflowData`, so the deadline the user actually set (baked into the
      // order-book's validTo when the order was created) must come from here, not the stale value
      // the locally-built order started with before it was indexed.
      const orderData = buildApiOrder({ validTo: 1788785059, ethflowData: undefined })

      expect(resolveValidToOnCreation(orderData, 1700000000)).toBe(1788785059)
    })

    it('prefers ethFlow userValidTo over the generic validTo when present', () => {
      const orderData = buildApiOrder({
        validTo: 1788785059,
        ethflowData: { userValidTo: 1788790000 } as EnrichedOrder['ethflowData'],
      })

      expect(resolveValidToOnCreation(orderData, 1700000000)).toBe(1788790000)
    })

    it('falls back to the stored validTo if the API response has neither', () => {
      const orderData = buildApiOrder({ validTo: undefined, ethflowData: undefined } as Partial<EnrichedOrder>)

      expect(resolveValidToOnCreation(orderData, 1700000000)).toBe(1700000000)
    })
  })

  describe('transition data helpers', () => {
    it('extracts raw API orders for state updates and keeps orderType in a separate analytics lookup', () => {
      const swapOrder = buildApiOrder({ uid: '0xswap' })
      const twapOrder = buildApiOrder({ uid: '0xtwap' })
      const transitionData: OrderTransitionData[] = [
        { status: 'fulfilled', order: swapOrder, orderType: UiOrderType.SWAP },
        { status: 'cancelled', order: twapOrder, orderType: UiOrderType.TWAP },
      ]

      expect(getOrdersFromTransitionData(transitionData)).toEqual([swapOrder, twapOrder])
      expect(getOrdersFromTransitionData(transitionData)[0]).toBe(swapOrder)
      expect(getOrdersFromTransitionData(transitionData)[1]).toBe(twapOrder)
      expect(getOrderTypesByUid(transitionData)).toEqual({
        '0xswap': UiOrderType.SWAP,
        '0xtwap': UiOrderType.TWAP,
      })
    })
  })

  describe('getUltimateOrderTradeAmounts', () => {
    const solToken = new Token(
      SupportedChainId.SOLANA,
      'So11111111111111111111111111111111111111112',
      9,
      'SOL',
      'Wrapped SOL',
    )
    const evmToken = new Token(CHAIN_ID, '0x0000000000000000000000000000000000000003', 18, 'COW', 'CoW')

    it('adds the fee an EVM order was quoted net of', () => {
      const orderFromStore = buildStoredOrder({
        inputToken: evmToken,
        outputToken: evmToken,
        sellAmount: '100',
        feeAmount: '5',
        buyAmount: '200',
        apiAdditionalInfo: undefined,
      })

      expect(getUltimateOrderTradeAmounts({ orderFromStore }).inputAmount.quotient.toString()).toBe('105')
    })

    // A Solana order's on-chain sell amount is already gross, so a quote fee left on a stored order
    // would be counted a second time in the order notification and the cancellation modal.
    it('ignores a fee stored on a Solana order', () => {
      const orderFromStore = buildStoredOrder({
        inputToken: solToken,
        outputToken: solToken,
        sellAmount: '100',
        feeAmount: '5',
        buyAmount: '200',
        apiAdditionalInfo: undefined,
      })

      expect(getUltimateOrderTradeAmounts({ orderFromStore }).inputAmount.quotient.toString()).toBe('100')
    })
  })

  describe('getIsAbandonedCreatingOrder', () => {
    function buildCreatingOrder(overrides: Partial<Order> = {}): Order {
      return {
        id: '0xcreating',
        status: OrderStatus.CREATING,
        creationTime: new Date(Date.now() - UNWATCHED_CREATING_ORDER_TIMEOUT - 1000).toISOString(),
        orderCreationHash: undefined,
        ...overrides,
      } as Order
    }

    const notFound = Object.assign(new Error('Not Found'), { response: { status: 404 } })

    it('gives up once the order book has had long enough to index an order it never saw', () => {
      expect(getIsAbandonedCreatingOrder(buildCreatingOrder(), notFound)).toBe(true)
    })

    it('keeps waiting while the order is younger than the timeout', () => {
      const order = buildCreatingOrder({ creationTime: new Date().toISOString() })

      expect(getIsAbandonedCreatingOrder(order, notFound)).toBe(false)
    })

    // FinalizeTxUpdater fails those when their transaction dies; giving up here would race it.
    it('keeps waiting for an order whose creation transaction is being watched', () => {
      const order = buildCreatingOrder({ orderCreationHash: '0xtx' })

      expect(getIsAbandonedCreatingOrder(order, notFound)).toBe(false)
    })

    it('keeps waiting when the lookup failed for a reason other than the order being missing', () => {
      const serverError = Object.assign(new Error('Bad Gateway'), { response: { status: 502 } })

      expect(getIsAbandonedCreatingOrder(buildCreatingOrder(), new Error('Network request failed'))).toBe(false)
      expect(getIsAbandonedCreatingOrder(buildCreatingOrder(), serverError)).toBe(false)
    })

    it('keeps waiting when the creation time cannot be read', () => {
      const order = buildCreatingOrder({ creationTime: 'not a date' })

      expect(getIsAbandonedCreatingOrder(order, notFound)).toBe(false)
    })
  })
})

describe('getIsNeverSignedHiddenOrder', () => {
  it.each([
    ['a hidden bundle that was never signed', { isHidden: true, isNonSafePresignBundle: true }, true],
    [
      'a hidden bundle that was signed',
      { isHidden: true, isNonSafePresignBundle: true, isPresignConfirmedByApi: true },
      false,
    ],
    ['a hidden Safe order', { isHidden: true, isNonSafePresignBundle: false }, false],
    ['a visible bundle', { isHidden: false, isNonSafePresignBundle: true }, false],
    ['an order that is not stored', undefined, false],
  ])('checks %s', (_name, order, expected) => {
    expect(getIsNeverSignedHiddenOrder(order as SerializedOrder | undefined)).toBe(expected)
  })
})
