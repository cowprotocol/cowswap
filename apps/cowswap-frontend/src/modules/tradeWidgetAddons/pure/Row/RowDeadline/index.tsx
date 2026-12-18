import { ReactNode, type RefObject } from 'react'

import { HoverTooltip, RowFixed } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'

import { getNativeOrderDeadlineTooltip, getNonNativeOrderDeadlineTooltip } from 'common/utils/tradeSettingsTooltips'

import { StyledRowBetween, TextWrapper, StyledInfoIcon, TransactionText, RowStyleProps } from '../styled'

export interface RowDeadlineProps {
  isEoaEthFlow: boolean
  symbols?: (string | undefined)[]
  displayDeadline: string
  styleProps?: RowStyleProps
  userDeadline: number
  /** Wait & Save is setting `validTo`, so the value is the batch expiry rather than the saved deadline. */
  isWaitAndSaveExpiry?: boolean
  valueRef?: RefObject<HTMLElement | null>
  slippageLabel?: React.ReactNode
  slippageTooltip?: React.ReactNode
}

type DeadlineTextContentsProps = { isEoaEthFlow: boolean }

export function RowDeadlineContent(props: RowDeadlineProps): ReactNode {
  const { displayDeadline, isEoaEthFlow, isWaitAndSaveExpiry = false, symbols, styleProps, valueRef } = props
  const deadlineTooltipContent = isWaitAndSaveExpiry
    ? getNonNativeOrderDeadlineTooltip(true)
    : isEoaEthFlow
      ? getNativeOrderDeadlineTooltip(symbols)
      : getNonNativeOrderDeadlineTooltip()

  return (
    <StyledRowBetween {...styleProps}>
      <RowFixed>
        <TextWrapper>
          <DeadlineTextContents isEoaEthFlow={isEoaEthFlow} />
        </TextWrapper>
        <HoverTooltip wrapInContainer content={deadlineTooltipContent}>
          <StyledInfoIcon size={16} />
        </HoverTooltip>
      </RowFixed>
      <TextWrapper textAlign="right">
        <span ref={valueRef}>{displayDeadline}</span>
      </TextWrapper>
    </StyledRowBetween>
  )
}

// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function DeadlineTextContents({ isEoaEthFlow }: DeadlineTextContentsProps) {
  return (
    <TransactionText>
      <Trans>Transaction expiration</Trans>
      {isEoaEthFlow && (
        <i>
          <Trans>(modified)</Trans>
        </i>
      )}
    </TransactionText>
  )
}
