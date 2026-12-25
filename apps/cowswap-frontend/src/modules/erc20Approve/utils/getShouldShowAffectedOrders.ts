import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { SOLANA_MAX_APPROVE_AMOUNT } from 'modules/trade'

import { isMaxAmountToApprove } from './isMaxAmountToApprove'

import { ApproveRequiredReason } from '../hooks'

import type { AffectedOrdersApprovalTarget } from '../types/affectedOrdersApprovalTarget.types'

interface ShouldShowAffectedOrdersParams {
  reason: ApproveRequiredReason
  amountToApprove: CurrencyAmount<Currency> | null
  approvalTarget: AffectedOrdersApprovalTarget | undefined
}

export function getShouldShowAffectedOrders({
  reason,
  amountToApprove,
  approvalTarget,
}: ShouldShowAffectedOrdersParams): boolean {
  if (isUnlimitedApproval(amountToApprove)) return false

  switch (reason) {
    case ApproveRequiredReason.Eip2612PermitRequired:
      return true
    case ApproveRequiredReason.BundleApproveRequired:
      return approvalTarget === 'poller' || isSolanaAmount(amountToApprove)
    case ApproveRequiredReason.Required:
      return approvalTarget === 'poller'
    default:
      return false
  }
}

function isSolanaAmount(amount: CurrencyAmount<Currency> | null): amount is CurrencyAmount<Currency> {
  return !!amount && isSolanaChain(amount.currency.chainId)
}

function isUnlimitedApproval(amount: CurrencyAmount<Currency> | null): boolean {
  if (isMaxAmountToApprove(amount)) return true

  return isSolanaAmount(amount) && BigInt(amount.quotient.toString()) >= SOLANA_MAX_APPROVE_AMOUNT
}
