import type { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'
import { AlertTriangle, Key } from 'react-feather'

import type { TwapOrderItem } from 'modules/twap'

import { DcaBadge } from '../shared/DcaBadge.pure'

import type { DcaActionWarningKind } from '../../utils/dcaActionWarning.utils'

interface DcaOrderStatusProps {
  order: TwapOrderItem
  warning: DcaActionWarningKind | undefined
  scheduled: boolean
  filled?: number
}

export function DcaOrderStatus(props: DcaOrderStatusProps): ReactNode {
  const { order, warning, scheduled, filled = 0 } = props
  const status =
    order.status === 'Expired' && filled > 0
      ? filled === order.order.n
        ? 'Fulfilled'
        : 'PartiallyFilled'
      : order.status
  switch (status) {
    case 'Cancelled':
      return (
        <DcaBadge tone="danger">
          <Trans>Cancelled</Trans>
        </DcaBadge>
      )
    case 'Cancelling':
      return (
        <DcaBadge>
          <Trans>Cancelling…</Trans>
        </DcaBadge>
      )
    case 'WaitSigning':
      return (
        <DcaBadge tone="warning">
          <Key size={14} aria-hidden /> <Trans>Signing</Trans>
        </DcaBadge>
      )
    case 'Expired':
      return (
        <DcaBadge>
          <Trans>Expired</Trans>
        </DcaBadge>
      )
    case 'Fulfilled':
      return (
        <DcaBadge tone="success">
          <Trans>Completed</Trans>
        </DcaBadge>
      )
    case 'PartiallyFilled':
      return (
        <DcaBadge tone="success">
          <Trans>Partially filled</Trans>
        </DcaBadge>
      )
  }
  if (warning === 'safe')
    return (
      <DcaBadge tone="danger">
        <AlertTriangle size={14} aria-hidden /> <Trans>Safe blocked</Trans>
      </DcaBadge>
    )
  if (warning === 'approval' || warning === 'both')
    return (
      <DcaBadge tone="warning">
        <AlertTriangle size={14} aria-hidden /> <Trans>Needs approval</Trans>
      </DcaBadge>
    )
  if (warning)
    return (
      <DcaBadge tone="warning">
        <AlertTriangle size={14} aria-hidden /> <Trans>Low balance</Trans>
      </DcaBadge>
    )
  if (scheduled)
    return (
      <DcaBadge>
        <Trans>Scheduled</Trans>
      </DcaBadge>
    )
  return (
    <DcaBadge tone="active">
      <Trans>Active</Trans>
    </DcaBadge>
  )
}
