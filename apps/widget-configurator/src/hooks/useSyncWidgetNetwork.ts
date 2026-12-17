import { type MutableRefObject, useEffect, useRef } from 'react'

import { useConnection, useSwitchChain } from 'wagmi'

import { useAvailableChains } from '@cowprotocol/common-hooks'
import { isSolanaChain, SupportedChainId } from '@cowprotocol/cow-sdk'
import { canSameWalletCoverNamespace } from '@cowprotocol/reown-utils'
import type { TradeType } from '@cowprotocol/widget-lib'

import { WidgetMode } from '../configurator.types'

import type { WidgetTradeState } from './useConnectHostWalletForWidgetChain'

/** What the host adopts from the widget, rather than re-seeding from the chain's defaults. */
export interface WidgetTradeSelection {
  sellToken?: string
  buyToken?: string
  tradeType?: TradeType
}

export function useSyncWidgetNetwork(
  chainId: SupportedChainId,
  setNetworkControlState: (chainId: SupportedChainId, selection?: WidgetTradeSelection) => void,
  widgetMode: WidgetMode,
  isSolanaEnabled: boolean,
  solanaAddress?: string | null,
  widgetTradeState?: WidgetTradeState,
): void {
  const widgetChainId = widgetTradeState?.chainId
  const { chainId: walletChainId, isConnected } = useConnection()
  const { mutate: switchChain } = useSwitchChain()
  const availableChains = useAvailableChains({ excludeSolana: !isSolanaEnabled })
  const walletChainIdRef = useRef(walletChainId)
  const currentChainIdRef = useRef(chainId)
  // eslint-disable-next-line react-hooks/refs
  walletChainIdRef.current = walletChainId
  // eslint-disable-next-line react-hooks/refs
  currentChainIdRef.current = chainId

  // Bind network control to wallet network
  useEffect(() => {
    if (widgetMode === 'standalone' || !isConnected || !walletChainId) return
    // Solana is lent to the widget by a separate namespace, so the EVM wallet must not pull the
    // selection back to its own chain.
    if (isSolanaChain(currentChainIdRef.current)) return

    const walletSupportedChainId = walletChainId as SupportedChainId

    if (!availableChains.includes(walletSupportedChainId)) return

    currentChainIdRef.current = walletSupportedChainId
    setNetworkControlState(walletSupportedChainId)
  }, [availableChains, isConnected, walletChainId, setNetworkControlState, widgetMode])

  useFollowAnArrivingSolanaWallet(widgetMode, isSolanaEnabled, setNetworkControlState, currentChainIdRef, solanaAddress)

  useFollowAnArrivingEvmWallet(
    chainId,
    availableChains,
    widgetMode,
    setNetworkControlState,
    currentChainIdRef,
    solanaAddress,
  )

  useFallbackFromSolanaWithoutAWallet(
    chainId,
    availableChains,
    widgetMode,
    setNetworkControlState,
    currentChainIdRef,
    solanaAddress,
    widgetChainId,
  )

  useFallbackFromUnavailableChain(chainId, availableChains, widgetMode, setNetworkControlState)

  useFollowWidgetTrade(
    chainId,
    availableChains,
    widgetMode,
    setNetworkControlState,
    currentChainIdRef,
    widgetTradeState,
  )

  // Send a request to switch network when user changes network in the configurator
  useEffect(() => {
    if (
      !switchChain ||
      !isConnected ||
      widgetMode === 'standalone' ||
      isSolanaChain(chainId) ||
      !availableChains.includes(chainId) ||
      walletChainIdRef.current === chainId ||
      currentChainIdRef.current === walletChainIdRef.current
    )
      return

    switchChain({ chainId })
  }, [availableChains, chainId, isConnected, switchChain, setNetworkControlState, widgetMode])
}

/**
 * Moves the host off Solana once the wallet lending it is gone.
 *
 * The widget offers Solana whether or not a wallet is lent, so losing the host's Solana wallet no
 * longer makes the chain unavailable inside the iframe — nothing there would move the widget off a
 * chain it can no longer sign for. The host has to do it.
 */
