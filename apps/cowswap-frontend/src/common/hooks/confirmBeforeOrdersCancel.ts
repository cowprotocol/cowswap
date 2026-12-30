import { normalizeError } from '@cowprotocol/common-utils'
import { WidgetHookEvents } from '@cowprotocol/widget-lib'

// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { buildOrdersWidgetHookPayload, callWidgetHook } from 'modules/injectedWidget'

import { CancellableOrder } from 'common/utils/isOrderCancellable'

export async function confirmBeforeOrdersCancel(orders: CancellableOrder[]): Promise<boolean> {
  try {
    return await callWidgetHook(WidgetHookEvents.ON_BEFORE_ORDERS_CANCEL, buildOrdersWidgetHookPayload(orders))
  } catch (err: unknown) {
    normalizeError(err)
    return false
  }
}
