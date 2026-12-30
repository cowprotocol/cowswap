import { useCallback, useEffect, useRef, useState } from 'react'

import { useWalletClient } from 'wagmi'

import { useAvailableChains, useIsWindowVisible, useLatestRef, usePrevious } from '@cowprotocol/common-hooks'
import { getRawCurrentChainIdFromUrl, isRejectRequestProviderError } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { useSwitchNetwork, useWalletInfo } from '@cowprotocol/wallet'

import { useAppKitProvider } from '@reown/appkit/react'
import { useInjectedWidgetParams, useIsWidgetParamsPending } from 'entities/injectedWidget'

import { useOnSelectNetwork } from 'common/hooks/useOnSelectNetwork'
import { TradeType, useTradeNavigate, useTradeTypeInfoFromUrl } from 'common/modules/tradeNavigation'

import { useForceTradeNavigateFromUrl } from './useForceTradeNavigateFromUrl'
import { useIsUrlChainUnavailable } from './useIsUrlChainUnavailable'
import { useResetStateWithSymbolDuplication } from './useResetStateWithSymbolDuplication'
import { useSetupTradeStateFromUrl } from './useSetupTradeStateFromUrl'

import { useIsAlternativeOrderModalVisible } from '../../state/alternativeOrder'
import { getDefaultTradeRawState, TradeRawState } from '../../types/TradeRawState'
import { useTradeState } from '../useTradeState'

const INITIAL_CHAIN_ID_FROM_URL = getRawCurrentChainIdFromUrl()
const EMPTY_TOKEN_ID = '_'

