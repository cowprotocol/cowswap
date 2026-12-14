import { ReactNode } from 'react'

import svgOrderCancelledSrc from '@cowprotocol/assets/cow-swap/order-cancelled.svg'
import svgOrderCheckSrc from '@cowprotocol/assets/cow-swap/order-check.svg'
import svgOrderExpiredSrc from '@cowprotocol/assets/cow-swap/order-expired.svg'
import svgOrderOpenSrc from '@cowprotocol/assets/cow-swap/order-open.svg'
import svgOrderPresignaturePendingSrc from '@cowprotocol/assets/cow-swap/order-presignature-pending.svg'
import { ExplorerDataType, getExplorerLink } from '@cowprotocol/common-utils'
import { getSafeWebUrl } from '@cowprotocol/core'
import { Command } from '@cowprotocol/types'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import { Info } from 'react-feather'
import SVG from 'react-inlinesvg'

import { getActivityState, ActivityState } from 'legacy/hooks/useActivityDerivedState'

import { CancelButton } from 'common/pure/CancelButton'
import { ActivityDerivedState } from 'common/types/activity'
import { isOrderCancellable } from 'common/utils/isOrderCancellable'

import { CancelTxLink, ProgressLink, StatusLabel, StatusLabelBelow, StatusLabelWrapper } from './styled'
import { determinePillColour } from './utils'

export type StatusDetailsProps = {
  chainId: number
  activityDerivedState: ActivityDerivedState
  showCancellationModal: Command | null
  showProgressBar: Command | null
}

export function StatusDetails(props: StatusDetailsProps): ReactNode | null {
  const { chainId, activityDerivedState, showCancellationModal, showProgressBar } = props

  const { isCancelling, isConfirmed, isCancelled, isReplaced, isLoading, order } = activityDerivedState

  const cancellationHash = activityDerivedState.order?.cancellationHash
  const isCancellable = order ? isOrderCancellable(order) : true

  const safeAddress = _getSafeAddress(activityDerivedState)

  const cancellationTxLink = _getCancellationTxLink(
    chainId,
    cancellationHash,
    isCancelling,
    isConfirmed,
    isCancelled,
    safeAddress,
  )

  const showCancelButton = showCancellationModal && isCancellable && !isCancelled
  const showCancelTxLink = !!cancellationTxLink
  const shouldShowStatusLabelBelow = showCancelButton || (showProgressBar && !isLoading) || showCancelTxLink

  const handleProgressClick = (e: React.MouseEvent): void => {
    e.preventDefault()
    showProgressBar?.()
  }

  return (
    <StatusLabelWrapper>
      <StatusLabel color={determinePillColour(activityDerivedState)} {..._getStatusLabelProps(activityDerivedState)}>
        {_getStatusIcon(activityDerivedState)}
        {isReplaced ? t`Replaced` : _getStateLabel(activityDerivedState)}
      </StatusLabel>

      {shouldShowStatusLabelBelow && (
        <StatusLabelBelow>
          {showCancelButton && <CancelButton onClick={showCancellationModal} />}
          {showProgressBar && !isLoading && (
            <ProgressLink role="button" onClick={handleProgressClick}>
              <Trans>Show progress</Trans>
            </ProgressLink>
          )}
          {showCancelTxLink && (
            <CancelTxLink href={cancellationTxLink} target="_blank" title={t`Cancellation transaction`}>
              <Trans>View cancellation</Trans> ↗
            </CancelTxLink>
          )}
        </StatusLabelBelow>
      )}
    </StatusLabelWrapper>
  )
}

function _getCancellationTxLink(
  chainId: number,
  cancellationHash: string | undefined,
  isCancelling: boolean,
  isConfirmed: boolean,
  isCancelled: boolean,
  safeAddress: string | undefined,
): string | null {
  const hasCancellationHash = !!cancellationHash && !isCancelling && !isConfirmed && isCancelled

  if (!hasCancellationHash) {
    return null
  }

  return safeAddress
    ? getSafeWebUrl(chainId, safeAddress, cancellationHash)
    : getExplorerLink(chainId, cancellationHash, ExplorerDataType.TRANSACTION)
}

