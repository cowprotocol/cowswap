import type { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'

import { DcaPartActionsMenu } from './DcaPartActionsMenu.pure'

import { formatTradeAmount } from '../../utils/dcaPastTrades.utils'
import { DcaBadge } from '../shared/DcaBadge.pure'

import type { DcaPastTrade } from '../../dcaPastTrades.types'

interface DcaPastTradeRowProps {
  trade: DcaPastTrade
  date: Intl.DateTimeFormat
  unit: string
  sellSymbol: string
  buySymbol: string
}

export function DcaPastTradeRow(props: DcaPastTradeRowProps): ReactNode {
  const { trade, date, unit, sellSymbol, buySymbol } = props
  const { number, start, received, sold, fillPrice, surplus, surplusUsd, status } = trade
  return (
    <tr>
      <td>
        #{number}
        <small>{date.format(start * 1000)}</small>
      </td>
      <td>
        {status === 'skipped' ? (
          <Trans>Not spent</Trans>
        ) : sold && received ? (
          <>
            {formatTradeAmount(sold)} {sellSymbol} → {formatTradeAmount(received)} {buySymbol}
          </>
        ) : (
          '—'
        )}
      </td>
      <td>
        {fillPrice ? formatTradeAmount(fillPrice) + ' ' + unit : '—'}
        {surplus && Number(surplus) > 0 && (
          <small>
            <Trans>+{surplus}% surplus</Trans>
            {surplusUsd && ` (+${surplusUsd})`}
          </small>
        )}
      </td>
      <td>
        {status === 'filled' ? (
          <DcaBadge tone="success">
            <Trans>Filled</Trans>
          </DcaBadge>
        ) : (
          <DcaBadge tone="warning">
            <Trans>Skipped</Trans>
          </DcaBadge>
        )}
      </td>
      <td>
        <DcaPartActionsMenu trade={trade} />
      </td>
    </tr>
  )
}
