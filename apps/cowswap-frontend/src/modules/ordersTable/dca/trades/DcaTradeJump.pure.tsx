import { type ReactNode, useState } from 'react'

import { SegmentedRadioGroup } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaPastTrades.styled'
import { DcaTradeCalendar } from './DcaTradeCalendar.pure'
import { findTradeIndex } from './dcaTradeHistory.utils'

import type { DcaPastTrade } from './dcaPastTrades.types'

interface DcaTradeJumpProps {
  trades: DcaPastTrade[]
  onJump(index: number): void
}

export function DcaTradeJump(props: DcaTradeJumpProps): ReactNode {
  const { trades, onJump } = props
  const { t, i18n } = useLingui()
  const [number, setNumber] = useState('')
  const [mode, setMode] = useState<'number' | 'date'>('number')
  const oldest = trades[0]?.number < trades[trades.length - 1]?.number ? trades[0] : trades[trades.length - 1]
  const latest = trades[0] === oldest ? trades[trades.length - 1] : trades[0]
  const [date, setDate] = useState(() => new Date((latest?.start ?? 0) * 1000).toISOString().slice(0, 10))
  const index = findTradeIndex(trades, number, mode === 'date' ? date : '')
  const target = trades[index]
  const total = latest?.number
  const label =
    target &&
    new Date(target.start * 1000).toLocaleDateString(i18n.locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    })
  if (!trades.length) return null
  return (
    <styledEl.Jump
      onSubmit={(event) => {
        event.preventDefault()
        if (index >= 0) onJump(index)
      }}
    >
      <SegmentedRadioGroup<'number' | 'date'>
        label={t`Jump to`}
        value={mode}
        onChange={setMode}
        variant="fullWidth"
        options={[
          { value: 'number', label: t`By trade #` },
          { value: 'date', label: t`By date` },
        ]}
      />
      {mode === 'number' ? (
        <>
          <styledEl.Line>
            <label>
              #
              <input
                aria-label={t`Trade number`}
                type="number"
                min={1}
                value={number}
                onChange={(event) => setNumber(event.target.value)}
              />
            </label>
            <button type="submit" disabled={index < 0}>
              <Trans>Go</Trans>
            </button>
          </styledEl.Line>
          {target && <span>{t`Trade #${number} of ${total} · ${label}`}</span>}
          <styledEl.Toolbar>
            <Trans>Quick</Trans>
            <button type="button" onClick={() => setNumber(String(oldest.number))}>
              #{oldest.number} <Trans>Oldest</Trans>
            </button>
            <button type="button" onClick={() => setNumber(String(latest.number))}>
              #{latest.number} <Trans>Latest</Trans>
            </button>
          </styledEl.Toolbar>
        </>
      ) : (
        <>
          <DcaTradeCalendar trades={trades} value={date} onChange={setDate} />
          <styledEl.Toolbar>
            {[7, 30].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setDate(new Date(Date.now() - days * 86400000).toISOString().slice(0, 10))}
              >
                <Trans>{days}d ago</Trans>
              </button>
            ))}
            <button type="button" onClick={() => setDate(new Date(oldest.start * 1000).toISOString().slice(0, 10))}>
              <Trans>Start</Trans>
            </button>
          </styledEl.Toolbar>
          <button type="submit" disabled={index < 0}>
            {label ? t`Jump to ${label}` : t`Jump to date`}
          </button>
        </>
      )}
      {(number || mode === 'date') && index < 0 && (
        <span role="alert">
          <Trans>No matching trade in this view.</Trans>
        </span>
      )}
    </styledEl.Jump>
  )
}
