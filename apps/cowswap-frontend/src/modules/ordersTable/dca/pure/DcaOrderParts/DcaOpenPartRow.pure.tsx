import type { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'

import { DcaPartActionsMenu } from './DcaPartActionsMenu.pure'

import { DcaBadge } from '../shared/DcaBadge.pure'

import type { DcaOpenPart } from '../../dcaOrder.types'

export interface DcaOpenPartRowProps {
  current: DcaOpenPart
  sellSymbol: string
  buySymbol: string
}
export function DcaOpenPartRow(props: DcaOpenPartRowProps): ReactNode {
  const { current, sellSymbol, buySymbol } = props
  const { until } = current
  return (
    <tr>
      <td>
        #{current.number}
        <small>
          <Trans>Open until {until}</Trans>
        </small>
      </td>
      <td>
        {current.amount} {sellSymbol} → {buySymbol}
      </td>
      <td>—</td>
      <td>
        <DcaBadge tone="active">
          <Trans>Open</Trans>
        </DcaBadge>
      </td>
      <td>
        <DcaPartActionsMenu trade={current} />
      </td>
    </tr>
  )
}
