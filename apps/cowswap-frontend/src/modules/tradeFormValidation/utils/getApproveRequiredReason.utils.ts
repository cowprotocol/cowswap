import { ApproveRequiredReason } from 'modules/erc20Approve'

import { TradeType } from 'common/modules/tradeNavigation'

interface ApproveRequiredReasonParams {
  reason: ApproveRequiredReason
  tradeType: TradeType | null | undefined
  isWaitAndSaveEnabled: boolean
  isAnySafe: boolean
  isNativeSell: boolean
}

/**
 * Approval bundles post orders with SigningScheme.PRESIGN, which Wait & Save does not support,
 * so it needs a separate approval. Limit orders ignore the toggle, which stays on after leaving Swap.
 */
export function getApproveRequiredReason({
  reason,
  tradeType,
  isWaitAndSaveEnabled,
  isAnySafe,
  isNativeSell,
}: ApproveRequiredReasonParams): ApproveRequiredReason {
  const isWaitAndSaveApplied = isWaitAndSaveEnabled && tradeType !== TradeType.LIMIT_ORDER
  const needsSeparateApproval = isWaitAndSaveApplied && !isAnySafe && !isNativeSell

  return needsSeparateApproval && reason === ApproveRequiredReason.BundleApproveRequired
    ? ApproveRequiredReason.Required
    : reason
}
