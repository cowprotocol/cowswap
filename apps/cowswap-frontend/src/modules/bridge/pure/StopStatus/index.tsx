import { ReactNode } from 'react'

import { MessageDescriptor } from '@lingui/core'

import svgCheckmarkSrc from '@cowprotocol/assets/cow-swap/checkmark.svg'
import iconRefundSrc from '@cowprotocol/assets/cow-swap/icon-refund.svg'
import svgSpinnerSrc from '@cowprotocol/assets/cow-swap/spinner.svg'
import svgXSrc from '@cowprotocol/assets/cow-swap/x.svg'

import { msg } from '@lingui/core/macro'
import SVG from 'react-inlinesvg'
import styled from 'styled-components/macro'

import { StyledSpinnerIcon, StyledRefundCompleteIcon } from '../../styles'
import { SwapAndBridgeStatus } from '../../types'

const StyledStatusCheckmarkIcon = styled(SVG)`
  width: 24px;
  height: 18px;
  color: inherit;
`

const StyledStatusCloseIcon = styled(SVG)`
  color: inherit;
  width: 18px;
  height: 18px;
`
/**
 * This module centralizes all status-related constants for the bridge module
 * It contains icons and text for different status states across both
 * swap and bridge operations.
 */

const CloseIcon = <StyledStatusCloseIcon src={svgXSrc} />

// Base set of icons for status states, used by both swap and bridge
export const commonStatusIcons: Record<SwapAndBridgeStatus, ReactNode> = {
  [SwapAndBridgeStatus.DONE]: <StyledStatusCheckmarkIcon src={svgCheckmarkSrc} />,
  [SwapAndBridgeStatus.PENDING]: <StyledSpinnerIcon src={svgSpinnerSrc} />,
  [SwapAndBridgeStatus.FAILED]: CloseIcon,
  [SwapAndBridgeStatus.REFUND_COMPLETE]: CloseIcon,
  [SwapAndBridgeStatus.DEFAULT]: null,
}

// Swap has custom icons for different states
export const swapStatusIcons: Record<SwapAndBridgeStatus, ReactNode> = {
  ...commonStatusIcons,
  [SwapAndBridgeStatus.FAILED]: <SVG src={iconRefundSrc} />,
  [SwapAndBridgeStatus.REFUND_COMPLETE]: <StyledRefundCompleteIcon src={iconRefundSrc} />,
}

// Bridge uses the common icons without modification
export const bridgeStatusIcons = commonStatusIcons

// Title text used for different swap states
export const swapStatusTitlePrefixes: Record<
  SwapAndBridgeStatus.DONE | SwapAndBridgeStatus.PENDING | SwapAndBridgeStatus.DEFAULT,
  MessageDescriptor
> = {
  [SwapAndBridgeStatus.DONE]: msg({ message: 'Swapped on', comment: 'Followed by the protocol name' }),
  [SwapAndBridgeStatus.PENDING]: msg({ message: 'Swapping on', comment: 'Followed by the protocol name' }),
  [SwapAndBridgeStatus.DEFAULT]: msg({ message: 'Swap on', comment: 'Followed by the protocol name' }),
}

// Reusable text for different states
export const bridgeFailedTitle: MessageDescriptor = msg({
  message: 'Bridge failed on',
  comment: 'Followed by the bridge provider name',
})

// Title text used for different bridge states
export const bridgeStatusTitlePrefixes: Record<SwapAndBridgeStatus, MessageDescriptor> = {
  [SwapAndBridgeStatus.DONE]: msg({ message: 'Bridged via', comment: 'Followed by the bridge provider name' }),
  [SwapAndBridgeStatus.PENDING]: msg({ message: 'Bridging via', comment: 'Followed by the bridge provider name' }),
  [SwapAndBridgeStatus.FAILED]: bridgeFailedTitle,
  [SwapAndBridgeStatus.REFUND_COMPLETE]: bridgeFailedTitle,
  [SwapAndBridgeStatus.DEFAULT]: msg({ message: 'Bridge via', comment: 'Followed by the bridge provider name' }),
}
