import { type ReactNode, useState, useRef } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'
import { ArrowUpRight, ChevronDown } from 'react-feather'

import * as styledEl from './DcaPastTrades.styled'
import { PAGE_SIZE } from './dcaTradeHistory.utils'
import { DcaTradeJump } from './DcaTradeJump.pure'
import { DcaTradePagination } from './DcaTradePagination.pure'
import { DcaTradeRow } from './DcaTradeRow.pure'

import type { DcaPastTrade, PastTradePlan, TradeFilter } from './dcaPastTrades.types'

interface DcaTradeListProps {
  trades: DcaPastTrade[]
  plan: PastTradePlan
}

export function DcaTradeList(props: DcaTradeListProps): ReactNode {
  const { plan, trades } = props
  const { t } = useLingui()
  const [filter, setFilter] = useState<TradeFilter>('all')
  const [newest, setNewest] = useState(true)
  const [jump, setJump] = useState(false)
  const [page, setPage] = useState(1)
  const list = useRef<HTMLDivElement>(null)
  const move = (next: number): void => {
    setPage(next)
    list.current?.scrollTo(0, 0)
  }
  const filtered = trades.filter((trade) => filter === 'all' || trade.status === filter)
  if (newest) filtered.reverse()
  const filled = trades.filter((trade) => trade.status === 'filled').length
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(pages, page)
  const count = filtered.length
  const offset = (current - 1) * PAGE_SIZE
  const filters = [
    { id: 'all', label: t`All`, count: trades.length },
    { id: 'filled', label: t`Filled`, count: filled },
    { id: 'skipped', label: t`Skipped`, count: trades.length - filled },
  ] as const
  return (
    <>
      <styledEl.Toolbar>
        {filters.map(({ id, label, count }) => (
          <button
            type="button"
            key={id}
            aria-pressed={filter === id}
            onClick={() => {
              setFilter(id)
              move(1)
            }}
          >
            {label} ({count})
          </button>
        ))}
        {plan.explorerUrl && (
          <a href={plan.explorerUrl} target="_blank" rel="noreferrer">
            <Trans>Explorer</Trans> <ArrowUpRight size={14} />
          </a>
        )}
      </styledEl.Toolbar>
      <styledEl.Controls>
        <button type="button" aria-expanded={jump} onClick={() => setJump(!jump)}>
          <Trans>Jump to trade # or date...</Trans> <ChevronDown size={16} />
        </button>
        <button
          type="button"
          onClick={() => {
            setNewest(!newest)
            move(1)
          }}
        >
          ⇅ {newest ? t`Newest` : t`Oldest`}
        </button>
        {jump && (
          <DcaTradeJump
            key={filter}
            trades={filtered}
            onJump={(index) => {
              setPage(Math.floor(index / PAGE_SIZE) + 1)
              setJump(false)
              requestAnimationFrame(() => list.current?.children[index % PAGE_SIZE]?.scrollIntoView({ block: 'start' }))
            }}
          />
        )}
      </styledEl.Controls>
      <styledEl.List ref={list} aria-live="polite">
        {filtered.slice(offset, offset + PAGE_SIZE).map((trade) => (
          <DcaTradeRow key={trade.number} trade={trade} plan={plan} />
        ))}
        {!count && <styledEl.Message>{t`No past trades.`}</styledEl.Message>}
      </styledEl.List>
      <DcaTradePagination {...{ filtered, plan, trades, offset, current, pages, move }} />
    </>
  )
}
