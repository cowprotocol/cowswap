import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './styles'

import { formatTradeAmount } from '../../utils/dcaPastTrades.utils'
import { DcaPartActionsMenu } from '../DcaOrderParts/DcaPartActionsMenu.pure'

import type { DcaPastTrade, DcaPastTradesPlan } from '../../dcaPastTrades.types'

interface DcaPastTradeListItemProps {
  trade: DcaPastTrade
  plan: DcaPastTradesPlan
}

export function DcaPastTradeListItem(props: DcaPastTradeListItemProps): ReactNode {
  const { trade, plan } = props
  const { t, i18n } = useLingui()
  const { buySymbol, sellSymbol, priceProtectionKind } = plan
  const isCap = priceProtectionKind === 'cap'
  const { status, start, number, received, surplus, fillPrice } = trade
  const date = new Date(start * 1000).toLocaleString(i18n.locale, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
  })
  const filled = status === 'filled'
  const rate =
    fillPrice &&
    formatTradeAmount(fillPrice) + ' ' + (isCap ? sellSymbol + '/' + buySymbol : buySymbol + '/' + sellSymbol)
  return (
    <styledEl.Row>
      <styledEl.Line>
        <strong>
          {filled ? (received ? '+' + formatTradeAmount(received) + ' ' + buySymbol : '—') : t`Not spent`}
        </strong>
        {surplus && Number(surplus) > 0 && (
          <styledEl.Surplus>
            <Trans>+{surplus}% surplus</Trans>
          </styledEl.Surplus>
        )}
        <styledEl.Badge data-filled={filled}>{filled ? t`Filled` : t`Skipped`}</styledEl.Badge>
        <DcaPartActionsMenu trade={trade} />
      </styledEl.Line>
      <styledEl.Line>
        <span>
          #{number} · {date} UTC
        </span>
        {rate && (
          <span>
            <Trans>at {rate}</Trans>
          </span>
        )}
      </styledEl.Line>
    </styledEl.Row>
  )
}