function _getSafeAddress(activityDerivedState: ActivityDerivedState): string | undefined {
  const { enhancedTransaction, order } = activityDerivedState

  return (
    enhancedTransaction?.safeTransaction?.safe ||
    order?.presignGnosisSafeTx?.safe ||
    activityDerivedState.gnosisSafeInfo?.address
  )
}

function _getStateLabel(activityDerivedState: ActivityDerivedState): string {
  const activityStatusText: Record<ActivityState, string> = {
    [ActivityState.LOADING]: t`Loading...`,
    [ActivityState.PENDING]: t`Pending...`,
    [ActivityState.OPEN]: t({ message: 'Open', context: 'Order status' }),
    [ActivityState.SIGNING]: t`Signing...`,
    [ActivityState.FILLED]: t`Filled`,
    [ActivityState.EXECUTED]: t`Executed`,
    [ActivityState.EXPIRED]: t`Expired`,
    [ActivityState.FAILED]: t`Failed`,
    [ActivityState.CANCELLING]: t`Cancelling...`,
    [ActivityState.CANCELLED]: t`Cancelled`,
    [ActivityState.CREATING]: t`Creating...`,
  }

  // Check isLoading flag first to ensure loading state takes precedence
  if (activityDerivedState.isLoading) {
    return activityStatusText[ActivityState.LOADING]
  }
  const activityState = getActivityState(activityDerivedState)
  return activityStatusText[activityState] || activityStatusText[ActivityState.OPEN]
}

function _getStatusIcon(activityDerivedState: ActivityDerivedState): ReactNode {
  const {
    isReplaced,
    isConfirmed,
    isTransaction,
    isExpired,
    isFailed,
    isCreating,
    isCancelled,
    isPresignaturePending,
    isCancelling,
    isLoading,
  } = activityDerivedState

  // Don't show any icon when loading
  if (isLoading) {
    return null
  }
  if (isReplaced) {
    return <Info size={16} />
  }
  if (isConfirmed && isTransaction) {
    return <SVG src={svgOrderCheckSrc} description={t`Transaction Confirmed`} />
  }
  if (isConfirmed) {
    return <SVG src={svgOrderCheckSrc} description={t`Order Filled`} />
  }
  if (isExpired && isTransaction) {
    return <SVG src={svgOrderCancelledSrc} description={t`Transaction Failed`} />
  }
  if (isExpired) {
    return <SVG src={svgOrderExpiredSrc} description={t`Order Expired`} />
  }
  if (isFailed) {
    return <SVG src={svgOrderCancelledSrc} description={t`Failed`} />
  }
  if (isCreating) {
    // TODO: use another icon for Creating state
    return <SVG src={svgOrderExpiredSrc} description={t`Creating Order`} />
  }
  if (isCancelled) {
    return <SVG src={svgOrderCancelledSrc} description={t`Order Cancelled`} />
  }
  if (isPresignaturePending) {
    return <SVG src={svgOrderPresignaturePendingSrc} description={t`Pending pre-signature`} />
  }
  if (isCancelling) {
    return null
  }
  return <SVG src={svgOrderOpenSrc} description={t`Order Open`} />
}

function _getStatusLabelProps(activityDerivedState: ActivityDerivedState): {
  isTransaction: boolean
  isPending: boolean
  isCancelling: boolean
  isPresignaturePending: boolean
  isCreating: boolean
  isLoading: boolean
  title: string
} {
  const { isTransaction, isPending, isCancelling, isPresignaturePending, isCreating, isLoading, isReplaced } =
    activityDerivedState

  return {
    isTransaction,
    isPending,
    isCancelling,
    isPresignaturePending,
    isCreating,
    isLoading: isLoading || false,
    title: isReplaced ? t`Transaction was cancelled or sped up` : '',
  }
}
