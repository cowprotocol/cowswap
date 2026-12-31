import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './styles'

import { utcTradeDate, findTradeIndex } from '../../utils/dcaTradeHistory.utils'

import type { DcaPastTrade } from '../../dcaPastTrades.types'

interface DcaDateShortcutsProps {
  trades: DcaPastTrade[]
  oldest: DcaPastTrade
  index: number
  label?: string
  setDate(date: string): void
}
export function DcaDateShortcuts(props: DcaDateShortcutsProps): ReactNode {
  const { trades, oldest, index, label, setDate } = props
  const { t } = useLingui()
  return (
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
  )
}
