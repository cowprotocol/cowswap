'use client'

import type { ReactNode } from 'react'

import styles from './AssetStats.module.css'

import { formatUsMarketSession, getTimeZoneCity } from '../lib/formatUsMarketSession'
import { getMinutesToUsMarketChange, isUsMarketOpen } from '../lib/usMarketStatus'

import type { RwaAsset, RwaMarketData, RwaMarketKind, RwaTradingTime } from '../model/types'

import { formatDuration } from '@/shared/lib/format'
import { useIsHydrated } from '@/shared/lib/hydrated'
import { InfoIcon } from '@/shared/ui/icons'
import { RoundedPercent, RoundedUsd } from '@/shared/ui/rounded-value'
import { Tooltip } from '@/shared/ui/tooltip'

interface AssetStatsProps {
  asset: RwaAsset
  market: Pick<RwaMarketData, 'price' | 'change24h'> | null | undefined
  marketKind: RwaMarketKind
  /** Where `market` comes from, e.g. `Ondo`. `null` while unknown */
  provider: string | null
}

export function AssetStats({ asset, market, marketKind, provider }: AssetStatsProps): ReactNode {
  const change = market?.change24h
  const isHydrated = useIsHydrated()
  const changeClassName = change ? (change > 0 ? styles.positive : styles.negative) : ''

  return (
    <div className={styles.stats}>
      <div className={styles.priceRow}>
        <span className={styles.price}>
          <RoundedUsd value={market?.price} />
        </span>
        <span className={styles.change}>
          <span className={changeClassName}>
            <RoundedPercent value={change} />
          </span>
          <span className={styles.period}>24h</span>
          <Tooltip className={styles.reference} content={getPriceHint(asset, marketKind, provider)}>
            · {marketKind === 'stock' ? 'Stock price' : 'Reference price'}
            <InfoIcon />
          </Tooltip>
        </span>
      </div>
      {/* Rendered after hydration, so a page from the ISR cache doesn't show the status of its render time */}
      {market && isHydrated && asset.allowedTradingTime && <MarketStatus tradingTime={asset.allowedTradingTime} />}
    </div>
  )
}

function getPriceHint({ title }: RwaAsset, marketKind: RwaMarketKind, provider: string | null): string {
  const disclaimer = 'Past performance is not indicative of future results.'

  if (marketKind === 'tokenized') {
    return `The price and chart show the tokenized market of ${title} per share, from CoinGecko, across issuers and networks. Token prices and liquidity may differ. ${disclaimer}`
  }

  const source = provider ? `, from ${provider}` : ''

  return `The price and chart show the ${title} share on its exchange${source}, including extended-hours sessions. Token prices may differ from the stock price. ${disclaimer}`
}

function MarketStatus({ tradingTime }: { tradingTime: RwaTradingTime }): ReactNode {
  const now = new Date()
  const open = isUsMarketOpen(tradingTime, now)
  const minutesToChange = getMinutesToUsMarketChange(tradingTime, now)
  const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const localSession = formatUsMarketSession(tradingTime, now, localTimeZone)
  const exchangeCity = getTimeZoneCity(tradingTime.timeZone)
  const isExchangeTimeZone = localTimeZone === tradingTime.timeZone

  return (
    <Tooltip
      className={styles.status}
      content={
        localSession && (
          <>
            US regular session, {localSession.city} time:
            <ul className={styles.sessionList}>
              <li>
                {localSession.regular}
                {!isExchangeTimeZone && ` (${tradingTime.start} – ${tradingTime.end} ${exchangeCity})`}, Mon–Fri in{' '}
                {exchangeCity}, except US market holidays
              </li>
              <li>{localSession.earlyClose} on early-close days</li>
            </ul>
          </>
        )
      }
    >
      <span className={open ? styles.statusOpen : styles.statusClosed}>US market {open ? 'open' : 'closed'}</span>
      {minutesToChange !== null && (
        <span>
          · {open ? 'closes' : 'opens'} in {formatDuration(minutesToChange)}
        </span>
      )}
      <InfoIcon />
    </Tooltip>
  )
}
