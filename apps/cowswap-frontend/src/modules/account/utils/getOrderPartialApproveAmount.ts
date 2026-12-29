import { Currency, CurrencyAmount } from '@cowprotocol/currency'

/**
 * The amount typed by the user is shared by every order's approval panel, so it may belong to another
 * order. It applies only when it is for the same token and covers this order.
 */
export function getOrderPartialApproveAmount(
  orderAmount: CurrencyAmount<Currency>,
  amountSetByUser: CurrencyAmount<Currency> | undefined,
): CurrencyAmount<Currency> {
  if (!amountSetByUser?.currency.equals(orderAmount.currency)) return orderAmount

  return amountSetByUser.greaterThan(orderAmount) ? amountSetByUser : orderAmount
}
