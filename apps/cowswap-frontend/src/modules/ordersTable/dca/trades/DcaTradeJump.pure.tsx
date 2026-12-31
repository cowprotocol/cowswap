import { type ReactNode, useState } from 'react'

import { SegmentedRadioGroup } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaPastTrades.styled'
import { DcaTradeCalendar } from './DcaTradeCalendar.pure'
import { tradeDateLabel, findTradeIndex, utcTradeDate, PAGE_SIZE } from './dcaTradeHistory.utils'

import type { DcaPastTrade } from './dcaPastTrades.types'

interface DcaTradeJumpProps {
  trades: DcaPastTrade[]
  total: number
  offset: number
  onJump(index: number): void
}

export function DcaTradeJump(props: DcaTradeJumpProps): ReactNode {
  const { trades, offset, total, onJump } = props
  const { t, i18n } = useLingui()
  const [number, setNumber] = useState('')
  const [mode, setMode] = useState<'number' | 'date'>('number')
  const oldest = trades[0]?.number < trades[trades.length - 1]?.number ? trades[0] : trades[trades.length - 1]
  const latest = trades[0] === oldest ? trades[trades.length - 1] : trades[0]
  const [date, setDate] = useState(() => utcTradeDate(latest?.start ?? 0))
  const index = findTradeIndex(trades, number, mode === 'date' ? date : '')
  const target = trades[index]
  const label = target && tradeDateLabel(target.start, i18n.locale, mode === 'number')
  if (!trades.length) return null
  return (
    <styledEl.Jump
      data-base-ui-swipe-ignore=""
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
          <styledEl.Quick>
            <Trans>Quick</Trans>
            {[oldest, latest].map((trade, i) => {
              const position = trades.indexOf(trade)
              return (
                <button
                  key={i}
                  type="button"
                  disabled={position >= offset && position < offset + PAGE_SIZE}
                  onClick={() => setNumber(String(trade.number))}
                >
                  #{trade.number} ({i ? t`Latest` : t`Oldest`})
                </button>
              )
            })}
          </styledEl.Quick>
        </>
      ) : (
        <>
          <DcaTradeCalendar key={date} trades={trades} value={date} onChange={setDate} />
          <styledEl.Quick>
            {[7, 30].map((days) => {
              const shortcut = utcTradeDate(Date.now() / 1000, days)
              return (
                <button
                  key={days}
                  type="button"
                  disabled={findTradeIndex(trades, '', shortcut) < 0}
                  onClick={() => setDate(shortcut)}
                >
                  <Trans>{days}d ago</Trans>
                </button>
              )
            })}
            <button type="button" onClick={() => setDate(utcTradeDate(oldest.start))}>
              <Trans>Start</Trans>
            </button>
            <button type="submit" disabled={index < 0}>
              {label ? t`Jump to ${label}` : t`Jump to date`}
            </button>
          </styledEl.Quick>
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
