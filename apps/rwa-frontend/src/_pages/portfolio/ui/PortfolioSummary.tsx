'use client'

import { type ReactNode, useEffect, useState } from 'react'

import styles from './Portfolio.module.css'

import { getDegradedPricesNotice, shouldShowPricesNotice } from '../lib/degradedPricesNotice'
import { getPortfolioTotals, type Holding } from '../lib/holdings'
import { getTotalExclusions } from '../lib/totalExclusions'

import { formatExactUsd, formatUsd, isSameFormattedValue } from '@/shared/lib/format'
import { InfoIcon } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'

const VALUATION_HINT = 'Estimated from token market prices. Actual sale proceeds may differ.'

interface PortfolioSummaryProps {
  /** `null` while loading */
  holdings: Holding[] | null
  error: Error | null
  /** Chains whose balances are missing from `holdings` */
  failedChainIds: number[]
  arePricesLoading: boolean
  arePricesDegraded: boolean
  arePricesRefreshing: boolean
  /** ISO 8601, `null` while market data is loading or missing */
  pricesUpdatedAt: string | null
  pricesRetryAt: number | null
  onRefreshPrices(): void
}

export function PortfolioSummary({
  holdings,
  error,
  failedChainIds,
  arePricesLoading,
  arePricesDegraded,
  arePricesRefreshing,
  pricesUpdatedAt,
  pricesRetryAt,
  onRefreshPrices,
}: PortfolioSummaryProps): ReactNode {
  const totals = holdings && getPortfolioTotals(holdings)
  const exclusions = totals && getTotalExclusions(arePricesLoading ? null : totals.unpricedAssets, failedChainIds)
  const isValueLoading = !totals || (arePricesLoading && totals.assets > 0)
  const showDegradedPrices = shouldShowPricesNotice(
    Boolean(totals?.assets),
    arePricesLoading,
    arePricesDegraded,
    pricesUpdatedAt,
  )

  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Portfolio</h1>
        <p className={styles.intro}>
          {totals
            ? `${pluralize(totals.assets, 'asset')} · ${pluralize(totals.tokens, 'stock token')}`
            : error
              ? `Failed to load balances: ${error.message}`
              : 'Loading balances…'}
        </p>
      </div>
      <section className={styles.summary} aria-label="Portfolio value">
        <Tooltip className={styles.valueLabel} content={VALUATION_HINT}>
          Estimated underlying value
          <InfoIcon />
        </Tooltip>
        <p className={styles.total}>
          {isValueLoading ? (
            <span className={styles.skeletonTotal} aria-busy="true" />
          ) : (
            <TotalValue value={totals.value ?? (totals.assets ? null : 0)} />
          )}
        </p>
        {exclusions && (
          <p className={styles.warning} role="status">
            {exclusions}
          </p>
        )}
        <div className={styles.degradedStatus} role="status">
          {showDegradedPrices && (
            <DegradedPricesChip
              hasPricedHoldings={totals?.value != null}
              arePricesRefreshing={arePricesRefreshing}
              pricesRetryAt={pricesRetryAt}
              onRefreshPrices={onRefreshPrices}
            />
          )}
        </div>
      </section>
    </header>
  )
}

function DegradedPricesChip({
  hasPricedHoldings,
  arePricesRefreshing,
  pricesRetryAt,
  onRefreshPrices,
}: {
  hasPricedHoldings: boolean
  arePricesRefreshing: boolean
  pricesRetryAt: number | null
  onRefreshPrices(): void
}): ReactNode {
  const { canRetry: canRetryPrices, now } = useRetryAvailable(pricesRetryAt)
  const notice = getDegradedPricesNotice(hasPricedHoldings, pricesRetryAt, now)

  return (
    <Tooltip className={styles.warningHint} content={notice.hint}>
      <button
        type="button"
        className={styles.warningButton}
        onClick={onRefreshPrices}
        disabled={arePricesRefreshing || !canRetryPrices}
        aria-label={arePricesRefreshing ? 'Retrying prices' : notice.idleAriaLabel}
      >
        {arePricesRefreshing ? 'Retrying prices…' : notice.label}
        <InfoIcon />
      </button>
    </Tooltip>
  )
}

function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

function TotalValue({ value }: { value: number | null }): ReactNode {
  const formatted = formatUsd(value)
  const decimalIndex = formatted.lastIndexOf('.')

  if (value === null || decimalIndex === -1) return formatted

  const exact = formatExactUsd(value)
  const amount = (
    <>
      {formatted.slice(0, decimalIndex)}
      <span className={styles.cents}>{formatted.slice(decimalIndex)}</span>
    </>
  )

  return (
    <>
      ≈&nbsp;
      {isSameFormattedValue(formatted, exact) ? amount : <Tooltip content={exact}>{amount}</Tooltip>}
    </>
  )
}

function useRetryAvailable(retryAt: number | null): { canRetry: boolean; now: number } {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const sampledNow = Date.now()

    setNow(sampledNow)

    if (retryAt === null) return

    const delay = retryAt - sampledNow

    if (delay <= 0) return

    const timeoutId = setTimeout(() => setNow(Math.max(Date.now(), retryAt)), delay)

    return () => clearTimeout(timeoutId)
  }, [retryAt])

  return { canRetry: retryAt === null || retryAt <= now, now }
}
