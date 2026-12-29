import { useSetAtom } from 'jotai'

import { useWalletInfo } from '@cowprotocol/wallet'

import { useConfirmTradeWithRwaCheck } from 'modules/trade'

import { dcaReviewAtom } from '../state/dcaDraft.atoms'

import type { DcaSetup } from './useDcaSetup'

export function useDcaReviewAction(
  { review, validation }: Pick<DcaSetup, 'review' | 'validation'>,
  warningsAccepted: boolean,
): {
  connected: boolean
  canReview: boolean
  openReview(): void
} {
  const { account } = useWalletInfo()
  const setReview = useSetAtom(dcaReviewAtom)
  const { confirmTrade } = useConfirmTradeWithRwaCheck()
  const canReview = !!account && !!review && validation === null && warningsAccepted

  function openReview(): void {
    if (!canReview) return
    setReview({ plan: review, owner: account })
    confirmTrade()
  }
  return { connected: !!account, canReview, openReview }
}
