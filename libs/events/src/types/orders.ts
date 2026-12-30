import type { EnrichedOrder, OrderKind, SupportedChainId } from '@cowprotocol/cow-sdk'
import { CrossChainOrder } from '@cowprotocol/sdk-bridging'
import { BridgeOrderDataSerialized, TokenInfo, UiOrderType } from '@cowprotocol/types'

export type BaseOrderLifecyclePayload = BaseOrderPayload & {
  orderType: UiOrderType
}

export type BaseOrderPayload = {
  chainId: SupportedChainId
  order: Omit<EnrichedOrder, 'settlementContract'>
}

export type BaseOrdersPayload = {
  chainId: SupportedChainId
  orders: Omit<EnrichedOrder, 'settlementContract'>[]
}

export type OnBridgingSuccessPayload = Omit<CrossChainOrder, 'provider'>

export type OnCancelledOrderPayload = BaseOrderLifecyclePayload & {
  transactionHash?: string
  isEoaTwap?: boolean
  /** Conditional-order hash for analytics. `order.uid` stays the internal event id. */
  analyticsOrderId?: string
  /** Connected wallet for analytics. `order.owner` stays the onchain owner. */
  analyticsWalletAddress?: string
}

export type OnExpiredOrderPayload = BaseOrderLifecyclePayload

export type OnFulfilledOrderPayload = BaseOrderLifecyclePayload & {
  bridgeOrder?: BridgeOrderDataSerialized
}

export type OnPostedOrderPayload = {
  orderUid: string
  chainId: SupportedChainId
  owner: string
  kind: OrderKind
  orderType: UiOrderType
  quoteId?: string | number
  isCrossChain?: boolean
  destinationChainId?: number
  partiallyFillable?: boolean
  inputAmount: bigint
  outputAmount: bigint
  inputToken: TokenInfo
  outputToken: TokenInfo
  receiver?: string
  orderCreationHash?: string
  isEthFlow?: boolean
  isEoaTwap?: boolean
  isSafeWallet?: boolean
}

export type OnPresignedOrderPayload = BaseOrderPayload & {
  bridgeOrder?: BridgeOrderDataSerialized
}
