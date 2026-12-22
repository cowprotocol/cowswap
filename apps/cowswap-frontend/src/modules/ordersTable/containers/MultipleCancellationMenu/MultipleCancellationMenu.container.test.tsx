import { createStore, Provider } from 'jotai'

import { OrderKind, SigningScheme, SupportedChainId } from '@cowprotocol/cow-sdk'
import { Token } from '@cowprotocol/currency'
import { useWalletDetails, useWalletInfo } from '@cowprotocol/wallet'

import { act, fireEvent, render, screen } from '@testing-library/react'
import { ordersToCancelAtom } from 'entities/ordersToCancel/ordersToCancel.atom'

import { Order, OrderStatus } from 'legacy/state/orders/actions'

import { useCancelOrder } from 'common/hooks/useCancelOrder'
import { useMultipleOrdersCancellation } from 'common/hooks/useMultipleOrdersCancellation'
import { CancellableOrder } from 'common/utils/isOrderCancellable'
import { ParsedOrder, parseOrder } from 'utils/orderUtils/parseOrder'

import { MultipleCancellationMenu } from './MultipleCancellationMenu.container'

import { LinguiWrapper } from '../../../../../LinguiJestProvider'
import { ordersTableStateAtom } from '../../state/ordersTable.atoms'
import { EMPTY_ORDERS_TABLE_STATE } from '../../state/ordersTable.constants'
import { OrderTableItem, OrdersTableState } from '../../state/ordersTable.types'

jest.mock('@cowprotocol/wallet', () => ({
  useWalletInfo: jest.fn(),
  useWalletDetails: jest.fn(),
}))

jest.mock('entities/ordersToCancel/ordersToCancel.atom', () => {
  const { atom } = jest.requireActual<typeof import('jotai')>('jotai')

  const ordersToCancelAtom = atom<unknown[]>([])
  const updateOrdersToCancelAtom = atom(null, (_get, set, next: unknown[]) => {
    set(ordersToCancelAtom, next)
  })

  return { ordersToCancelAtom, updateOrdersToCancelAtom }
})

jest.mock('common/hooks/useCancelOrder', () => ({
  useCancelOrder: jest.fn(),
}))

jest.mock('common/hooks/useMultipleOrdersCancellation', () => ({
  useMultipleOrdersCancellation: jest.fn(),
}))

jest.mock('../../state/ordersTable.atoms', () => {
  const { atom } = jest.requireActual<typeof import('jotai')>('jotai')
  const { EMPTY_ORDERS_TABLE_STATE } = jest.requireActual<typeof import('../../state/ordersTable.constants')>(
    '../../state/ordersTable.constants',
  )

  return {
    ordersTableStateAtom: atom(EMPTY_ORDERS_TABLE_STATE),
  }
})

const useWalletInfoMock = jest.mocked(useWalletInfo)
const useWalletDetailsMock = jest.mocked(useWalletDetails)
const useCancelOrderMock = jest.mocked(useCancelOrder)
const useMultipleOrdersCancellationMock = jest.mocked(useMultipleOrdersCancellation)

const usdc = new Token(SupportedChainId.MAINNET, '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', 6, 'USDC', 'USD Coin')
const dai = new Token(SupportedChainId.MAINNET, '0x6b175474e89094c44da98b954eedeac495271d0f', 18, 'DAI', 'Dai')

function buildOrder(id: string): Order {
  return {
    id,
    owner: usdc.address,
    status: OrderStatus.PENDING,
    class: undefined,
    kind: OrderKind.SELL,
    inputToken: usdc,
    outputToken: dai,
    sellAmount: '1000000',
    sellAmountBeforeFee: '1000000',
    buyAmount: '1000000000000000000',
    feeAmount: '0',
    appData: '0x' + 'ab'.repeat(32),
    creationTime: new Date('2026-10-08T09:46:13Z').toISOString(),
    validTo: 1791539173,
    partiallyFillable: false,
    signingScheme: SigningScheme.EIP712,
    apiAdditionalInfo: { executedSellAmount: '0', executedBuyAmount: '0' },
  } as Order
}

function renderMenu(
  pendingOrders: ParsedOrder[],
  state: { reduxOrders?: Order[]; orders?: OrderTableItem[] } = {},
): ReturnType<typeof createStore> {
  const store = createStore()

  store.set(ordersTableStateAtom, {
    ...EMPTY_ORDERS_TABLE_STATE,
    reduxOrders: state.reduxOrders ?? [],
    orders: state.orders ?? pendingOrders,
  } as OrdersTableState)

  render(
    <Provider store={store}>
      <LinguiWrapper>
        <MultipleCancellationMenu pendingOrders={pendingOrders} />
      </LinguiWrapper>
    </Provider>,
  )

  return store
}

function selectOrders(store: ReturnType<typeof createStore>, orders: CancellableOrder[]): void {
  act(() => {
    store.set(ordersToCancelAtom, orders)
  })
}

function toCancellable(order: ParsedOrder): CancellableOrder {
  return {
    id: order.id,
    inputToken: order.inputToken,
    signingScheme: order.signingScheme,
    status: order.status,
    isCancelling: order.isCancelling,
  }
}

