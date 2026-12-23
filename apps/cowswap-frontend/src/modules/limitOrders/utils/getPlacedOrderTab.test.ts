import { OrderTabId } from 'entities/routes/routes.atom'

import { getPlacedOrderTab } from './getPlacedOrderTab.utils'

describe('getPlacedOrderTab', () => {
  it.each([
    [true, OrderTabId.SIGNING],
    [false, OrderTabId.OPEN],
  ])('falls back to the placement flow when the order is not stored (signing: %s)', (isSigningOrder, tab) => {
    expect(getPlacedOrderTab(undefined, isSigningOrder)).toBe(tab)
  })

  it.each([
    ['presignaturePending', OrderTabId.SIGNING],
    ['pending', OrderTabId.OPEN],
    ['creating', OrderTabId.OPEN],
    ['scheduled', OrderTabId.OPEN],
    ['fulfilled', OrderTabId.HISTORY],
    ['expired', OrderTabId.HISTORY],
    ['cancelled', OrderTabId.HISTORY],
    ['failed', OrderTabId.HISTORY],
  ] as const)('uses the stored status %s over the placement flow', (status, tab) => {
    expect(getPlacedOrderTab(status, true)).toBe(tab)
    expect(getPlacedOrderTab(status, false)).toBe(tab)
  })
})
