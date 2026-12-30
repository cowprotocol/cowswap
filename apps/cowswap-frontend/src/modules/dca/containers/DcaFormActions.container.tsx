import { useAtomValue } from 'jotai'
import { type ReactNode } from 'react'

import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { ButtonPrimary, ButtonSize } from '@cowprotocol/ui'
import { isSafeWalletAtom, isSafeViaWcAtom } from '@cowprotocol/wallet'

import { Trans, useLingui } from '@lingui/react/macro'

import { useToggleWalletModal } from 'legacy/state/application/hooks'

import { AffiliateTraderRewardsRow, useIsRewardsRowEnabled } from 'modules/affiliate'
import { TradeApproveWithAffectedOrderList } from 'modules/erc20Approve'
import { TradeRows } from 'modules/trade'
import { TradeFormButtons, useTradeFormButtonContext } from 'modules/tradeFormValidation'
import { PrimaryActionButton, useTwapFormState } from 'modules/twap'

import { useLiveReview } from '../hooks/useDcaLiveReview'
import { useDcaReviewAction } from '../hooks/useDcaReviewAction'
import { dcaIntervalAtom } from '../state/dcaDraft.atoms'
import { dcaFiatAtom } from '../state/dcaOrder.atoms'

export function DcaFormActions({
  tradeCount,
  warningsAccepted,
  children,
}: {
  tradeCount: number
  warningsAccepted: boolean
  children: ReactNode
}): ReactNode {
  const { review, validation: formValidation } = useLiveReview()
  const isRewardsRowEnabled = useIsRewardsRowEnabled()
  const isSafe = useAtomValue(isSafeWalletAtom)
  const isSafeViaWc = useAtomValue(isSafeViaWcAtom)
  const { isTwapEoaEnabled } = useFeatureFlags()
  const isEoaTwap = !!isTwapEoaEnabled && !isSafe && !isSafeViaWc
  const fiat = useAtomValue(dcaFiatAtom)
  const interval = useAtomValue(dcaIntervalAtom)
  const validation = useTwapFormState({
    partTime: interval / 1000,
    numberOfParts: tradeCount,
    sellAmountPartFiat: fiat,
  })
  const connect = useToggleWalletModal()
  const { t } = useLingui()
  const { connected, canReview, openReview } = useDcaReviewAction(review, formValidation === null && warningsAccepted)
  const context = useTradeFormButtonContext(t`DCA plan`, openReview, true)

  return (
    <>
      {review && (
        <TradeRows>
          <TradeApproveWithAffectedOrderList approvalTarget={isEoaTwap ? 'poller' : undefined} />
        </TradeRows>
      )}
      {isRewardsRowEnabled && (
        <TradeRows>
          <AffiliateTraderRewardsRow />
        </TradeRows>
      )}
      {children}
      {!connected ? (
        <ButtonPrimary buttonSize={ButtonSize.BIG} onClick={connect}>
          <Trans>Connect wallet</Trans>
        </ButtonPrimary>
      ) : validation ? (
        <PrimaryActionButton state={validation} context={{ confirmTrade: openReview }} />
      ) : formValidation !== null && context ? (
        <TradeFormButtons confirmText={t`Review DCA plan`} validation={formValidation} context={context} />
      ) : (
        <ButtonPrimary buttonSize={ButtonSize.BIG} disabled={!canReview} onClick={openReview}>
          <Trans>Review DCA plan</Trans>
        </ButtonPrimary>
      )}
    </>
  )
}