describe('MultipleCancellationMenu', () => {
  const showCancellationModal = jest.fn()
  const cancelOrder = jest.fn(() => showCancellationModal)
  const multipleCancellation = jest.fn()

  beforeEach(() => {
    showCancellationModal.mockClear()
    cancelOrder.mockClear()
    multipleCancellation.mockClear()
    useWalletInfoMock.mockReturnValue({ chainId: SupportedChainId.MAINNET } as ReturnType<typeof useWalletInfo>)
    useWalletDetailsMock.mockReturnValue({ allowsOffchainSigning: true } as ReturnType<typeof useWalletDetails>)
    useCancelOrderMock.mockReturnValue(cancelOrder)
    useMultipleOrdersCancellationMock.mockReturnValue(multipleCancellation)
  })

  it('opens the single cancellation modal for Cancel all when one order is pending', () => {
    const rawOrder = buildOrder('order-1')
    const pendingOrder = parseOrder(rawOrder)

    renderMenu([pendingOrder], { reduxOrders: [rawOrder] })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel all' }))

    expect(cancelOrder).toHaveBeenCalledTimes(1)
    expect(cancelOrder).toHaveBeenCalledWith(rawOrder)
    expect(showCancellationModal).toHaveBeenCalledTimes(1)
    expect(multipleCancellation).not.toHaveBeenCalled()
  })

  it('prefers cancellationOrder over the redux order for a one-order Cancel all', () => {
    const reduxOrder = buildOrder('order-1')
    const cancellationOrder = { ...buildOrder('order-1'), owner: dai.address }
    const pendingOrder = { ...parseOrder(reduxOrder), cancellationOrder }

    renderMenu([pendingOrder], { reduxOrders: [reduxOrder] })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel all' }))

    expect(cancelOrder).toHaveBeenCalledWith(cancellationOrder)
    expect(multipleCancellation).not.toHaveBeenCalled()
  })

  it('keeps Cancel all on the bulk path for a virtual EOA TWAP part', () => {
    const rawOrder = buildOrder('part-1')
    const pendingOrder = {
      ...parseOrder(rawOrder),
      isEoaTwapOrder: true,
      composableCowInfo: { isVirtualPart: true },
    }

    renderMenu([pendingOrder], { reduxOrders: [rawOrder] })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel all' }))

    expect(cancelOrder).not.toHaveBeenCalled()
    expect(multipleCancellation).toHaveBeenCalledWith([pendingOrder])
  })

  it('keeps Cancel all on the bulk path when two or more orders are pending', () => {
    const pendingOrders = [parseOrder(buildOrder('order-1')), parseOrder(buildOrder('order-2'))]

    renderMenu(pendingOrders)
    fireEvent.click(screen.getByRole('button', { name: 'Cancel all' }))

    expect(cancelOrder).not.toHaveBeenCalled()
    expect(multipleCancellation).toHaveBeenCalledTimes(1)
    expect(multipleCancellation).toHaveBeenCalledWith(pendingOrders)
  })

  it('opens the single cancellation modal when one order is selected', () => {
    const rawOrder = buildOrder('order-1')
    const pendingOrder = parseOrder(rawOrder)
    const store = renderMenu([pendingOrder, parseOrder(buildOrder('order-2'))], { reduxOrders: [rawOrder] })

    selectOrders(store, [toCancellable(pendingOrder)])
    fireEvent.click(screen.getByRole('button', { name: /Cancel .* selected/ }))

    expect(cancelOrder).toHaveBeenCalledWith(rawOrder)
    expect(showCancellationModal).toHaveBeenCalledTimes(1)
    expect(multipleCancellation).not.toHaveBeenCalled()
  })

  it('resolves a selected TWAP part through its cancellation order', () => {
    const parent = parseOrder(buildOrder('parent-1'))
    const cancellationOrder = buildOrder('child-1')
    const child = { ...parseOrder(cancellationOrder), cancellationOrder }
    const store = renderMenu([parent], { orders: [{ parent, children: [child] }], reduxOrders: [] })

    selectOrders(store, [toCancellable(child)])
    fireEvent.click(screen.getByRole('button', { name: /Cancel .* selected/ }))

    expect(cancelOrder).toHaveBeenCalledWith(cancellationOrder)
    expect(multipleCancellation).not.toHaveBeenCalled()
  })

  it('keeps a multi-order selection on the bulk path', () => {
    const pendingOrders = [parseOrder(buildOrder('order-1')), parseOrder(buildOrder('order-2'))]
    const store = renderMenu(pendingOrders)
    const selected = pendingOrders.map(toCancellable)

    selectOrders(store, selected)
    fireEvent.click(screen.getByRole('button', { name: /Cancel .* selected/ }))

    expect(cancelOrder).not.toHaveBeenCalled()
    expect(multipleCancellation).toHaveBeenCalledWith(selected)
  })

  it('falls back to the bulk path when a single selected order cannot be resolved', () => {
    const pendingOrder = parseOrder(buildOrder('order-1'))
    const selected = {
      ...toCancellable(pendingOrder),
      id: 'missing-order',
    }
    const store = renderMenu([pendingOrder], { reduxOrders: [], orders: [pendingOrder] })

    selectOrders(store, [selected])
    fireEvent.click(screen.getByRole('button', { name: /Cancel .* selected/ }))

    expect(cancelOrder).not.toHaveBeenCalled()
    expect(multipleCancellation).toHaveBeenCalledWith([selected])
  })

  it('opens the single cancellation modal for a one-order Solana Cancel all', () => {
    useWalletInfoMock.mockReturnValue({ chainId: SupportedChainId.SOLANA } as ReturnType<typeof useWalletInfo>)
    useWalletDetailsMock.mockReturnValue({ allowsOffchainSigning: false } as ReturnType<typeof useWalletDetails>)

    const rawOrder = buildOrder('solana-order')
    const pendingOrder = parseOrder(rawOrder)

    renderMenu([pendingOrder], { reduxOrders: [rawOrder] })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel all' }))

    expect(cancelOrder).toHaveBeenCalledWith(rawOrder)
    expect(multipleCancellation).not.toHaveBeenCalled()
  })
})
