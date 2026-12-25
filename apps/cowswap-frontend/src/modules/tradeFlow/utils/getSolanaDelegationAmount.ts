import type { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { SOLANA_MAX_APPROVE_AMOUNT } from 'modules/trade'

/**
 * How much to delegate in the bundled trade transaction, from the partial/full approval switcher.
 *
 * `useGetAmountToSignApprove` returns EVM's `maxUint256` sentinel for an unlimited approval, which does
 * not fit SPL's u64 amount, and neither may a custom amount typed by the user. The instruction encoder
 * silently truncates what does not fit, so cap at the SPL maximum.
 */
export function getSolanaDelegationAmount(
  amountToApprove: CurrencyAmount<Currency> | null,
  sellAmount: bigint,
): bigint {
  if (!amountToApprove) return sellAmount

  const amount = BigInt(amountToApprove.quotient.toString())

  return amount > SOLANA_MAX_APPROVE_AMOUNT ? SOLANA_MAX_APPROVE_AMOUNT : amount
}
