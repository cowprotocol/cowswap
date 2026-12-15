import { getProtocolFeeIncludedInAmounts } from './getProtocolFeeDisplayAmount'
import { ReceiveAmountInfoParams } from './types'

import { ReceiveAmountInfo } from '../types'

/**
 * A quote reports its protocol fee as a rate on `protocolFeeBps` and returns amounts that already
 * have the fee in them, which is where the SDK's `getProtocolFeeAmount` recovers it from.
 * `getSolanaQuoteAmountsAndCosts` takes no rate, so it can only report `costs.protocolFee` as zero
 * and the fee row has nothing to render. The amount is recovered here instead, for display only —
 * every stage stays exactly what the quote reported.
 */
export function addSolanaProtocolFee(
  info: ReceiveAmountInfo,
  { protocolFeeBps, solanaQuoteResponse }: Pick<ReceiveAmountInfoParams, 'protocolFeeBps' | 'solanaQuoteResponse'>,
): ReceiveAmountInfo {
  if (!solanaQuoteResponse || !protocolFeeBps || protocolFeeBps <= 0) return info

  // A positive fee is the SDK's own, once it learns the rate; leave it rather than recomputing it.
  if ((info.costs.protocolFee?.bps ?? 0) > 0) return info

  const amount = getProtocolFeeIncludedInAmounts(info, protocolFeeBps)

  if (!amount) return info

  return { ...info, costs: { ...info.costs, protocolFee: { amount, bps: protocolFeeBps } } }
}
