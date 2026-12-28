'use client'

import { useAtomValue, useSetAtom } from 'jotai'
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { useConnection } from 'wagmi'

import { USDC } from '@cowprotocol/common-const/tokens'
import { isSupportedChain } from '@cowprotocol/cow-sdk'
import { type CowWidgetEventListeners } from '@cowprotocol/events'
import { type CowSwapWidgetParams, type EthereumProvider, type TokenInfo } from '@cowprotocol/widget-lib'

import dynamic from 'next/dynamic'

import { TradeBarActions } from './TradeBarActions'
import { TradeTokenSelector } from './TradeTokenSelector'
import styles from './TradeWidget.module.css'

import { getTradeTokensFilters } from '../lib/tradeTokensFilters'
import { getTradingPauseMessage } from '../lib/tradingPause'
import { getStoredTokenAddress } from '../lib/widgetTradeToken'
import { tradeBuyTokenKeyAtom, tradeSellTokenKeyAtom } from '../model/tradeSelectionAtoms'
import { ENABLED_TRADE_TYPES } from '../model/tradeTypeAtom'
import { tradeWidgetHandlerRefAtom } from '../model/tradeWidgetHandlerRefAtom'
import { TRADE_WIDGET_ID } from '../model/useSelectTradeToken'
import { useSwitchWalletToTradeNetwork } from '../model/useSwitchWalletToTradeNetwork'
import { useTradeSelection } from '../model/useTradeSelection'
import { useWidgetOrderAnalytics } from '../model/useWidgetOrderAnalytics'
import { useWidgetOrderEventListeners } from '../model/useWidgetOrderEventListeners'
import { useWidgetParamsTradeType } from '../model/useWidgetParamsTradeType'
import { useWidgetTradeTokenSync } from '../model/useWidgetTradeTokenSync'
import { useWidgetTradeTypeSync } from '../model/useWidgetTradeTypeSync'

import { assetQueryAtomFamily, type RwaAsset, type RwaMarketData, type RwaToken } from '@/entities/asset'
import { APP_CODE, getWidgetBaseUrl } from '@/shared/config'
import { useIsHydrated } from '@/shared/lib/hydrated'
import { useIsDarkTheme } from '@/shared/lib/theme'
import { requiredWalletChainIdAtom, useWalletProvider } from '@/shared/lib/wallet'

const CowSwapWidget = dynamic(() => import('@cowprotocol/widget-react').then((module) => module.CowSwapWidget), {
  ssr: false,
  loading: () => <TradeWidgetSkeleton />,
})

const QUOTE_ASSET_AMOUNT = '1000'
const ASSET_TOKEN_AMOUNT = '1'
// The app is in English only, so the widget must not follow the device language
const WIDGET_LOCALE = 'en-US'

interface TradeWidgetFrameProps {
  widgetParams: CowSwapWidgetParams
  provider: EthereumProvider | undefined
  listeners: CowWidgetEventListeners
}

