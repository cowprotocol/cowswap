'use client'

import { atom, useAtom, useAtomValue } from 'jotai'
import { type ReactNode, useEffect, useMemo, useState } from 'react'

import { useConnection } from 'wagmi'

import { AssetAbout } from './AssetAbout'
import styles from './AssetAccount.module.css'
import { AssetNews } from './AssetNews'
import { PositionsTab } from './PositionsTab'
import { RelatedAssets } from './RelatedAssets'
import { StockTokens } from './StockTokens'

import { type AssetAccountTab, assetAccountTabAtomFamily } from '../model/assetAccountTabAtom'

import { assetQueryAtomFamily, type RwaAsset, type RwaRelatedAsset, type RwaTokenSummary } from '@/entities/asset'
import {
  type AccountQueryParams,
  type AccountTab,
  type TabDataState,
  AccountTabs,
  ActivityTable,
  activityQueryAtomFamily,
  awaitedOpenOrderAtom,
  ConnectPrompt,
  isAwaitingOpenOrder,
  isWaitingForActivity,
  isWaitingForTabData,
  OpenOrdersTable,
  openOrdersQueryAtomFamily,
  useAccountBalances,
} from '@/widgets/account'

const noOpenOrdersAtom = atom({ data: undefined, dataUpdatedAt: 0, error: null, errorUpdatedAt: 0, isFetching: false })

const CONNECT_HINTS: Record<Exclude<AssetAccountTab, 'overview'>, string> = {
  positions: 'see your positions',
  orders: 'see your open orders',
  activity: 'see your activity',
}

interface AssetAccountProps {
  asset: RwaAsset
  relatedAssets: RwaRelatedAsset[]
}

interface AssetActivityProps {
  asset: RwaAsset
  params: AccountQueryParams
  openedAt: number
}

interface AssetOpenOrdersProps {
  asset: RwaAsset
  params: AccountQueryParams
  isLoading: boolean
}

export function AssetAccount({ asset, relatedAssets }: AssetAccountProps): ReactNode {
  const { address } = useConnection()
  const [activeTab, setActiveTab] = useAtom(assetAccountTabAtomFamily(asset.ticker))
  // Kept here rather than in the tab so switching tabs doesn't reopen the balance streams
  const balances = useAccountBalances(address, asset.tokens)
  const orders = useOpenOrders(address, asset)
  const isPostedOrderMissing = useIsPostedOrderMissing(address, asset.ticker, orders)
  const [openedAt] = useState(() => Date.now())
  const arePositionsLoading =
    !!address &&
    (balances.isAwaitingFill ||
      (balances.isFetching && balances.readAt < openedAt) ||
      (!balances.positions && !balances.error))
  const areOrdersLoading = isPostedOrderMissing || isWaitingForTabData(orders, openedAt)
  const tabs: AccountTab<AssetAccountTab>[] = [
    { id: 'overview', title: 'Overview' },
    {
      id: 'positions',
      title: 'Your positions',
      count: address ? balances.positions?.length : undefined,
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
    <AccountTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab}>
      {activeTab === 'overview' ? (
        <>
          <StockTokens asset={asset} />
          <div className={styles.overview}>
            <AssetAbout asset={asset} />
            <AssetNews asset={asset} />
            <RelatedAssets assets={relatedAssets} />
          </div>
        </>
      ) : !address ? (
        <ConnectPrompt>Connect your wallet to {CONNECT_HINTS[activeTab]}</ConnectPrompt>
      ) : activeTab === 'positions' ? (
        <PositionsTab asset={asset} balances={balances} isLoading={arePositionsLoading} />
      ) : activeTab === 'orders' ? (
        <AssetOpenOrders
          asset={asset}
          params={{ owner: address, scope: asset.ticker, tokens: asset.tokens }}
          isLoading={areOrdersLoading}
        />
      ) : (
        <AssetActivity
          asset={asset}
          params={{ owner: address, scope: asset.ticker, tokens: asset.tokens }}
          openedAt={openedAt}
        />
      )}
    </AccountTabs>
  )
}

function AssetActivity({ asset, params, openedAt }: AssetActivityProps): ReactNode {
  const activity = useAtomValue(activityQueryAtomFamily(params))
  const { refetch } = activity

  useEffect(() => void refetch({ cancelRefetch: false }), [refetch])

  return (
    <ActivityTable
      activity={isWaitingForActivity(activity, openedAt) ? undefined : activity.data}
      error={activity.isFetching ? null : activity.error}
      emptyText={`You have no ${params.scope} activity yet`}
      getLogoUrl={useTokenLogoUrl(asset)}
    />
  )
}

function AssetOpenOrders({ asset, params, isLoading }: AssetOpenOrdersProps): ReactNode {
  const orders = useAtomValue(openOrdersQueryAtomFamily(params))
  const { refetch } = orders

  useEffect(() => void refetch({ cancelRefetch: false }), [refetch])

  return (
    <OpenOrdersTable
      orders={isLoading ? undefined : orders.data}
      error={orders.isFetching ? null : orders.error}
      emptyText={`You have no open ${params.scope} orders`}
      getLogoUrl={useTokenLogoUrl(asset)}
    />
  )
}

function useIsPostedOrderMissing(address: string | undefined, scope: string, { data }: TabDataState): boolean {
  const awaitedOrder = useAtomValue(awaitedOpenOrderAtom)

  return !!address && !data?.length && isAwaitingOpenOrder(awaitedOrder, { owner: address, scope }, undefined)
}

function useOpenOrders(address: string | undefined, asset: RwaAsset): TabDataState {
  const ordersAtom = useMemo(
    () =>
      address
        ? openOrdersQueryAtomFamily({ owner: address, scope: asset.ticker, tokens: asset.tokens })
        : noOpenOrdersAtom,
    [address, asset.ticker, asset.tokens],
  )

  return useAtomValue(ordersAtom)
}

function useTokenLogoUrl(asset: RwaAsset): (token: RwaTokenSummary) => string | null {
  const market = useAtomValue(assetQueryAtomFamily(asset.ticker)).data?.market

  return (token) => (token.coingeckoId && market?.tokens[token.coingeckoId]?.logoUrl) || asset.logoUrl || null
}
