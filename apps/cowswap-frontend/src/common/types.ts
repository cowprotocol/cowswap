import type { Currency, CurrencyAmount } from '@cowprotocol/currency'

import type { Order } from 'legacy/state/orders/actions'

import type { ParsedOrder } from 'utils/orderUtils/parseOrder'

/**
 * https://github.com/rndlabs/composable-cow/blob/main/src/ComposableCoW.sol
 * Information about ComposableCoW conditional orders
 *
 * id - this parameter is specified when it's a conditional (parent) order
 * parentId - this parameter is specified when it's a discrete (child) order
 * twapOrderHash - on-chain hash used to remove an indexed EOA TWAP order
 */
export type ComposableCowInfo = {
  id?: string
  parentId?: string
  twapOrderHash?: string
  isVirtualPart?: boolean
  isTheLastPart?: boolean
}

export type GenericOrder = Order | ParsedOrder

export type SafeTransactionParams = {
  submissionDate: string
  executionDate: string | null
  isExecuted: boolean
  nonce: string
  /** Missing for pending transactions, use the Safe threshold instead */
  confirmationsRequired?: number
  confirmations: number
  safeTxHash: string
}

export interface TradeAmounts {
  readonly inputAmount: CurrencyAmount<Currency>
  readonly outputAmount: CurrencyAmount<Currency>
}