export function TradeWidget({ asset }: { asset: RwaAsset }): ReactNode {
  const provider = useWalletProvider()
  const { isConnected } = useConnection()
  const isDark = useIsDarkTheme()
  const selection = useTradeSelection(asset)
  const tradeTokenSyncListeners = useWidgetTradeTokenSync(asset, selection)
  const tradeTypeSyncListeners = useWidgetTradeTypeSync()
  const orderAnalyticsListeners = useWidgetOrderAnalytics(asset)
  const orderEventListeners = useWidgetOrderEventListeners(asset)
  const listeners = useMemo(
    () => [...tradeTokenSyncListeners, ...tradeTypeSyncListeners, ...orderAnalyticsListeners, ...orderEventListeners],
    [tradeTokenSyncListeners, tradeTypeSyncListeners, orderAnalyticsListeners, orderEventListeners],
  )
  const assetToken = selection?.assetToken
  const { tradingPause, market } = useAtomValue(assetQueryAtomFamily(asset.ticker)).data ?? {}
  const isHydrated = useIsHydrated()
  const tradingPauseMessage =
    isHydrated && tradingPause?.issuer === assetToken?.issuer ? getTradingPauseMessage(tradingPause, new Date()) : null
  const side = selection?.side
  const sellTokenKey = useAtomValue(tradeSellTokenKeyAtom)
  const buyTokenKey = useAtomValue(tradeBuyTokenKeyAtom)
  useSwitchWalletToTradeNetwork(asset.ticker, selection?.chainId)
  useRequireWalletChainId(selection?.chainId)
  const widgetRef = useRef<HTMLElement>(null)

  const widgetParams = useMemo((): CowSwapWidgetParams | null => {
    if (!assetToken || !side || !isSupportedChain(assetToken.chainId)) return null

    const quoteAsset = USDC[assetToken.chainId].address
    const sell = {
      asset: getStoredTokenAddress(sellTokenKey, assetToken.chainId) ?? quoteAsset,
      amount: QUOTE_ASSET_AMOUNT,
    }
    const buyAsset = getStoredTokenAddress(buyTokenKey, assetToken.chainId) ?? quoteAsset

    return {
      appCode: APP_CODE,
      baseUrl: getWidgetBaseUrl(typeof window === 'undefined' ? undefined : window.location),
      rootStyle: { width: '100%', height: 'var(--dynamicHeight, 640px)' },
      chainId: assetToken.chainId,
      lockChainId: true,
      enabledTradeTypes: [...ENABLED_TRADE_TYPES],
      ...(side === 'buy'
        ? { sell, buy: { asset: assetToken.address } }
        : { sell: { asset: assetToken.address, amount: ASSET_TOKEN_AMOUNT }, buy: { asset: buyAsset } }),
      customTokens: asset.tokens.map((token) => toTokenInfo(token, market)),
      ...getTradeTokensFilters(asset, assetToken, side, isConnected),
      // The filters follow the Buy/Sell toggle above the widget, so the widget can't swap the tokens
      disableSwitchingTokens: true,
      disableFeatureTips: true,
      disableToastMessages: true,
      hideOrdersTable: true,
      standaloneMode: false,
      theme: isDark ? 'dark' : 'light',
      locale: WIDGET_LOCALE,
    }
  }, [asset, assetToken, side, sellTokenKey, buyTokenKey, isConnected, isDark, market])

  if (!widgetParams || !selection) {
    return <p>Trading is not available for {asset.ticker}</p>
  }

  return (
    <section ref={widgetRef} id={TRADE_WIDGET_ID} className={styles.widget}>
      <TradeTokenSelector asset={asset} selection={selection} />
      {tradingPauseMessage && <p className={styles.notice}>{tradingPauseMessage}</p>}
      <TradeWidgetFrame widgetParams={widgetParams} provider={provider} listeners={listeners} />
      <p className={styles.disclaimer}>
        Tokens are issued by independent third parties and may not confer ownership of the underlying shares. Check
        issuer terms and eligibility before trading.
      </p>
      <TradeBarActions ticker={asset.ticker} widgetRef={widgetRef} />
    </section>
  )
}

function toTokenInfo(
  { chainId, address, name, decimals, symbol, coingeckoId }: RwaToken,
  market: RwaMarketData | null | undefined,
): TokenInfo {
  const logoURI = coingeckoId ? market?.tokens[coingeckoId]?.logoUrl : null

  return { chainId, address, name, decimals, symbol, ...(logoURI ? { logoURI } : {}) }
}

const SKELETON_FADE_MS = 350

function TradeWidgetFrame({ widgetParams, provider, listeners }: TradeWidgetFrameProps): ReactNode {
  const params = useWidgetParamsTradeType(widgetParams, provider)
  const widgetHandlerRef = useAtomValue(tradeWidgetHandlerRefAtom)
  const [isWidgetLoading, setIsWidgetLoading] = useState(true)
  const [showSkeleton, setShowSkeleton] = useState(true)
  const onWidgetReady = useCallback(() => setIsWidgetLoading(false), [])

  useEffect(() => {
    if (isWidgetLoading) {
      setShowSkeleton(true)
      return
    }

    const fadeOut = window.setTimeout(() => setShowSkeleton(false), SKELETON_FADE_MS)

    return () => window.clearTimeout(fadeOut)
  }, [isWidgetLoading])

  if (!params) return null

  return (
    <div className={styles.frameContainer}>
      <div className={styles.frame} data-loading={isWidgetLoading || undefined}>
        <CowSwapWidget
          params={params}
          provider={provider}
          listeners={listeners}
          handlerRef={widgetHandlerRef}
          onReady={onWidgetReady}
        />
        {showSkeleton && <TradeWidgetSkeleton overlay />}
      </div>
    </div>
  )
}

function TradeWidgetSkeleton({ overlay = false }: { overlay?: boolean }): ReactNode {
  return (
    <div
      className={overlay ? `${styles.skeleton} ${styles.skeletonOverlay}` : styles.skeleton}
      role="status"
      aria-label="Loading trading widget"
    >
      <div className={styles.skeletonTabs}>
        <span className={`${styles.skeletonBlock} ${styles.skeletonTab}`} />
        <span className={`${styles.skeletonBlock} ${styles.skeletonTab}`} />
      </div>

      <span className={`${styles.skeletonBlock} ${styles.skeletonField}`} />
      <span className={`${styles.skeletonBlock} ${styles.skeletonField}`} />
      <span className={`${styles.skeletonBlock} ${styles.skeletonButton}`} />
    </div>
  )
}

function useRequireWalletChainId(chainId: number | undefined): void {
  const setRequiredChainId = useSetAtom(requiredWalletChainIdAtom)

  useEffect(() => {
    setRequiredChainId(chainId ?? null)

    return () => setRequiredChainId(null)
  }, [chainId, setRequiredChainId])
}