function useFallbackFromSolanaWithoutAWallet(
  chainId: SupportedChainId,
  availableChains: SupportedChainId[],
  widgetMode: WidgetMode,
  setNetworkControlState: (chainId: SupportedChainId) => void,
  currentChainIdRef: MutableRefObject<SupportedChainId>,
  solanaAddress?: string | null,
  widgetChainId?: SupportedChainId,
): void {
  const { chainId: walletChainId, isConnected } = useConnection()
  // The address as this hook last saw it. A copy of what the arriving-wallet hook keeps, not a
  // duplicate: each has to see the transition for itself, and whichever ran first would otherwise
  // consume it for both.
  const lastSolanaAddressRef = useRef(solanaAddress)
  const isFirstSyncRef = useRef(true)

  // The widget now offers Solana whether or not a wallet is lent, so losing the host's Solana wallet
  // no longer makes the chain unavailable inside the iframe — nothing there would move the widget off
  // a chain it can no longer sign for. The host has to do it.
  useEffect(() => {
    const hadSolanaWallet = Boolean(lastSolanaAddressRef.current)
    lastSolanaAddressRef.current = solanaAddress
    const isFirstSync = isFirstSyncRef.current
    isFirstSyncRef.current = false

    if (widgetMode === 'standalone' || !isSolanaChain(chainId) || solanaAddress) return
    // An earlier effect this render has already chosen somewhere else, and it saw newer state.
    if (currentChainIdRef.current !== chainId) return
    // Nothing was lost, so there is no wallet to chase away from: Solana is here because somebody
    // asked for it just now, either the widget (`widgetChainId` agrees) or the user through the
    // network control (it does not, because the widget's report lags a pick). Both are answered by
    // getting a wallet, and reverting the selection takes the request back before the user has even
    // seen the prompt.
    //
    // A chain left over from a previous session makes no such request, and that is what the first
    // run with no report yet means. Later runs are a live pick, however quiet the widget still is —
    // the network control stays enabled throughout, so the user can reach Solana before the iframe
    // has said anything at all.
    if (!hadSolanaWallet && !(isFirstSync && widgetChainId === undefined)) return

    const walletSupportedChainId = walletChainId as SupportedChainId
    const fallbackChainId =
      isConnected && availableChains.includes(walletSupportedChainId)
        ? walletSupportedChainId
        : SupportedChainId.MAINNET

    currentChainIdRef.current = fallbackChainId
    setNetworkControlState(fallbackChainId)
  }, [
    availableChains,
    chainId,
    currentChainIdRef,
    isConnected,
    setNetworkControlState,
    solanaAddress,
    walletChainId,
    widgetChainId,
    widgetMode,
  ])
}

/** Persisted configurator state may still hold a chain that is no longer available (e.g. Solana). */
function useFallbackFromUnavailableChain(
  chainId: SupportedChainId,
  availableChains: SupportedChainId[],
  widgetMode: WidgetMode,
  setNetworkControlState: (chainId: SupportedChainId) => void,
): void {
  const { chainId: walletChainId, isConnected } = useConnection()

  useEffect(() => {
    if (availableChains.includes(chainId)) return

    const walletSupportedChainId = walletChainId as SupportedChainId
    const isWalletChainAvailable =
      widgetMode === 'dapp' && isConnected && availableChains.includes(walletSupportedChainId)

    setNetworkControlState(isWalletChainAvailable ? walletSupportedChainId : SupportedChainId.MAINNET)
  }, [availableChains, chainId, isConnected, walletChainId, setNetworkControlState, widgetMode])
}

/**
 * Counterpart of the Solana connect in `useSyncWidgetNetwork`, the other way round.
 *
 * A wallet that cannot sign on Solana leaves a widget sitting there with nothing to trade through,
 * and dapp mode gives the widget no connect button of its own — so the host is the only one that
 * can move it. Keyed on the connect itself rather than on staying connected, so a Solana chain
 * picked afterwards is not pulled back.
 */
function useFollowAnArrivingEvmWallet(
  chainId: SupportedChainId,
  availableChains: SupportedChainId[],
  widgetMode: WidgetMode,
  setNetworkControlState: (chainId: SupportedChainId) => void,
  currentChainIdRef: MutableRefObject<SupportedChainId>,
  solanaAddress?: string | null,
): void {
  const { chainId: walletChainId, isConnected } = useConnection()
  const previousEvmReadyRef = useRef(isConnected && Boolean(walletChainId))

  useEffect(() => {
    const isEvmReady = isConnected && Boolean(walletChainId)
    const justConnected = !previousEvmReadyRef.current && isEvmReady

    previousEvmReadyRef.current = isEvmReady

    if (!justConnected || widgetMode === 'standalone' || solanaAddress || !isSolanaChain(chainId)) return
    // A wallet covering Solana as well is carried into it by `useConnectHostWalletForWidgetChain`
    // instead, so moving the widget off Solana would take away a chain this page can in fact sign on.
    if (canSameWalletCoverNamespace('solana')) return

    const walletSupportedChainId = walletChainId as SupportedChainId
    // AppKit lets a wallet stay on a chain this app does not offer, and the connect is the only
    // edge this hook gets: returning here would leave the widget on Solana for good, with no Solana
    // wallet and no second chance, since switching that wallet afterwards is not another arrival.
    const targetChainId = availableChains.includes(walletSupportedChainId)
      ? walletSupportedChainId
      : SupportedChainId.MAINNET

    currentChainIdRef.current = targetChainId
    setNetworkControlState(targetChainId)
  }, [
    availableChains,
    chainId,
    currentChainIdRef,
    isConnected,
    setNetworkControlState,
    solanaAddress,
    walletChainId,
    widgetMode,
  ])
}

