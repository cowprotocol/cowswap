import type { ReactNode } from 'react'

import { font, UI } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import { DcaBadge } from './DcaBadge.pure'
import { DcaOpenTrade, type DcaOpenTradeProps } from './DcaOpenTrade.pure'
import { DcaTradeMenu } from './DcaTradeMenu.pure'
import { formatTradeAmount } from './trades/dcaPastTrades.utils'

import type { DcaPastTrade } from './trades/dcaPastTrades.types'

interface DcaTradePreviewProps {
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

const Table = styled.table`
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
  const size = visible.length
  return (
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
        {current && <DcaOpenTrade current={current} sellSymbol={sellSymbol} buySymbol={buySymbol} />}
        {visible.map((trade) => {
          const { number, start, received, sold, fillPrice, surplus, surplusUsd, status } = trade
          return (
            <tr key={number}>
              <td>
                #{number}
                <small>{date.format(start * 1000)}</small>
              </td>
              <td>
                {status === 'skipped' ? (
                  <Trans>Not spent</Trans>
                ) : sold && received ? (
                  <>
                    {formatTradeAmount(sold)} {sellSymbol} → {formatTradeAmount(received)} {buySymbol}
                  </>
                ) : (
                  '—'
                )}
              </td>
              <td>
                {fillPrice ? formatTradeAmount(fillPrice) + ' ' + unit : '—'}
                {surplus && Number(surplus) > 0 && (
                  <small>
                    <Trans>+{surplus}% surplus</Trans>
                    {surplusUsd && ` (+${surplusUsd})`}
                  </small>
                )}
              </td>
              <td>
                {status === 'filled' ? (
                  <DcaBadge tone="success">
                    <Trans>Filled</Trans>
                  </DcaBadge>
                ) : (
                  <DcaBadge tone="warning">
                    <Trans>Skipped</Trans>
                  </DcaBadge>
                )}
              </td>
              <td>
                <DcaTradeMenu trade={trade} />
              </td>
            </tr>
          )
        })}
      </tbody>
      {count > size && (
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
  )
}
