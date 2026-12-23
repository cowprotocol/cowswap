import { ReactNode } from 'react'

import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { useWalletInfo } from '@cowprotocol/wallet'

import { configureStore } from '@reduxjs/toolkit'
import { renderHook } from '@testing-library/react'
import { OrderTabId } from 'entities/routes/routes.atom'
import { Provider } from 'react-redux'

import { addOrUpdateOrders, OrderStatus, SerializedOrder } from 'legacy/state/orders/actions'
import orders from 'legacy/state/orders/reducer'

import { useGetPlacedOrderTab } from './useGetPlacedOrderTab'

jest.mock('@cowprotocol/wallet', () => ({
  isSmartContractWalletAtom: jest.requireActual('jotai').atom(false),
  useWalletInfo: jest.fn(),
}))

const chainId = SupportedChainId.MAINNET
const orderId = '0xorder'

describe('useGetPlacedOrderTab', () => {
  const store = configureStore({ reducer: { orders } })
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>

  function storeOrder(status: OrderStatus): void {
    const order = { id: orderId, status, validTo: 1 } as SerializedOrder
    store.dispatch(addOrUpdateOrders({ chainId, orders: [order], isSafeWallet: false }))
  }

  beforeEach(() => {
    jest.mocked(useWalletInfo).mockReturnValue({ chainId } as ReturnType<typeof useWalletInfo>)
  })

  it.each([
    [true, OrderTabId.SIGNING],
    [false, OrderTabId.OPEN],
  ])('falls back to the placement flow when the order is not stored (bundle: %s)', (isApprovalBundle, tab) => {
    const { result } = renderHook(() => useGetPlacedOrderTab(isApprovalBundle), { wrapper })

    expect(result.current(orderId)).toBe(tab)
    expect(result.current(null)).toBe(tab)
  })

  it('follows a bundled order whose status changes after the placement callback was created', () => {
    const { result } = renderHook(() => useGetPlacedOrderTab(true), { wrapper })
    const getPlacedOrderTab = result.current

    storeOrder(OrderStatus.PRESIGNATURE_PENDING)
    expect(getPlacedOrderTab(orderId)).toBe(OrderTabId.SIGNING)

    storeOrder(OrderStatus.PENDING)
    expect(getPlacedOrderTab(orderId)).toBe(OrderTabId.OPEN)

    storeOrder(OrderStatus.FULFILLED)
    expect(getPlacedOrderTab(orderId)).toBe(OrderTabId.HISTORY)
  })
})
