import { MessageDescriptor } from '@lingui/core'

import { UiOrderType } from '@cowprotocol/types'

import { msg } from '@lingui/core/macro'

import { TradeType } from 'common/modules/tradeNavigation'

export const TradeTypeToUiOrderType: Record<TradeType, UiOrderType> = {
  [TradeType.SWAP]: UiOrderType.SWAP,
  [TradeType.LIMIT_ORDER]: UiOrderType.LIMIT,
  [TradeType.TWAP]: UiOrderType.TWAP,
  [TradeType.DCA]: UiOrderType.TWAP,
  [TradeType.YIELD]: UiOrderType.YIELD,
}

export const ADVANCED_ORDER_VARIANT_KEYS = ['twap', 'dca'] as const
export type AdvancedOrderVariant = (typeof ADVANCED_ORDER_VARIANT_KEYS)[number]

export interface OrdersTableSettings {
  [key: string]: { title: MessageDescriptor; tooltip: MessageDescriptor }
}

export function getOrdersTableSettings(): OrdersTableSettings {
  return {
    LEFT_ALIGNED: {
      title: msg`Desktop: Left-Aligned Orders Table`,
      tooltip: msg`When enabled, the orders table will be displayed on the left side on desktop screens. On mobile, the orders table will always be stacked below.`,
    },
  } as const
}