// TODO: Break down this large function into smaller functions
// eslint-disable-next-line max-lines-per-function
export function useSetupTradeState(enableSellEqBuy = false): void {
  const tradeStateFromUrl = useSetupTradeStateFromUrl()
  const isForceTradeNavigate = useForceTradeNavigateFromUrl()
  const { chainId: providerChainId, account } = useWalletInfo()
  const prevProviderChainId = usePrevious(providerChainId)

  const isWindowVisible = useIsWindowVisible()
  const prevIsWindowVisible = usePrevious(isWindowVisible)
  // TODO M-6 COW-573
  // This flow will be reviewed and updated later, to include a wagmi alternative
  const { data: walletClient } = useWalletClient()
  const { walletProvider: solanaWalletProvider } = useAppKitProvider('solana')
  const hasConnectedProvider = Boolean(walletClient || solanaWalletProvider)
  const tradeNavigate = useTradeNavigate()
  // The wallet can sit on a switch prompt for a long time, so the route and search a navigation
  // issued afterwards builds on must be the ones the user is on by then, not the ones it started from
  const tradeNavigateRef = useLatestRef(tradeNavigate)
  const switchNetwork = useSwitchNetwork()
  const onSelectNetwork = useOnSelectNetwork()
  const { state, updateState } = useTradeState()
  const tradeType = useTradeTypeInfoFromUrl()?.tradeType
  const { lockChainId } = useInjectedWidgetParams()
  const lockChainIdRef = useLatestRef(lockChainId)
  const isWidgetParamsPending = useIsWidgetParamsPending()
  const prevIsWidgetParamsPending = usePrevious(isWidgetParamsPending)

  // When wallet is connected, and user navigates to the URL with a new chainId
  // We must change chainId in provider, and only then change the trade state
  // Since the network changing process takes some time, we have to remember the state from URL
  const rememberedUrlStateRef = useRef<TradeRawState | null>(null)
  const enableSellEqBuyRef = useRef<boolean>(enableSellEqBuy)
  const [isFirstLoad, setIsFirstLoad] = useState(true)

  const isWalletConnected = !!account
  const rawUrlChainId = tradeStateFromUrl?.chainId
  const isUrlChainUnavailable = useIsUrlChainUnavailable(rawUrlChainId)
  const urlChainId = isUrlChainUnavailable ? null : rawUrlChainId
  const availableChains = useAvailableChains()
  const prevTradeStateFromUrl = usePrevious(tradeStateFromUrl)

  const currentChainId = !urlChainId ? prevProviderChainId || providerChainId || SupportedChainId.MAINNET : urlChainId

  const isAlternativeModalVisible = useIsAlternativeOrderModalVisible()
  const isLimitOrderTrade = tradeType === TradeType.LIMIT_ORDER

  /** Resolves to whether the wallet ended up on `targetChainId`. */
  const switchNetworkInWallet = useCallback(
    async (
      targetChainId: SupportedChainId,
      currentProviderChainId: SupportedChainId | null,
      selectNetwork = false,
    ): Promise<boolean> => {
      if (lockChainId || isWidgetParamsPending) return false

      let switched = false

      try {
        if (selectNetwork) {
          switched = await onSelectNetwork(targetChainId)
        } else {
          switched = await switchNetwork(targetChainId)
        }
      } catch (error) {
        // We are ignoring Gnosis safe context error
        // Because it's a normal situation when we are not in Gnosis safe App
        if (error?.name === 'NoSafeContext') return false

        console.error('Network switching error: ', error)

        // If user rejected the network switch, revert the URL to the provider's current chain
        // This ensures URL and wallet stay in sync, and user can try again
        const chainToRevertTo = getChainToRevertToAfterSwitchError(
          error,
          currentProviderChainId,
          lockChainIdRef.current,
        )

        if (chainToRevertTo) {
          tradeNavigate(chainToRevertTo, getDefaultTradeRawState(chainToRevertTo))
        }
      }

      // Clean up rememberedUrlStateRef when network switching is finished
      rememberedUrlStateRef.current = null

      return switched
    },
    [lockChainId, lockChainIdRef, isWidgetParamsPending, switchNetwork, onSelectNetwork, tradeNavigate],
  )

  const navigateAndSwitchNetwork = useCallback(
    async (
      chainId: number | null,
      tradeState: TradeRawState,
      currentProviderChainId: SupportedChainId | null,
    ): Promise<void> => {
      await tradeNavigate(chainId, tradeState)
      await switchNetworkInWallet(chainId || SupportedChainId.MAINNET, currentProviderChainId)
    },
    [tradeNavigate, switchNetworkInWallet],
  )

  const onProviderNetworkChanges = useCallback(() => {
    if (lockChainId || isWidgetParamsPending) return

    const rememberedUrlState = rememberedUrlStateRef.current

    if (rememberedUrlState) {
      rememberedUrlStateRef.current = null

      navigateAndSwitchNetwork(rememberedUrlState.chainId, rememberedUrlState, prevProviderChainId)
    } else {
      // When app loaded with connected wallet
      if (isFirstLoad && isWalletConnected) {
        setIsFirstLoad(false)

        // URL has explicit chainId at load time: ask the wallet to switch to it and keep the URL.
        // Skipping the navigate below avoids overwriting the user-picked chain with the wallet's
        // chain on refresh (e.g. EOA + WalletConnect where the persisted session reports its own chain).
        if (urlChainId && INITIAL_CHAIN_ID_FROM_URL !== null) {
          switchNetworkInWallet(urlChainId, providerChainId)
          return
        }
      }

      navigateAndSwitchNetwork(providerChainId, getDefaultTradeRawState(providerChainId), null)
    }
    // Triggering only when chainId was changed in the provider
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerChainId, prevProviderChainId, isWidgetParamsPending, lockChainId])

  useEffect(() => {
    enableSellEqBuyRef.current = enableSellEqBuy
  }, [enableSellEqBuy])

  /**
   * On URL parameter changes
   *
   * 1. The case, when chainId in URL was changed while wallet is connected (read about it below)
   * 2. When chainId in URL is invalid or unavailable (e.g. Solana in the widget), then redirect to the default chainId
   * 3. When URL contains the same token symbols (USDC/USDC), then redirect to the default state
   * 4. When URL doesn't contain both tokens, then redirect to the default state
   * 5. When only chainId was changed in URL, then redirect to the default state
   *    (unless URL contains forceTradeNavigate flag and at least one token, e.g. the widget sets the same token on another chain)
   * 6. Otherwise, fill the trade state by data from URL
   *
   * *** When chainId in URL was changed while wallet is connected ***
   * Imagine a case:
   *  - user connected a wallet with chainId = 1, URL looks like /1/swap/WETH
   *  - user changed URL to /100/USDC/COW
   *
   * It will require chainId changes in the wallet to 100
   * In case, if user decline network changes, we will have chainId=100 in URL and chainId=1 in wallet
   * It creates some problem due to chainIds mismatch
   *
   * Because of it, in this case we must:
   *  - revert the URL to the previous state (/1/swap/WETH)
   *  - remember the URL changes (/100/USDC/COW)
   *  - apply the URL changes only if user accepted network changes in the wallet
   */
  // TODO: Reduce function complexity by extracting logic
  // eslint-disable-next-line complexity
  useEffect(() => {
    // Do nothing when in alternative modal for limit order routes
    // App should already be loaded by then
    if (isAlternativeModalVisible && isLimitOrderTrade) {
      return
    }
    // Not loaded yet, ignore
    if (!tradeStateFromUrl) {
      return
    }

    if (isUrlChainUnavailable) {
      const fallbackChainId = availableChains.includes(currentChainId) ? currentChainId : SupportedChainId.MAINNET

      navigateAndSwitchNetwork(fallbackChainId, getDefaultTradeRawState(fallbackChainId), prevProviderChainId)
      console.debug('[TRADE STATE]', 'Url contains unavailable chainId, resetting', rawUrlChainId)

      return
    }

    const { inputCurrencyId, outputCurrencyId, chainId, targetChainId } = tradeStateFromUrl
    const providerAndUrlChainIdMismatch = currentChainId !== prevProviderChainId

    const onlyChainIdIsChanged =
      prevTradeStateFromUrl?.inputCurrencyId === inputCurrencyId &&
      prevTradeStateFromUrl?.outputCurrencyId === outputCurrencyId &&
      prevTradeStateFromUrl.chainId !== currentChainId

    const tokensAreEmpty = !inputCurrencyId && !outputCurrencyId

    const sameTokens =
      inputCurrencyId !== EMPTY_TOKEN_ID &&
      (inputCurrencyId || outputCurrencyId) &&
      // Not cross-chain swap
      (!targetChainId || chainId === targetChainId) &&
      inputCurrencyId?.toLowerCase() === outputCurrencyId?.toLowerCase()

    const defaultState = getDefaultTradeRawState(currentChainId)

    if (lockChainId) rememberedUrlStateRef.current = null

    // While network change in progress and only chainId is changed, then do nothing
    if (rememberedUrlStateRef.current && onlyChainIdIsChanged) {
      return
    }

    // Applying of the remembered state after network successfully changed
    if (isWalletConnected && providerAndUrlChainIdMismatch && prevTradeStateFromUrl && !lockChainId) {
      rememberedUrlStateRef.current = tradeStateFromUrl
      updateState?.(tradeStateFromUrl)
      console.debug(
        '[TRADE STATE]',
        'Remembering a new state from URL while changing chainId in provider',
        tradeStateFromUrl,
      )

      return
    }

    const hasTokenInUrl = [inputCurrencyId, outputCurrencyId].some((id) => !!id && id !== EMPTY_TOKEN_ID)
    const shouldResetOnChainChange = onlyChainIdIsChanged && !(isForceTradeNavigate && hasTokenInUrl)

    if ((sameTokens && !enableSellEqBuyRef.current) || tokensAreEmpty || shouldResetOnChainChange) {
      navigateAndSwitchNetwork(currentChainId, defaultState, prevProviderChainId)

      if (sameTokens) {
        console.debug('[TRADE STATE]', 'Url contains invalid tokens, resetting')
      } else if (tokensAreEmpty) {
        console.debug('[TRADE STATE]', 'Url does not contain both tokens, resetting')
      } else if (shouldResetOnChainChange) {
        updateState?.({ ...state, chainId: currentChainId })
        console.debug('[TRADE STATE]', 'Only chainId was changed in URL, resetting')
      }

      return
    }

    updateState?.(tradeStateFromUrl)
    console.debug('[TRADE STATE]', 'Applying a new state from URL', tradeStateFromUrl)

    // Triggering only on changes from URL
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tradeStateFromUrl, tradeType, isAlternativeModalVisible, isLimitOrderTrade, isUrlChainUnavailable])

  /**
   * On:
   *  - chainId in URL changes
   *  - provider changes
   *
   * Note: useEagerlyConnect() changes connectors several times at the beginning
   *
   * 1. When chainId in URL is changed, then set it to the provider
   * 2. If provider's chainId is the same with chainId in URL, then do nothing
   * 3. When the URL state is remembered, then set it's chainId to the provider
   */
  useEffect(() => {
    // When wallet provider is loaded and chainId matches to the URL chainId
    const isProviderChainIdMatchesUrl = providerChainId === urlChainId

    if (isProviderChainIdMatchesUrl) {
      setIsFirstLoad(false)
    }

    // Skip network switching when chainId in URL is not changed
    const isUrlChainIdChanged = Boolean(urlChainId && urlChainId !== prevTradeStateFromUrl?.chainId)

    if (!providerChainId || providerChainId === currentChainId || !isUrlChainIdChanged) return

    const targetChainId = urlChainId ?? rememberedUrlStateRef.current?.chainId ?? currentChainId
    const walletChainId = providerChainId
    const stateBeforeUrlChange = prevTradeStateFromUrl

    switchNetworkInWallet(targetChainId, providerChainId, hasConnectedProvider).then((switched) => {
      // The URL moved to this chain before the wallet was asked — a token picked from another
      // chain's list navigates first — so a wallet that refused leaves the app resolving that
      // chain's tokens against the one it is still on, which renders as an empty form. Carry the
      // state the user had back with the URL rather than this chain's defaults.
      if (
        switched ||
        lockChainIdRef.current ||
        isWidgetParamsPending ||
        getRawCurrentChainIdFromUrl() !== targetChainId
      )
        return

      const stateToRestore =
        stateBeforeUrlChange?.chainId === walletChainId ? stateBeforeUrlChange : getDefaultTradeRawState(walletChainId)

      tradeNavigateRef.current(walletChainId, stateToRestore)
    })

    console.debug('[TRADE STATE]', 'Set chainId to provider', { hasConnectedProvider, urlChainId })
    // Triggering only when chainId in URL is changes, provider is changed or rememberedUrlState is changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasConnectedProvider, urlChainId])

  /**
   * On chainId in provider changes
   *
   * 1. Do nothing, when provider's chainId matches to the chainId from URL, or it's not supported
   * 2. If the URL state was remembered, then put it into URL
   * 3. If it's the first load and wallet is connected, then switch network in the wallet to the chainId from URL
   * 4. Otherwise, navigate to the new chainId with default tokens
   */
  useEffect(() => {
    // Take urlChainId directly from window.location to avoid race conditions
    const urlChainId = getRawCurrentChainIdFromUrl()

    // When we came back to the tab and there is a new chainId in provider
    const providerChangedNetworkWhenWindowInactive =
      isWindowVisible && prevIsWindowVisible !== isWindowVisible && providerChainId !== urlChainId

    const widgetParamsArrived = prevIsWidgetParamsPending === true && !isWidgetParamsPending

    // When wallet provider is not loaded yet, or chainId has not changed
    const noNetworkChanges =
      !providerChainId ||
      providerChainId === urlChainId ||
      (providerChainId === prevProviderChainId && !widgetParamsArrived)

    const shouldSkip = !providerChangedNetworkWhenWindowInactive && noNetworkChanges

    /**
     * Ignore provider network changes till tab is inactive
     * Otherwise, it can go into a network switching loop
     */
    if (!isWindowVisible) return

    if (shouldSkip) return

    onProviderNetworkChanges()

    console.debug('[TRADE STATE]', 'Provider changed chainId', {
      providerChainId,
      urlChanges: rememberedUrlStateRef.current,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWindowVisible, onProviderNetworkChanges])

  /**
   * If user opened a link with some token symbol, and we have more than one token with the same symbol in the listing
   * Then we show alert, reset trade state to default and ask user to select token using UI
   */
  useResetStateWithSymbolDuplication(state || null)
}

function getChainToRevertToAfterSwitchError(
  error: unknown,
  currentProviderChainId: SupportedChainId | null,
  isChainLocked: boolean | undefined,
): SupportedChainId | null {
  if (isChainLocked || !isRejectRequestProviderError(error)) return null

  return currentProviderChainId
}
