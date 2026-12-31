import type { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'

import { DcaBadge } from './DcaBadge.pure'
import { DcaTradeMenu } from './DcaTradeMenu.pure'

export interface DcaOpenTradeProps {
  current: { number: number; amount: string; until: string; explorerUrl?: string }
  sellSymbol: string
  buySymbol: string
}
export function DcaOpenTrade(props: DcaOpenTradeProps): ReactNode {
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
        <DcaTradeMenu trade={current} />
      </td>
    </tr>
  )
}
