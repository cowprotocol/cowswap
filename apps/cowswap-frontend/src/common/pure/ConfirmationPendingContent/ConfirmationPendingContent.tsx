import React, { ReactNode } from 'react'

import { Command } from '@cowprotocol/types'
import { useWalletDisplayedAddress } from '@cowprotocol/wallet'

import { select } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'
import { CheckCircle, UserCheck } from 'react-feather'

import { ConfirmationPendingContentShell } from './ConfirmationPendingContentShell'
import { StepsIconWrapper, StepsWrapper } from './styled'

export type ConfirmationPendingOperation = 'approval' | 'cancellation' | 'wrap' | 'unwrap' | 'vCowConversion'

interface ConfirmationPendingContentProps {
  onDismiss: Command
  title: ReactNode
  description: ReactNode
  operation: ConfirmationPendingOperation
  modalMode?: boolean
  isPendingInProgress?: boolean
}

export function ConfirmationPendingContent({
  title,
  description,
  operation,
  onDismiss,
  modalMode,
  isPendingInProgress,
}: ConfirmationPendingContentProps): ReactNode {
  const walletAddress = useWalletDisplayedAddress()
  const { t } = useLingui()

  const firstStepLabel = isPendingInProgress ? (
    select(operation, {
      approval: 'The token approval is signed.',
      cancellation: 'The cancellation is signed.',
      wrap: 'The wrapping is signed.',
      unwrap: 'The unwrapping is signed.',
      other: 'The vCOW conversion is signed.',
    })
  ) : (
    <>
      {select(operation, {
        approval: 'Sign the token approval with your wallet.',
        cancellation: 'Sign the cancellation with your wallet.',
        wrap: 'Sign the wrapping with your wallet.',
        unwrap: 'Sign the unwrapping with your wallet.',
        other: 'Sign the vCOW conversion with your wallet.',
      })}{' '}
      {walletAddress && <span>{walletAddress}</span>}{' '}
    </>
  )

  const secondStepLabel = isPendingInProgress
    ? t`Waiting for confirmation.`
    : select(operation, {
        approval: 'The token approval is submitted.',
        cancellation: 'The cancellation is submitted.',
        wrap: 'The wrapping is submitted.',
        unwrap: 'The unwrapping is submitted.',
        other: 'The vCOW conversion is submitted.',
      })

  const animateSecondStep = isPendingInProgress === true

  return (
    <ConfirmationPendingContentShell
      title={title}
      onDismiss={onDismiss}
      modalMode={modalMode}
      description={
        <>
          <span>{description}</span>
          <br />
          <Trans>Follow these steps:</Trans>
        </>
      }
    >
      <StepsWrapper animateSecondStep={animateSecondStep}>
        <div>
          <StepsIconWrapper>
            <UserCheck />
          </StepsIconWrapper>
          <p>{firstStepLabel}</p>
        </div>
        <hr />
        <div>
          <StepsIconWrapper>
            <CheckCircle />
          </StepsIconWrapper>
          <p>{secondStepLabel}</p>
        </div>
      </StepsWrapper>
    </ConfirmationPendingContentShell>
  )
}
