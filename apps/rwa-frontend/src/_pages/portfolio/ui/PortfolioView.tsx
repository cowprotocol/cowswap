'use client'

import { useAtom, useAtomValue } from 'jotai'
import { type ReactNode, useMemo, useState } from 'react'

import { useConnection } from 'wagmi'

import { BalancesStatus } from './BalancesStatus'
import { HoldingsTable } from './HoldingsTable'
import styles from './Portfolio.module.css'
import { PortfolioActivity } from './PortfolioActivity'
import { PortfolioFilters } from './PortfolioFilters'
import { PortfolioOpenOrders } from './PortfolioOpenOrders'
import { PortfolioSummary } from './PortfolioSummary'

import { isEmptyWallet } from '../lib/holdings'
import { isPortfolioFiltered, NO_PORTFOLIO_FILTER, type PortfolioFilter } from '../lib/portfolioFilter'
import { type PortfolioTab, portfolioTabAtom } from '../model/portfolioTabAtom'
import { type Portfolio, usePortfolio } from '../model/usePortfolio'

import type { RwaAssetSummary } from '@/entities/asset'

import { ConnectButton } from '@/features/connect-wallet'
import { trackEvent } from '@/shared/lib/analytics'
import { formatLocalTime } from '@/shared/lib/format'
import { StatusMessage } from '@/shared/ui/status-message'
import {
  AccountTableSkeleton,
  type AccountTab,
  AccountTabs,
  createTabOpenedAtAtom,
  isWaitingForTabData,
} from '@/widgets/account'

interface PortfolioContentProps {
  owner: string
  assets: RwaAssetSummary[]
}

interface PositionsProps {
  portfolio: Portfolio
  isLoading: boolean
  isWalletEmpty: boolean
  isFiltered: boolean
}

export function PortfolioView({ assets }: { assets: RwaAssetSummary[] }): ReactNode {
  const { address } = useConnection()

  return (
    <div className={styles.page}>
      {address ? <PortfolioContent owner={address} assets={assets} /> : <DisconnectedPortfolio />}
    </div>
  )
}

function DisconnectedPortfolio(): ReactNode {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Portfolio</h1>
          <p className={styles.intro}>
            Your stock token holdings, open orders and activity, across issuers and networks.
          </p>
        </div>
      </header>
      <section className={styles.emptyCard} aria-labelledby="portfolio-connect-title">
        <h2 id="portfolio-connect-title">Connect your wallet to see your portfolio</h2>
        <p>Stock tokens you hold, from any issuer and network, show here with your open orders and activity.</p>
        <ConnectButton variant="secondary" />
      </section>
    </>
  )
}

function PortfolioContent({ owner, assets }: PortfolioContentProps): ReactNode {
  const [activeTab, setActiveTab] = useAtom(portfolioTabAtom)
  const [filter, setFilter] = useState<PortfolioFilter>(NO_PORTFOLIO_FILTER)
  const portfolio = usePortfolio(owner, assets, filter)
  const { filteredHoldings, balancesProgress, orders, activity } = portfolio
  const openedAt = useAtomValue(useMemo(() => createTabOpenedAtAtom(portfolioTabAtom), []))
  const arePositionsLoading = filteredHoldings
    ? balancesProgress.isLoading && (balancesProgress.updatedAt ?? 0) < openedAt
    : !portfolio.balancesError
  const areOrdersLoading = isWaitingForTabData(orders, openedAt)

  const isWalletEmpty = isEmptyWallet(portfolio.holdings, portfolio.failedChainIds)
  const isFiltered = isPortfolioFiltered(filter)
  const isAccountEmpty = isWalletEmpty && !isFiltered && orders.data?.length === 0 && activity.data?.length === 0

  const tabs: AccountTab<PortfolioTab>[] = [
    {
      id: 'positions',
      title: 'Positions',
      count: filteredHoldings?.length || undefined,
      isCountLoading: activeTab === 'positions' && arePositionsLoading,
    },
    {
      id: 'orders',
      title: 'Open orders',
      count: orders.data?.length || undefined,
      isCountLoading: activeTab === 'orders' && areOrdersLoading && orders.isFetching,
    },
    { id: 'activity', title: 'Activity' },
  ]

  return (
    <>
      <PortfolioSummary
        holdings={portfolio.holdings}
        error={portfolio.balancesError}
        failedChainIds={portfolio.failedChainIds}
        arePricesLoading={portfolio.arePricesLoading}
        arePricesDegraded={portfolio.arePricesDegraded}
        arePricesRefreshing={portfolio.arePricesRefreshing}
        pricesUpdatedAt={portfolio.pricesUpdatedAt}
        pricesRetryAt={portfolio.pricesRetryAt}
        onRefreshPrices={portfolio.refreshPrices}
      />
      <AccountTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={(tab) => {
          if (tab === 'positions') portfolio.refreshBalances()
          if (tab === 'orders') portfolio.refreshOrders()
          if (tab === 'activity') portfolio.refreshActivity()
          setActiveTab(tab)
        }}
        toolbar={isAccountEmpty ? undefined : <PortfolioFilters assets={assets} filter={filter} onChange={setFilter} />}
      >
        {activeTab === 'positions' ? (
          <Positions
            portfolio={portfolio}
            isLoading={arePositionsLoading}
            isWalletEmpty={isWalletEmpty}
            isFiltered={isFiltered}
          />
        ) : activeTab === 'orders' ? (
          <PortfolioOpenOrders portfolio={portfolio} isLoading={areOrdersLoading} />
        ) : (
          <PortfolioActivity portfolio={portfolio} openedAt={openedAt} />
        )}
      </AccountTabs>
    </>
  )
}

function Positions({ portfolio, isLoading, isWalletEmpty, isFiltered }: PositionsProps): ReactNode {
  const { filteredHoldings, balancesError, balancesProgress, pricesUpdatedAt } = portfolio

  if (!filteredHoldings) {
    return balancesError ? (
      <StatusMessage>Failed to load balances: {balancesError.message}</StatusMessage>
    ) : (
      <AccountTableSkeleton label="Loading positions" />
    )
  }

  return (
    <>
      {balancesError && <p className={styles.note}>Some balances are unavailable: {balancesError.message}</p>}
      {isLoading ? (
        <AccountTableSkeleton label="Loading positions" />
      ) : (
        <HoldingsTable
          holdings={filteredHoldings}
          getLogoUrl={portfolio.getLogoUrl}
          isWalletEmpty={isWalletEmpty}
          isFiltered={isFiltered}
          arePricesLoading={portfolio.arePricesLoading}
        />
      )}
      <div className={styles.panelNote}>
        {!isLoading && filteredHoldings.length > 0 && pricesUpdatedAt && (
          <p>
            Prices updated <time dateTime={pricesUpdatedAt}>{formatLocalTime(Date.parse(pricesUpdatedAt))}</time>
          </p>
        )}
        <BalancesStatus
          progress={balancesProgress}
          onRefresh={() => {
            portfolio.refreshBalances()
            trackEvent('portfolio_refresh', {})
          }}
        />
      </div>
    </>
  )
}
