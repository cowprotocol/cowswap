import { isSupportedPermitInfo } from '@cowprotocol/permit-utils'

import type { TradeFlowContext } from '../services/types'

interface ApprovalBundleOrderParams {
  tradeContext: Pick<TradeFlowContext, 'allowsOffchainSigning' | 'permitInfo'> | null
  isSolana: boolean
  /** The wallet can bundle and the sell token needs an approval. */
  isBundleAvailable: boolean
}

/** Solana has no Safe-wallet/bundling concept, and a permit makes the approval transaction unnecessary. */
export function getIsApprovalBundleOrder({
  tradeContext,
  isSolana,
  isBundleAvailable,
}: ApprovalBundleOrderParams): boolean {
  const canUsePermit = !!tradeContext?.allowsOffchainSigning && isSupportedPermitInfo(tradeContext.permitInfo)

  return !isSolana && isBundleAvailable && !canUsePermit
}
