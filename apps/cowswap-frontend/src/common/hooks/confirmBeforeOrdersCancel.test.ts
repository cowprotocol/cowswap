import { WidgetHookEvents } from '@cowprotocol/widget-lib'

import { CancellableOrder } from 'common/utils/isOrderCancellable'

import { confirmBeforeOrdersCancel } from './confirmBeforeOrdersCancel'

jest.mock('modules/injectedWidget', () => ({
  buildOrdersWidgetHookPayload: jest.fn((orders: unknown) => orders),
  callWidgetHook: jest.fn(),
}))

const { callWidgetHook: callWidgetHookMock } = jest.requireMock<{
  callWidgetHook: jest.MockedFunction<(event: WidgetHookEvents, payload: unknown) => Promise<boolean>>
}>('modules/injectedWidget')

const orders = [{ id: 'order-1' } as CancellableOrder]

describe('confirmBeforeOrdersCancel', () => {
  beforeEach(() => {
    callWidgetHookMock.mockReset()
  })

  it('returns the batch widget hook result', async () => {
    callWidgetHookMock.mockResolvedValue(true)

    await expect(confirmBeforeOrdersCancel(orders)).resolves.toBe(true)

    expect(callWidgetHookMock).toHaveBeenCalledWith(WidgetHookEvents.ON_BEFORE_ORDERS_CANCEL, orders)
  })

  it('denies the cancellation when the widget hook throws', async () => {
    callWidgetHookMock.mockRejectedValue(new Error('parent origin missing'))

    await expect(confirmBeforeOrdersCancel(orders)).resolves.toBe(false)
  })
})
