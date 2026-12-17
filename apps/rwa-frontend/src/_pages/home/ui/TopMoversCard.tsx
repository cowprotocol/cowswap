'use client'

import { useAtom } from 'jotai'
import type { ReactNode } from 'react'

import styles from './MarketOverview.module.css'
import { OverviewAssetRows } from './OverviewAssetRows'

import { MARKET_DATA_HINT } from '../lib/marketDataHint'
import { type TopMoversTab, topMoversTabAtom } from '../model/topMoversTabAtom'

import type { RwaMarketOverviewItem } from '@/entities/asset'

import { InfoIcon } from '@/shared/ui/icons'
import { RoundedPercent } from '@/shared/ui/rounded-value'
import { Tooltip } from '@/shared/ui/tooltip'

const TABS: { value: TopMoversTab; label: string; emptyText: string }[] = [
  { value: 'gainers', label: 'Gainers', emptyText: 'No gainers in the last 24 hours' },
  { value: 'losers', label: 'Losers', emptyText: 'No losers in the last 24 hours' },
]

interface TopMoversCardProps {
  /** `undefined` while loading */
  gainers: RwaMarketOverviewItem[] | undefined
  losers: RwaMarketOverviewItem[] | undefined
  degraded: boolean
}

export function TopMoversCard({ gainers, losers, degraded }: TopMoversCardProps): ReactNode {
  const [tab, setTab] = useAtom(topMoversTabAtom)
  const isGainers = tab === 'gainers'

  return (
    <section className={styles.card} aria-labelledby="top-movers-title">
      <header className={styles.cardHeader}>
        <span className={styles.cardTitleGroup}>
          <h2 id="top-movers-title" className={styles.cardTitle}>
            Top movers
          </h2>
          <Tooltip className={styles.info} content={MARKET_DATA_HINT}>
            <span role="img" aria-label="About market data">
              <InfoIcon />
            </span>
          </Tooltip>
        </span>
        <div className={styles.segmented} role="group" aria-label="Top movers list">
          {TABS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={value === tab ? styles.segmentActive : undefined}
              aria-pressed={value === tab}
              onClick={() => setTab(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>
      <p className={styles.cardSubtitle}>Underlying price change · 24h</p>
      <OverviewAssetRows
        items={isGainers ? gainers : losers}
        degraded={degraded}
        emptyText={TABS.find(({ value }) => value === tab)?.emptyText ?? ''}
        tone={isGainers ? 'positive' : 'negative'}
        valueClassName={isGainers ? styles.positive : styles.negative}
        renderValue={(item) => <RoundedPercent value={item.change24h} />}
      />
    </section>
  )
}
