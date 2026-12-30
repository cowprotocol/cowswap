import { useSetAtom } from 'jotai'

import { useWalletInfo } from '@cowprotocol/wallet'

import { useConfirmTradeWithRwaCheck } from 'modules/trade'

import { dcaReviewAtom } from '../state/dcaDraft.atoms'
import { isDcaScheduleCurrent } from '../utils/dcaTiming.utils'

import type { DcaReview } from '../state/dcaDraft.atoms'

export function useDcaReviewAction(
  review: DcaReview | undefined,
  warningsAccepted: boolean,
): {
  connected: boolean
  canReview: boolean
  openReview(): void
} {
  const { account } = useWalletInfo()
  const setReview = useSetAtom(dcaReviewAtom)
  const { confirmTrade } = useConfirmTradeWithRwaCheck()
  const canReview = !!account && !!review && warningsAccepted

  function openReview(): void {
    if (!canReview || !isDcaScheduleCurrent(review.schedule)) return
    setReview({ plan: review, owner: account })
    confirmTrade()
  }
  return { connected: !!account, canReview, openReview }
}
