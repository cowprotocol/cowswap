import { maxUint256 } from 'viem'

export interface GetEoaTwapPollerAmountToApproveParams {
  amountToApprove: bigint
  sellAmount: bigint
  isDaiLikePermit: boolean
}

/** Poller approve/permit amount: Dai-like → unlimited; `0n` (vault-relayer covered) → sell amount. */
export function getEoaTwapPollerAmountToApprove({
  amountToApprove,
  sellAmount,
  isDaiLikePermit,
}: GetEoaTwapPollerAmountToApproveParams): bigint {
  if (isDaiLikePermit) {
    return maxUint256
  }

  return amountToApprove > 0n ? amountToApprove : sellAmount
}

/** DCA must cover every installment even if an allowance or quote changes during review. */
export function getTwapApprovalAmount(selected?: bigint, planTotal?: bigint): bigint {
  if (planTotal !== undefined && (selected === undefined || selected < planTotal)) return planTotal
  return selected === undefined ? maxUint256 : BigInt(selected)
}
