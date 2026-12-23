import { OrderTabId } from 'entities/routes/routes.atom'

import { OrderStatus } from 'legacy/state/orders/actions'

import { getPlacedOrderTab } from './getPlacedOrderTab.utils'

describe('getPlacedOrderTab', () => {
  it.each([
    [true, OrderTabId.SIGNING],
    [false, OrderTabId.OPEN],
  ])('falls back to the placement flow when the order is not stored (signing: %s)', (isSigningOrder, tab) => {
    expect(getPlacedOrderTab(undefined, isSigningOrder)).toBe(tab)
  })

  it.each([
    [OrderStatus.PRESIGNATURE_PENDING, OrderTabId.SIGNING],
    [OrderStatus.PENDING, OrderTabId.OPEN],
    [OrderStatus.CREATING, OrderTabId.OPEN],
    [OrderStatus.FULFILLED, OrderTabId.HISTORY],
    [OrderStatus.EXPIRED, OrderTabId.HISTORY],
  ])('uses the stored status %s over the placement flow', (status, tab) => {
    expect(getPlacedOrderTab(status, true)).toBe(tab)
    expect(getPlacedOrderTab(status, false)).toBe(tab)
  })
})
