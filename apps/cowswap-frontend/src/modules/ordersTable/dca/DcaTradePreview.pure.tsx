import type { ReactNode } from 'react'

import { UI } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import { DcaBadge } from './DcaBadge.pure'
import { DcaOpenTrade } from './DcaOpenTrade.pure'
import { formatTradeAmount } from './trades/dcaPastTrades.utils'

import type { DcaPastTrade } from './trades/dcaPastTrades.types'

interface DcaTradePreviewProps {
  trades: DcaPastTrade[]
  sellSymbol: string
  buySymbol: string
  isCap: boolean
  count?: number
  current?: { number: number; until: string; amount: string }
  onViewPastTrades: () => void
  onReceipt?: (id: string) => void
}

const Table = styled.table`
  width: 100%;
  table-layout: fixed;
  font-size: 13px;
  text-align: left;
  border-collapse: collapse;
  th,
  td {
    padding: 12px 16px;
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
    overflow-wrap: anywhere;
  }
  th,
  small {
    font-size: 12px;
    font-weight: 400;
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }
  th:nth-child(2) {
    width: 30%;
  }
  th:nth-child(3) {
    width: 28%;
  }
  small {
    display: block;
    margin-top: 3px;
  }
  button {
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
  tfoot {
    background: var(${UI.COLOR_PAPER_DARKER});
  }
  tfoot button {
    float: right;
  }
`

export function DcaTradePreview(props: DcaTradePreviewProps): ReactNode {
  const { sellSymbol, buySymbol, isCap, current, trades, onReceipt, onViewPastTrades } = props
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
        </tr>
      </thead>
      <tbody>
        {current && <DcaOpenTrade current={current} sellSymbol={sellSymbol} buySymbol={buySymbol} />}
        {visible.map(({ number, start, orderId, received, sold, fillPrice, surplus, status }) => (
          <tr key={number}>
            <td>
              {orderId && onReceipt ? (
                <button type="button" onClick={() => onReceipt(orderId)}>
                  #{number}
                </button>
              ) : (
                <>#{number}</>
              )}
              <small>
                {new Date(start * 1000).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false,
                  timeZone: 'UTC',
                  timeZoneName: 'short',
                })}
              </small>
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
              {surplus && (
                <small>
                  <Trans>+{surplus}% surplus</Trans>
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
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td colSpan={4}>
            {size > 0 && count > size && (
              <Trans>
                Latest {size} of {count} past trades
              </Trans>
            )}
            <button type="button" onClick={onViewPastTrades}>
              <Trans>View past trades →</Trans>
            </button>
          </td>
        </tr>
      </tfoot>
    </Table>
  )
}
