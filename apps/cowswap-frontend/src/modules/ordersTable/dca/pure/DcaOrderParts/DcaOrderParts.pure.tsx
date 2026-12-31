import { useMemo, useState, type ReactNode } from 'react'

import { LinkStyledButton } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { DcaOpenPartRow } from './DcaOpenPartRow.pure'
import * as styledEl from './DcaOrderParts.styled'
import { DcaPastTradeRow } from './DcaPastTradeRow.pure'
import { DcaScheduledPartRow } from './DcaScheduledPartRow.pure'

import { OrdersTablePagination } from '../../../pure/OrdersTable/Pagination/OrdersTablePagination.pure'
import { ORDERS_TABLE_PAGE_SIZE } from '../../../state/params/ordersTableParams.constants'
import { getPreviewPage, type DcaPartsSchedule } from '../../utils/dcaOrderParts.utils'

import type { DcaOpenPart } from '../../dcaOrder.types'
import type { DcaPastTrade } from '../../dcaPastTrades.types'

interface DcaOrderPartsProps extends DcaPartsSchedule {
  partSellAmount: string
  trades: DcaPastTrade[]
  sellSymbol: string
  buySymbol: string
  isCap: boolean
  count?: number
  current?: DcaOpenPart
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

export function DcaOrderParts(props: DcaOrderPartsProps): ReactNode {
  const { sellSymbol, buySymbol, isCap, current, trades, onViewPastTrades } = props
  const { i18n } = useLingui()
  const date = useMemo(() => new Intl.DateTimeFormat(i18n.locale, tradeTimeOptions), [i18n.locale])
  const unit = isCap ? sellSymbol + '/' + buySymbol : buySymbol + '/' + sellSymbol
  const count = props.count ?? trades.length
  const { scheduled = 0, partSellAmount } = props
  const ascending = Boolean(current || scheduled)
  const visible = useMemo(() => {
    const latest = [...trades].sort((a, b) => b.number - a.number).slice(0, count > 5 ? 3 : 5)
    return ascending ? latest.reverse() : latest
  }, [trades, count, ascending])
  const [page, setPage] = useState(1)
  const size = visible.length
  const { total, currentPage, upcoming } = getPreviewPage(props, page, size + Number(!!current))
  return (
    <styledEl.Container>
      <styledEl.Table>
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
            <DcaOpenPartRow current={current} sellSymbol={sellSymbol} buySymbol={buySymbol} />
          )}
          {upcoming.map((part) => (
            <DcaScheduledPartRow
              key={part.number}
              {...part}
              date={date}
              partSellAmount={partSellAmount}
              sellSymbol={sellSymbol}
              buySymbol={buySymbol}
            />
          ))}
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
                <LinkStyledButton type="button" onClick={onViewPastTrades}>
                  <Trans>View all {count} past trades →</Trans>
                </LinkStyledButton>
              </td>
            </tr>
          </tfoot>
        )}
      </styledEl.Table>
      {total > ORDERS_TABLE_PAGE_SIZE && (
        <OrdersTablePagination
          currentPage={currentPage}
          pageSize={ORDERS_TABLE_PAGE_SIZE}
          totalCount={total}
          onPageChange={setPage}
        />
      )}
    </styledEl.Container>
  )
}
