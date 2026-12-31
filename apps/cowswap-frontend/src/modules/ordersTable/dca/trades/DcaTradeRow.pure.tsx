import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'
import { ArrowUpRight, MoreVertical } from 'react-feather'

import * as styledEl from './DcaPastTrades.styled'
import { formatTradeAmount } from './dcaPastTrades.utils'

import type { DcaPastTrade, PastTradePlan } from './dcaPastTrades.types'

interface DcaTradeRowProps {
  trade: DcaPastTrade
  plan: PastTradePlan
}

export function DcaTradeRow(props: DcaTradeRowProps): ReactNode {
  const { trade, plan } = props
  const { t, i18n } = useLingui()
  const { buySymbol, sellSymbol, priceProtectionKind } = plan
  const isCap = priceProtectionKind === 'cap'
  const { status, start, number, received, surplus, explorerUrl, fillPrice } = trade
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
        {explorerUrl && (
          <styledEl.Menu>
            <summary aria-label={t`Trade #${number} actions`}>
              <MoreVertical size={16} />
            </summary>
            <a href={explorerUrl} target="_blank" rel="noreferrer">
              <Trans>View on Explorer</Trans> <ArrowUpRight size={14} />
            </a>
          </styledEl.Menu>
        )}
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
