import { isSolanaChain } from '@cowprotocol/cow-sdk'
import type { Token } from '@cowprotocol/currency'

import type { Order } from 'legacy/state/orders/actions'

interface OrderFeeFields {
  // `Order` declares it required, but an order persisted before sdk-order-book started filling the
  // field in still has none: `addOrUpdateOrders` merges order book data on without overwriting it.
  feeAmount: Order['feeAmount'] | undefined
  inputToken: Pick<Token, 'chainId'>
}

/**
 * A Solana order has no fee: the order book omits `feeAmount` and the on-chain order sells the gross
 * amount. An order stored while the quote's `feeAmount` was copied onto it keeps that value for good,
 * so the stored fee is ignored rather than trusted.
 */
export function getOrderFeeAmount(order: OrderFeeFields): string {
  if (isSolanaChain(order.inputToken.chainId)) return '0'

  return order.feeAmount ?? '0'
}
