import { getWrappedToken } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { Currency } from '@cowprotocol/currency'

/**
 * An SPL token account holds a single delegation and every approve replaces it, so all orders selling
 * the token depend on the same amount.
 */
export function getOrdersSharingSolanaDelegation<T extends { id: string; inputToken: { address: string } }>(
  orders: T[],
  currency: Currency,
  excludedOrderId?: string,
): T[] {
  const sellTokenAddress = getWrappedToken(currency).address

  return orders.filter(
    (order) => order.id !== excludedOrderId && areAddressesEqual(order.inputToken.address, sellTokenAddress),
  )
}
