import type { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'

import { DcaBadge } from '../shared/DcaBadge.pure'

interface DcaScheduledPartRowProps {
  number: number
  start: number
  date: Intl.DateTimeFormat
  partSellAmount: string
  sellSymbol: string
  buySymbol: string
}
export function DcaScheduledPartRow(props: DcaScheduledPartRowProps): ReactNode {
  const { number, start, date, partSellAmount, sellSymbol, buySymbol } = props
  return (
    <tr>
      <td>
        #{number}
        <small>{date.format(start * 1000)}</small>
      </td>
      <td>
        {partSellAmount} {sellSymbol} → {buySymbol}
      </td>
      <td>—</td>
      <td>
        <DcaBadge>
          <Trans>Scheduled</Trans>
        </DcaBadge>
      </td>
      <td />
    </tr>
  )
}
