import { useSetAtom } from 'jotai'

import { useWalletInfo } from '@cowprotocol/wallet'

import { useConfirmTradeWithRwaCheck } from 'modules/trade'

import { dcaReviewSnapshotAtom, type DcaReview } from '../state/dcaReview.atoms'
import { isDcaScheduleCurrent } from '../utils/dcaTiming.utils'

export function useDcaReviewAction(
  review: DcaReview | undefined,
  warningsAccepted: boolean,
): {
  connected: boolean
  canReview: boolean
  openReview(): void
} {
  const { account } = useWalletInfo()
  const setSnapshot = useSetAtom(dcaReviewSnapshotAtom)
  const { confirmTrade } = useConfirmTradeWithRwaCheck()
  const canReview = !!account && !!review && warningsAccepted

  function openReview(): void {
    if (!canReview || !isDcaScheduleCurrent(review.schedule)) return
    setSnapshot({ review, owner: account })
    confirmTrade()
  }
  return { connected: !!account, canReview, openReview }
}
