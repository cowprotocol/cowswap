import { useAtomValue } from 'jotai'
import { type ReactNode } from 'react'

import { ButtonPrimary, ButtonSize } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { useToggleWalletModal } from 'legacy/state/application/hooks'

import { AffiliateTraderRewardsRow, useIsRewardsRowEnabled } from 'modules/affiliate'
import { TradeApproveWithAffectedOrderList } from 'modules/erc20Approve'
import { TradeRows } from 'modules/trade'
import { TradeFormButtons, useTradeFormButtonContext } from 'modules/tradeFormValidation'
import { PrimaryActionButton, useTwapFormState } from 'modules/twap'

import { useLiveReview } from '../hooks/useDcaLiveReview'
import { useDcaReviewAction } from '../hooks/useDcaReviewAction'
import { isEoaTwapAtom } from '../state/dcaBatch.atoms'
import { dcaTimeIntervalMsAtom } from '../state/dcaDraft.atoms'
import { dcaSellAmountPartFiatAtom } from '../state/dcaOrder.atoms'

interface DcaActionButtonsProps {
  numOfParts: number
  warningsAccepted: boolean
  children: ReactNode
}

export function DcaActionButtons(props: DcaActionButtonsProps): ReactNode {
  const { numOfParts, warningsAccepted, children } = props
  const { review, validation: formValidation } = useLiveReview()
  const isRewardsRowEnabled = useIsRewardsRowEnabled()
  const isEoaTwap = useAtomValue(isEoaTwapAtom)
  const fiat = useAtomValue(dcaSellAmountPartFiatAtom)
  const intervalMs = useAtomValue(dcaTimeIntervalMsAtom)
  const validation = useTwapFormState({
    partTime: intervalMs / 1000,
    numberOfParts: numOfParts,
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
