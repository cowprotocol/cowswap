import { useAtomValue } from 'jotai'
import { type ReactNode, useState } from 'react'

import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { InlineBanner } from '@cowprotocol/ui'
import { useWalletInfo } from '@cowprotocol/wallet'

import { Trans } from '@lingui/react/macro'

import { HighFeeWarning, useHighFeeWarning } from 'modules/tradeWidgetAddons'
import { FallbackHandlerWarning, TwapConfirmModal, useIsFallbackHandlerRequired } from 'modules/twap'

import { DcaConfirmDetails } from './DcaConfirmDetails.container'

import { useDcaSetup } from '../hooks/useDcaSetup'
import { dcaReviewAtom, type DcaReview } from '../state/dcaDraft.atoms'

export function DcaConfirmModal(): ReactNode {
  const snapshot = useAtomValue(dcaReviewAtom)
  const { account, chainId } = useWalletInfo()
  const { review: latest, validation } = useDcaSetup()
  const { feeWarningAccepted } = useHighFeeWarning()
  const handlerRequired = useIsFallbackHandlerRequired()
  const [handlerConsent, setHandlerConsent] = useState<typeof snapshot>(null)
  if (!snapshot) return null

  const { plan, owner } = snapshot
  const isCurrent =
    !!latest &&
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

function isSameOrder(order: DcaReview['order'], latest: DcaReview['order']): boolean {
  return (
    areAddressesEqual(order.receiver, latest.receiver) &&
    order.startTime === latest.startTime &&
    order.timeInterval === latest.timeInterval &&
    order.numOfParts === latest.numOfParts &&
    order.span === latest.span &&
    order.sellAmount.currency.equals(latest.sellAmount.currency) &&
    order.sellAmount.equalTo(latest.sellAmount) &&
    order.buyAmount.currency.equals(latest.buyAmount.currency) &&
    order.buyAmount.equalTo(latest.buyAmount)
  )
}
