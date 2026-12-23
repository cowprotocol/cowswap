'use client'

import type { ReactNode } from 'react'

import styles from './AccountTable.module.css'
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
import { formatOrderProgress, getOrderStatusLabel } from '../lib/orderProgress'
import { ORDER_TYPE_LABELS } from '../lib/orderType'
import { getTwapProgress, type TwapProgress } from '../lib/twapProgress'
import { useNow } from '../model/useNow'

import type { OpenOrder } from '../api/openOrders'
import type { RwaTokenSummary } from '@/entities/asset'

import { formatDuration } from '@/shared/lib/format'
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
const SKELETON_ROWS = 3

export function OpenOrdersTable({ orders, error, emptyText, getLogoUrl }: OpenOrdersTableProps): ReactNode {
  const now = useNow(NOW_REFRESH_INTERVAL_MS)

  if (!orders) {
    return error ? <StatusMessage>Failed to load orders: {error.message}</StatusMessage> : <OpenOrdersSkeleton />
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

function formatTwapProgress({ part, partsCount, minutesLeft, isLastPart }: TwapProgress): string {
  const label = `Part ${part}/${partsCount}`
  const duration = formatDuration(minutesLeft)

  return isLastPart ? `${label} · ${duration} left` : `${label} in ${duration}`
}

function OpenOrderRow({ order, logoUrl, now }: OpenOrderRowProps): ReactNode {
  const twapProgress = order.twapSchedule ? getTwapProgress(order.twapSchedule, now) : null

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
        <StatusBadge tone="neutral">{getOrderStatusLabel(order, twapProgress, now)}</StatusBadge>
        <span className={styles.secondary}>
          {twapProgress ? formatTwapProgress(twapProgress) : formatOrderProgress(order, now)}
        </span>
      </td>
      <td className={styles.menuColumn}>
        <OrderActionsCell order={order} />
      </td>
    </tr>
  )
}

function OpenOrdersSkeleton(): ReactNode {
  return (
    <div className={styles.skeleton} role="status" aria-label="Loading orders">
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <span key={index} className={styles.skeletonRow} />
      ))}
    </div>
  )
}
