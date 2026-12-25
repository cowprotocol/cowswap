import type { SafeTransactionInfo } from '@cowprotocol/core'
import { Nullish } from '@cowprotocol/types'

import { GenerecTradeApproveResult } from '../containers'

export function getIsTradeApproveResult(
  result: Nullish<GenerecTradeApproveResult | SafeTransactionInfo>,
): result is GenerecTradeApproveResult {
  if (!result) return false
  const tradeApprove = result as GenerecTradeApproveResult

  return !!tradeApprove.txResponse
}
