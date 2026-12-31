import { useState, type ReactNode } from 'react'

import { font, UI } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import { DcaBadge } from './DcaBadge.pure'
import { DcaOpenTrade, type DcaOpenTradeProps } from './DcaOpenTrade.pure'
import { DcaPastTradeRow } from './DcaPastTradeRow.pure'

import { OrdersTablePagination } from '../pure/OrdersTable/Pagination/OrdersTablePagination.pure'
import { ORDERS_TABLE_PAGE_SIZE } from '../state/params/ordersTableParams.constants'

import type { DcaPastTrade } from './trades/dcaPastTrades.types'

interface DcaTradePreviewProps {
  timing: { t: number; span: number }
  scheduled?: number
  first?: number
  numOfParts: number
  partSellAmount: string
  trades: DcaPastTrade[]
  sellSymbol: string
  buySymbol: string
  isCap: boolean
  count?: number
  current?: DcaOpenTradeProps['current']
  onViewPastTrades: () => void
}

const tradeTimeOptions: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'UTC',
  timeZoneName: 'short',
}

const Container = styled.div`
  overflow-x: auto;
`

const Table = styled.table`
  min-width: 650px;
  width: 100%;
  table-layout: fixed;
  ${font('FONT_NORMAL')};
  text-align: left;
  border-collapse: collapse;
  th,
  td {
    box-sizing: border-box;
    padding: 10px 16px;
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
    overflow-wrap: anywhere;
  }
  th,
  small {
    ${font('FONT_SMALL')};
    font-weight: 400;
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }
  th:first-child {
    width: max(186px, 23%);
  }
  th:nth-child(2) {
    width: 30%;
  }
  th:nth-child(3) {
    width: 27%;
  }
  th:last-child,
  tbody td:last-child {
    width: 48px;
    padding-inline: 4px 16px;
  }
  small {
    display: block;
    margin-top: 3px;
  }
  tfoot button {
    float: right;
    border: 0;
    background: transparent;
    padding: 0;
    color: var(${UI.COLOR_PRIMARY_PAPER});
    font-weight: 600;
    cursor: pointer;
  }
  td:nth-child(3) small {
    color: var(${UI.COLOR_SUCCESS});
  }
  tfoot td {
    color: var(${UI.COLOR_TEXT_OPACITY_70});
    border-radius: 0 0 16px 16px;
    background: var(${UI.COLOR_PAPER_DARKER});
  }
`

export function DcaTradePreview(props: DcaTradePreviewProps): ReactNode {
  const { sellSymbol, buySymbol, isCap, current, trades, onViewPastTrades } = props
  const { i18n } = useLingui()
  const date = new Intl.DateTimeFormat(i18n.locale, tradeTimeOptions)
  const unit = isCap ? sellSymbol + '/' + buySymbol : buySymbol + '/' + sellSymbol
  const count = props.count ?? trades.length
  const visible = [...trades].sort((a, b) => b.number - a.number).slice(0, count > 5 ? 3 : 5)
  const { scheduled = 0, partSellAmount } = props
  if (current || scheduled) visible.reverse()
  const [page, setPage] = useState(1)
  const size = visible.length
  const { total, currentPage, upcoming } = getPreviewPage(props, page, size + Number(!!current))
  return (
    <Container>
      <Table>
        <thead>
          <tr>
            <th>
              <Trans>Trade</Trans>
            </th>
            <th>
              <Trans>Amount</Trans>
            </th>
            <th>
              <Trans>Fill price</Trans>
            </th>
            <th>
              <Trans>Status</Trans>
            </th>
            <th />
          </tr>
        </thead>
        <tbody>
          {currentPage === 1 &&
            visible.map((trade) => (
              <DcaPastTradeRow
                key={trade.number}
                trade={trade}
                date={date}
                unit={unit}
                sellSymbol={sellSymbol}
                buySymbol={buySymbol}
              />
            ))}
          {currentPage === 1 && current && (
            <DcaOpenTrade current={current} sellSymbol={sellSymbol} buySymbol={buySymbol} />
          )}
          {upcoming.map(({ number, start }) => {
            return (
              <tr key={number}>
                <td>
                  #{number}
                  <small>{date.format(start * 1000)}</small>
                </td>
                <td>
                  {partSellAmount} {sellSymbol} → {buySymbol}
                </td>
                <td>—</td>
                <td>
                  <DcaBadge>
                    <Trans>Scheduled</Trans>
                  </DcaBadge>
                </td>
                <td />
              </tr>
            )
          })}
        </tbody>
        {currentPage === 1 && count > size && (
          <tfoot>
            <tr>
              <td colSpan={5}>
                {size > 0 && (
                  <Trans>
                    Latest {size} of {count} past trades
                  </Trans>
                )}
                <button type="button" onClick={onViewPastTrades}>
                  <Trans>View all {count} past trades →</Trans>
                </button>
              </td>
            </tr>
          </tfoot>
        )}
      </Table>
      {total > ORDERS_TABLE_PAGE_SIZE && (
        <OrdersTablePagination
          currentPage={currentPage}
          pageSize={ORDERS_TABLE_PAGE_SIZE}
          totalCount={total}
          onPageChange={setPage}
        />
      )}
    </Container>
  )
}

function getPreviewPage(
  props: DcaTradePreviewProps,
  page: number,
  previewSize: number,
): {
  total: number
  currentPage: number
  upcoming: { number: number; start: number }[]
} {
  const { scheduled = 0, first, timing, numOfParts } = props
  const total = previewSize + scheduled
  const currentPage = Math.min(page, Math.ceil(total / ORDERS_TABLE_PAGE_SIZE) || 1)
  const offset = (currentPage - 1) * ORDERS_TABLE_PAGE_SIZE
  const from = Math.max(0, offset - previewSize)
  const to = Math.min(scheduled, offset + ORDERS_TABLE_PAGE_SIZE - previewSize)
  const upcoming = first
    ? Array.from({ length: to - from }, (_, index) => {
        const number = numOfParts - scheduled + from + index + 1
        return { number, start: getTwapPartWindow(first, number - 1, timing).start }
      })
    : []
  return { total, currentPage, upcoming }
}