/**
 * Moves the widget to Solana when a Solana wallet turns up, the namespace having no wallet chain of
 * its own to report. Keyed on the connect itself rather than on staying connected, so picking an EVM
 * chain afterwards is not pulled back to Solana.
 */
function useFollowAnArrivingSolanaWallet(
  widgetMode: WidgetMode,
  isSolanaEnabled: boolean,
  setNetworkControlState: (chainId: SupportedChainId) => void,
  currentChainIdRef: MutableRefObject<SupportedChainId>,
  solanaAddress?: string | null,
): void {
  const previousSolanaAddressRef = useRef(solanaAddress)

  useEffect(() => {
    const justConnected = !previousSolanaAddressRef.current && !!solanaAddress
    previousSolanaAddressRef.current = solanaAddress

    if (!justConnected || widgetMode === 'standalone' || !isSolanaEnabled) return

    currentChainIdRef.current = SupportedChainId.SOLANA
    setNetworkControlState(SupportedChainId.SOLANA)
  }, [solanaAddress, widgetMode, isSolanaEnabled, setNetworkControlState, currentChainIdRef])
}

/**
 * Keeps the host's controls on whatever the widget is actually trading.
 *
 * The widget moves itself when the user picks a sell token on another chain, and the host has to
 * follow: otherwise the next params update pushes the stale chain back into the iframe, which
 * navigates the widget back and throws away the token the user just picked. The same goes for a
 * token picked without leaving the chain — a stale pair is pushed back just as readily.
 */
function useFollowWidgetTrade(
  chainId: SupportedChainId,
  availableChains: SupportedChainId[],
  widgetMode: WidgetMode,
  setNetworkControlState: (chainId: SupportedChainId, selection?: WidgetTradeSelection) => void,
  currentChainIdRef: MutableRefObject<SupportedChainId>,
  widgetTradeState?: WidgetTradeState,
): void {
  // The last chain this hook saw the widget on — nothing, until one arrives.
  const previousWidgetChainIdRef = useRef<SupportedChainId | undefined>(undefined)
  // The snapshot this hook last handed to the host. `useConnectHostWalletForWidgetChain` keeps one
  // object for as long as the widget keeps reporting the same thing, so identity is what tells a
  // fresh report from the effect merely running again.
  const lastMirroredTradeStateRef = useRef<WidgetTradeState | undefined>(undefined)
  const widgetChainId = widgetTradeState?.chainId

  useEffect(() => {
    if (widgetMode === 'standalone' || !widgetChainId) return
    // Before the ref below, never after: the available chains arrive with the feature flags, a tick
    // or two after the widget's first report. Recording a chain this list cannot hold yet would
    // count it as already handled, and the move would be lost for good once the list caught up.
    if (!availableChains.includes(widgetChainId)) return

    const previousWidgetChainId = previousWidgetChainIdRef.current
    previousWidgetChainIdRef.current = widgetChainId

    // The widget's opening report says where it came up, which is not a move it made. Reading it as
    // one hands the host back the chain it sent the widget a moment ago, undoing a pick of its own
    // that has not reached the iframe yet — the Solana wallet just connected being the case that
    // bites, and a race, since the two orders differ only by which message lands first.
    if (previousWidgetChainId === undefined) return

    if (widgetChainId === chainId) {
      // Mirrored only once the widget has reported this chain before, for the same reason — and only
      // while nothing else has moved the host this render. An arriving wallet runs before this hook
      // and sets the ref without `chainId` catching up until the next one, so a snapshot taken from
      // the chain being left would put the host straight back on it, and the widget's next report
      // would bring it here again: the two take turns and neither settles.
      // And only for a report the host has not already adopted: the effect re-runs on things the
      // widget had no part in — the available chains arriving, the user toggling Solana — and
      // re-applying the same snapshot then throws away whatever the host has edited since.
      const isFreshReport = widgetTradeState !== lastMirroredTradeStateRef.current

      if (previousWidgetChainId === widgetChainId && currentChainIdRef.current === chainId && isFreshReport) {
        lastMirroredTradeStateRef.current = widgetTradeState
        setNetworkControlState(widgetChainId, widgetTradeState)
      }

      return
    }

    // Keyed on the widget reporting a new chain rather than on the two merely differing, so that a
    // move the host makes on its own — connecting a Solana wallet — is not undone by the chain the
    // widget named before it.
    if (previousWidgetChainId === widgetChainId) return

    currentChainIdRef.current = widgetChainId
    lastMirroredTradeStateRef.current = widgetTradeState
    // With the widget's own tokens, not the new chain's defaults: the user picked one of these to
    // get here, and the previous pair belongs to the chain being left, so neither survives a reset.
    setNetworkControlState(widgetChainId, widgetTradeState)
  }, [availableChains, chainId, widgetChainId, widgetTradeState, setNetworkControlState, widgetMode, currentChainIdRef])
}
