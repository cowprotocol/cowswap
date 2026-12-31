import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'
import { ChevronLeft, ChevronRight } from 'react-feather'

import * as styledEl from './styles'

import { PAGE_SIZE } from '../../utils/dcaTradeHistory.utils'

import type { DcaPastTrade } from '../../dcaPastTrades.types'

interface DcaTradePaginationProps {
  filtered: DcaPastTrade[]
  trades: DcaPastTrade[]
  offset: number
  current: number
  pages: number
  move(page: number): void
}
export function DcaTradePagination(props: DcaTradePaginationProps): ReactNode {
  const { filtered, trades, offset, current, pages, move } = props
  const count = filtered.length
  const { t } = useLingui()
  return (
    <styledEl.Footer>
      <span>
        {count === trades.length && count > 0
          ? `#${filtered[offset]?.number}–#${filtered[Math.min(offset + PAGE_SIZE, count) - 1]?.number}`
          : `${Math.min(offset + 1, count)}–${Math.min(offset + PAGE_SIZE, count)}`}{' '}
        <Trans>of {count}</Trans>
      </span>
      <styledEl.Pages>
        <button type="button" disabled={current === 1} aria-label={t`Previous page`} onClick={() => move(current - 1)}>
          <ChevronLeft size={17} />
        </button>
        <span>
          {current} / {pages}
        </span>
        <button type="button" disabled={current === pages} aria-label={t`Next page`} onClick={() => move(current + 1)}>
          <ChevronRight size={17} />
        </button>
      </styledEl.Pages>
    </styledEl.Footer>
  )
}
