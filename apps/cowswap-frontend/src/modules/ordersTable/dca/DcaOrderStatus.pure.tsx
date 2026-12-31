import type { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'

import type { TwapOrderItem } from 'modules/twap'

import { DcaBadge } from './DcaBadge.pure'

import type { getDcaActionWarning } from './actions/dcaActionWarning.utils'

interface DcaOrderStatusProps {
  order: TwapOrderItem
  warning: ReturnType<typeof getDcaActionWarning>
  scheduled: boolean
}

export function DcaOrderStatus(props: DcaOrderStatusProps): ReactNode {
  const { order, warning, scheduled } = props
  switch (order.status) {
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
          <Trans>Signing</Trans>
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
        <Trans>Blocked</Trans>
      </DcaBadge>
    )
  if (warning === 'approval')
    return (
      <DcaBadge tone="warning">
        <Trans>Needs approval</Trans>
      </DcaBadge>
    )
  if (warning)
    return (
      <DcaBadge tone="warning">
        <Trans>Low balance</Trans>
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
