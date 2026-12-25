'use client'

import { useAtomValue } from 'jotai'
import type { ReactNode } from 'react'

import { useRemainingSeconds } from '@cowprotocol/common-hooks/useRemainingSeconds'

import styles from './AccountTable.module.css'
import { AccountTableSkeleton } from './AccountTableSkeleton'
import { OrderActionsCell } from './OrderActionsCell'
import { StatusBadge } from './StatusBadge'
import { TokenCell } from './TokenCell'

import {
  formatExactLegPrice,
  formatExactPaidAmount,
  formatExactReceivedAmount,
  formatLegPrice,
  formatPaidAmount,
  formatReceivedAmount,
} from '../lib/formatTradeLeg'
import { formatOrderProgress, formatTwapProgress, getOrderStatusLabel } from '../lib/orderProgress'
import { ORDER_TYPE_LABELS } from '../lib/orderType'
import { getTwapProgress, type TwapProgress, withLoadedPart } from '../lib/twapProgress'
import { openOrdersTableMountAtom } from '../model/accountQueryAtoms'
import { noTwapPartAtom, twapPartQueryAtomFamily } from '../model/twapPartQueryAtoms'
import { useOrderCancellation } from '../model/useCancelOrder'
import { useNow } from '../model/useNow'

import type { OpenOrder } from '../api/openOrders'
import type { RwaTokenSummary } from '@/entities/asset'

import { getExplorerTxUrl } from '@/shared/lib/chain'
import { RoundedValue } from '@/shared/ui/rounded-value'
import { StatusMessage } from '@/shared/ui/status-message'

interface OpenOrderRowProps {
  order: OpenOrder
  logoUrl: string | null
  /** Unix seconds */
  now: number
}

interface OpenOrdersTableProps {
  /** `undefined` while loading */
  orders: OpenOrder[] | undefined
  error: Error | null
  emptyText: string
  getLogoUrl(token: RwaTokenSummary): string | null
}

const NOW_REFRESH_INTERVAL_MS = 30_000

export function OpenOrdersTable({ orders, error, emptyText, getLogoUrl }: OpenOrdersTableProps): ReactNode {
  const now = useNow(NOW_REFRESH_INTERVAL_MS)
  useAtomValue(openOrdersTableMountAtom)

  if (!orders) {
    return error ? (
      <StatusMessage>Failed to load orders: {error.message}</StatusMessage>
    ) : (
      <AccountTableSkeleton label="Loading orders" />
    )
  }

  if (!orders.length) return <StatusMessage>{emptyText}</StatusMessage>

  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.wide}>Stock token / issuer</th>
            <th>Type</th>
            <th className={styles.numeric}>Amount</th>
            <th className={styles.numeric}>Executes at</th>
            <th className={styles.numeric}>Status</th>
            <th className={styles.menuColumn}>
              <span className={styles.visuallyHidden}>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <OpenOrderRow key={order.uid} order={order} logoUrl={getLogoUrl(order.assetToken)} now={now} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

function OpenOrderRow({ order, logoUrl, now }: OpenOrderRowProps): ReactNode {
  const cancellation = useOrderCancellation(order.uid)
  const cancellationUrl =
    cancellation?.status === 'pending' && cancellation.type === 'hard'
      ? getExplorerTxUrl(order.chainId, cancellation.txHash)
      : null
  const twapProgress = useTwapProgress(order)

  return (
    <tr>
      <td>
        <TokenCell token={order.assetToken} logoUrl={logoUrl} />
      </td>
      <td>
        <span className={styles.strong}>{order.side === 'buy' ? 'Buy' : 'Sell'}</span>
        <span className={styles.secondary}>{ORDER_TYPE_LABELS[order.type]}</span>
      </td>
      <td className={styles.numeric}>
        <span className={styles.strong}>
          <RoundedValue exact={formatExactPaidAmount(order)}>{formatPaidAmount(order)}</RoundedValue>
        </span>
        <span className={styles.secondary}>
          for <RoundedValue exact={formatExactReceivedAmount(order)}>{formatReceivedAmount(order)}</RoundedValue>
          {order.twapSchedule && ' per part'}
        </span>
      </td>
      <td className={styles.numeric}>
        <span className={styles.strong}>
          <RoundedValue exact={formatExactLegPrice(order)}>{formatLegPrice(order)}</RoundedValue>
        </span>
      </td>
      <td className={styles.numeric}>
        <StatusBadge tone={order.isCancelling ? 'negative' : 'neutral'}>
          {getOrderStatusLabel(order, twapProgress, now)}
        </StatusBadge>
        <span className={styles.secondary}>
          {cancellationUrl ? (
            <a className={styles.link} href={cancellationUrl} target="_blank" rel="noopener noreferrer">
              View cancellation&nbsp;<span aria-hidden="true">↗</span>
            </a>
          ) : twapProgress ? (
            formatTwapProgress(twapProgress)
          ) : (
            formatOrderProgress(order, now)
          )}
        </span>
      </td>
      <td className={styles.menuColumn}>
        <OrderActionsCell order={order} />
      </td>
    </tr>
  )
}

function useTwapProgress({ uid, chainId, twapSchedule: schedule }: OpenOrder): TwapProgress | null {
  const { data: loadedPart } = useAtomValue(
    schedule ? twapPartQueryAtomFamily({ uid, chainId, schedule }) : noTwapPartAtom,
  )
  const endTime = schedule ? schedule.startTime + schedule.partsCount * schedule.interval : null
  const secondsLeft = useRemainingSeconds(endTime === null ? null : endTime * 1000)

  if (!schedule || endTime === null || secondsLeft === undefined) return null

  const now = endTime - secondsLeft

  return getTwapProgress(withLoadedPart(schedule, loadedPart, now), now)
}
