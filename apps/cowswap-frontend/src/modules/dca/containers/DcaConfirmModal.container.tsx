import { useAtomValue } from 'jotai'
import { type ReactNode, useState } from 'react'

import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { InlineBanner } from '@cowprotocol/ui'
import { useWalletInfo } from '@cowprotocol/wallet'

import { Trans } from '@lingui/react/macro'

import { HighFeeWarning, useHighFeeWarning } from 'modules/tradeWidgetAddons'
import { FallbackHandlerWarning, TwapConfirmModal, useIsFallbackHandlerRequired } from 'modules/twap'

import { DcaConfirmDetails } from './DcaConfirmDetails.container'

import { useLiveReview } from '../hooks/useDcaLiveReview'
import { dcaReviewAtom } from '../state/dcaDraft.atoms'
import { isSameOrder } from '../utils/dcaReview.utils'
import { isDcaScheduleCurrent } from '../utils/dcaTiming.utils'

export function DcaConfirmModal(): ReactNode {
  const snapshot = useAtomValue(dcaReviewAtom)
  const { account, chainId } = useWalletInfo()
  const { review: latest, validation } = useLiveReview()
  const { feeWarningAccepted } = useHighFeeWarning()
  const handlerRequired = useIsFallbackHandlerRequired()
  const [handlerConsent, setHandlerConsent] = useState<typeof snapshot>(null)
  if (!snapshot) return null

  const { plan, owner } = snapshot
  const isCurrent =
    !!latest &&
    isDcaScheduleCurrent(plan.schedule) &&
    !!account &&
    areAddressesEqual(account, owner) &&
    chainId === plan.order.sellAmount.currency.chainId &&
    isSameOrder(plan.order, latest.order)
  const handlerAccepted = handlerConsent === snapshot

  return (
    <TwapConfirmModal
      dca={{ ...plan, renderDetails: (details) => <DcaConfirmDetails review={plan} {...details} /> }}
      blockConfirm={!isCurrent || validation !== null || !feeWarningAccepted || (handlerRequired && !handlerAccepted)}
      warnings={
        <>
          {!isCurrent && (
            <InlineBanner>
              <Trans>This review is out of date. Return to the form.</Trans>
            </InlineBanner>
          )}
          <HighFeeWarning />
          {handlerRequired && (
            <FallbackHandlerWarning
              isFallbackHandlerSetupAccepted={handlerAccepted}
              toggleFallbackHandlerSetupFlag={(accepted) => setHandlerConsent(accepted ? snapshot : null)}
            />
          )}
        </>
      }
    />
  )
}
