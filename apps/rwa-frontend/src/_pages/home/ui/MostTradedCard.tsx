import type { ReactNode } from 'react'

import styles from './MarketOverview.module.css'
import { OverviewAssetRows } from './OverviewAssetRows'

import { TOTAL_VOLUME_HINT } from '../lib/marketDataHint'

import type { RwaMarketOverviewItem } from '@/entities/asset'

import { InfoIcon } from '@/shared/ui/icons'
import { RoundedCompactUsd } from '@/shared/ui/rounded-value'
import { Tooltip } from '@/shared/ui/tooltip'

interface MostTradedCardProps {
  /** `undefined` while loading */
  items: RwaMarketOverviewItem[] | undefined
  degraded: boolean
}

export function MostTradedCard({ items, degraded }: MostTradedCardProps): ReactNode {
  return (
    <section className={styles.card} aria-labelledby="most-traded-title">
      <header className={styles.cardHeader}>
        <span className={styles.cardTitleGroup}>
          <h2 id="most-traded-title" className={styles.cardTitle}>
            Most traded
          </h2>
          <Tooltip className={styles.info} content={TOTAL_VOLUME_HINT}>
            <span role="img" aria-label="About total volume">
              <InfoIcon />
            </span>
          </Tooltip>
        </span>
      </header>
      <p className={styles.cardSubtitle}>24h total volume · DEX volume chart · All networks</p>
      <OverviewAssetRows
        items={items}
        degraded={degraded}
        emptyText="No trades in the last 24 hours"
        tone="neutral"
        renderValue={(item) => <RoundedCompactUsd value={item.volume24h} />}
      />
    </section>
  )
}
