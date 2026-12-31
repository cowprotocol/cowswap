import { type ReactNode, useState } from 'react'

import { useLingui } from '@lingui/react/macro'
import { ChevronLeft, ChevronRight } from 'react-feather'

import * as styledEl from './styles'

import { utcTradeDate } from '../../utils/dcaTradeHistory.utils'

import type { DcaPastTrade } from '../../dcaPastTrades.types'

interface DcaTradeCalendarProps {
  trades: DcaPastTrade[]
  value: string
  onChange(value: string): void
}

export function DcaTradeCalendar(props: DcaTradeCalendarProps): ReactNode {
  const { trades, value, onChange } = props
  const { i18n, t } = useLingui()
  const [selected, setSelected] = useState(() => new Date(value + 'T00:00:00Z'))
  const year = selected.getUTCFullYear()
  const month = selected.getUTCMonth()
  const start = new Date(Date.UTC(year, month, 1))
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const available = new Set(trades.map((trade) => utcTradeDate(trade.start)))
  const [oldest, latest] = [trades[0].start, trades[trades.length - 1].start].sort((a, b) => a - b)
  const move = (offset: number): void => setSelected(new Date(Date.UTC(year, month + offset, 1)))
  return (
    <>
      <styledEl.Line>
        <button
          type="button"
          aria-label={t`Previous month`}
          disabled={start.getTime() <= oldest * 1000}
          onClick={() => move(-1)}
        >
          <ChevronLeft size={16} />
        </button>
        <strong>{selected.toLocaleDateString(i18n.locale, { year: 'numeric', month: 'long', timeZone: 'UTC' })}</strong>
        <button
          type="button"
          aria-label={t`Next month`}
          disabled={Date.UTC(year, month + 1, 1) > latest * 1000}
          onClick={() => move(1)}
        >
          <ChevronRight size={16} />
        </button>
      </styledEl.Line>
      <styledEl.Calendar>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i}>
            {new Date(Date.UTC(2024, 0, i + 7))
              .toLocaleDateString(i18n.locale, { weekday: 'short', timeZone: 'UTC' })
              .slice(0, 2)}
          </span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = new Date(Date.UTC(year, month, i + 1)).toISOString().slice(0, 10)
          return (
            <button
              type="button"
              key={date}
              style={i === 0 ? { gridColumnStart: start.getUTCDay() + 1 } : undefined}
              disabled={!available.has(date)}
              aria-label={date}
              data-latest={date === utcTradeDate(latest)}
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
