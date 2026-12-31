import { type ReactNode, useState, useRef } from 'react'

import { ExternalLink, NewTooltip } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'
import { ArrowUpRight, ChevronDown, ChevronUp, Info, Search } from 'react-feather'

import { DcaPastTradeListItem } from './DcaPastTradeListItem.pure'
import { DcaTradeJump } from './DcaTradeJump.pure'
import { DcaTradePagination } from './DcaTradePagination.pure'
import * as styledEl from './styles'

import { PAGE_SIZE, getTradePage } from '../../utils/dcaTradeHistory.utils'

import type { DcaPastTrade, DcaPastTradesPlan, TradeFilter } from '../../dcaPastTrades.types'

interface DcaTradeListProps {
  trades: DcaPastTrade[]
  plan: DcaPastTradesPlan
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
  const { filtered, filled, pages, current, count, offset } = getTradePage(trades, filter, newest, page)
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
              setJump(false)
              setFilter(id)
              move(1)
            }}
          >
            {label} ({count})
            {id === 'skipped' && (
              <NewTooltip content={t`These trades expired without spending your tokens.`}>
                <Info size={13} />
              </NewTooltip>
            )}
          </button>
        ))}
        {plan.explorerUrl && (
          <ExternalLink href={plan.explorerUrl}>
            <Trans>Explorer</Trans> <ArrowUpRight size={14} />
          </ExternalLink>
        )}
      </styledEl.Toolbar>
      <styledEl.Controls
        onKeyDown={(event) => {
          if (jump && event.key === 'Escape') {
            event.stopPropagation()
            setJump(false)
          }
        }}
      >
        <button type="button" disabled={!count} aria-expanded={jump} onClick={() => setJump(!jump)}>
          <Search size={15} /> <Trans>Jump to trade # or date...</Trans>
          {jump ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <button
          type="button"
          onClick={() => {
            setNewest(!newest)
            move(1)
          }}
        >
          <span aria-hidden>⇅</span> {newest ? t`Newest` : t`Oldest`}
        </button>
        {jump && (
          <DcaTradeJump
            key={filter}
            trades={filtered}
            total={trades.length}
            offset={offset}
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
          <DcaPastTradeListItem key={trade.number} trade={trade} plan={plan} />
        ))}
        {!count && <styledEl.Message>{t`No past trades.`}</styledEl.Message>}
      </styledEl.List>
      <DcaTradePagination {...{ filtered, trades, offset, current, pages, move }} />
    </>
  )
}
