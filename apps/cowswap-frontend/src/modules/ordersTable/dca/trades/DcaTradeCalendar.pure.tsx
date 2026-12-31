import { type ReactNode } from 'react'

import { useLingui } from '@lingui/react/macro'
import { ChevronLeft, ChevronRight } from 'react-feather'

import * as styledEl from './DcaPastTrades.styled'

import type { DcaPastTrade } from './dcaPastTrades.types'

interface DcaTradeCalendarProps {
  trades: DcaPastTrade[]
  value: string
  onChange(value: string): void
}

export function DcaTradeCalendar(props: DcaTradeCalendarProps): ReactNode {
  const { trades, value, onChange } = props
  const { i18n, t } = useLingui()
  const selected = new Date(value + 'T00:00:00Z')
  const year = selected.getUTCFullYear()
  const month = selected.getUTCMonth()
  const start = new Date(Date.UTC(year, month, 1))
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const available = new Set(trades.map((trade) => new Date(trade.start * 1000).toISOString().slice(0, 10)))
  const move = (offset: number): void =>
    onChange(new Date(Date.UTC(year, month + offset, 1)).toISOString().slice(0, 10))
  return (
    <>
      <styledEl.Line>
        <button type="button" aria-label={t`Previous month`} onClick={() => move(-1)}>
          <ChevronLeft size={16} />
        </button>
        <strong>
          {selected.toLocaleDateString(i18n.locale, { year: 'numeric', month: 'long', timeZone: 'UTC' })} · UTC
        </strong>
        <button type="button" aria-label={t`Next month`} onClick={() => move(1)}>
          <ChevronRight size={16} />
        </button>
      </styledEl.Line>
      <styledEl.Calendar>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i}>
            {new Date(Date.UTC(2024, 0, i + 1)).toLocaleDateString(i18n.locale, { weekday: 'short', timeZone: 'UTC' })}
          </span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = new Date(Date.UTC(year, month, i + 1)).toISOString().slice(0, 10)
          return (
            <button
              type="button"
              key={date}
              style={i === 0 ? { gridColumnStart: ((start.getUTCDay() + 6) % 7) + 1 } : undefined}
              disabled={!available.has(date)}
              aria-pressed={value === date}
              onClick={() => onChange(date)}
            >
              {i + 1}
            </button>
          )
        })}
      </styledEl.Calendar>
    </>
  )
}
