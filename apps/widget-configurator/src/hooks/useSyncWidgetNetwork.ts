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

  useEffect(() => {
    if (widgetMode === 'standalone' || !isConnected || !walletChainId) return
    // Solana is lent by a separate namespace, so the EVM wallet must not pull the selection back.
    if (isSolanaChain(currentChainIdRef.current)) return

    const walletSupportedChainId = walletChainId as SupportedChainId

    if (!availableChains.includes(walletSupportedChainId)) return

    currentChainIdRef.current = walletSupportedChainId
    setNetworkControlState(walletSupportedChainId)
  }, [availableChains, isConnected, walletChainId, setNetworkControlState, widgetMode])

  useFollowAnArrivingSolanaWallet(
    widgetMode,
    isSolanaEnabled,
    setNetworkControlState,
    currentChainIdRef,
    solanaAddress,
    widgetChainId,
    isConnected,
  )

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
 * A snapshot already adopted means the effect re-ran over something the widget had no part in, and
 * re-applying it would throw away what the host edited since. A buy token on another chain than the
 * reported one is a bridge destination, which the form has no field for — writing that pair back
 * blanks the destination out.
 */
function canAdoptWidgetPair(
  widgetTradeState: WidgetTradeState | undefined,
  lastMirrored: WidgetTradeState | undefined,
): boolean {
  if (!widgetTradeState || widgetTradeState === lastMirrored) return false

  const { buyTokenChainId, chainId } = widgetTradeState

  return buyTokenChainId === undefined || buyTokenChainId === chainId
}

/**
 * Moves the host off Solana once the wallet lending it is gone. The widget offers the chain whether
 * or not a wallet is lent, so nothing inside the iframe would move it — the host has to.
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
  // A copy of what the arriving-wallet hook keeps: each has to see the transition for itself.
  const lastSolanaAddressRef = useRef(solanaAddress)
  const isFirstSyncRef = useRef(true)

  useEffect(() => {
    const hadSolanaWallet = Boolean(lastSolanaAddressRef.current)
    lastSolanaAddressRef.current = solanaAddress
    const isFirstSync = isFirstSyncRef.current
    isFirstSyncRef.current = false

    if (widgetMode === 'standalone' || !isSolanaChain(chainId) || solanaAddress) return
    // An earlier effect this render has already chosen somewhere else, and it saw newer state.
    if (currentChainIdRef.current !== chainId) return
    // With nothing lost, Solana is here because somebody asked for it just now, and reverting takes
    // that request back before the user has seen a prompt. Only a chain left over from a previous
    // session makes no such request — the first run with no report yet.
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
 * A wallet that cannot sign on Solana leaves the widget there with nothing, and dapp mode gives it
 * no connect button of its own. Keyed on the connect, so a Solana chain picked afterwards stays.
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
    // One covering Solana too is carried into it by `useConnectHostWalletForWidgetChain` instead.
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
 * The same for Solana, which has no wallet chain of its own to report. Keyed on the connect, so an
 * EVM chain picked afterwards stays.
 */
function useFollowAnArrivingSolanaWallet(
  widgetMode: WidgetMode,
  isSolanaEnabled: boolean,
  setNetworkControlState: (chainId: SupportedChainId) => void,
  currentChainIdRef: MutableRefObject<SupportedChainId>,
  solanaAddress: string | null | undefined,
  widgetChainId: SupportedChainId | undefined,
  isEvmConnected: boolean,
): void {
  const previousSolanaAddressRef = useRef(solanaAddress)

  useEffect(() => {
    const justConnected = !previousSolanaAddressRef.current && !!solanaAddress
    previousSolanaAddressRef.current = solanaAddress

    if (!justConnected || widgetMode === 'standalone' || !isSolanaEnabled) return
    // An address can also turn up from a carry `useConnectHostWalletForWidgetChain` started for a
    // Solana chain the widget has since left. That carry only runs with an account in the other
    // family, so a widget sitting on an EVM chain the host can already sign for is how a late
    // arrival looks — and moving there would take back the chain the user went to meanwhile. A
    // wallet the user connects through the host's own button finds no such account waiting.
    if (widgetChainId !== undefined && !isSolanaChain(widgetChainId) && isEvmConnected) return

    currentChainIdRef.current = SupportedChainId.SOLANA
    setNetworkControlState(SupportedChainId.SOLANA)
  }, [
    currentChainIdRef,
    isEvmConnected,
    isSolanaEnabled,
    setNetworkControlState,
    solanaAddress,
    widgetChainId,
    widgetMode,
  ])
}

/**
 * Keeps the host's controls on whatever the widget is trading. Without it the next params update
 * pushes the stale selection back into the iframe, throwing away what the user just picked.
 */
function useFollowWidgetTrade(
  chainId: SupportedChainId,
  availableChains: SupportedChainId[],
  widgetMode: WidgetMode,
  setNetworkControlState: (chainId: SupportedChainId, selection?: WidgetTradeSelection) => void,
  currentChainIdRef: MutableRefObject<SupportedChainId>,
  widgetTradeState?: WidgetTradeState,
): void {
  const previousWidgetChainIdRef = useRef<SupportedChainId | undefined>(undefined)
  // `useConnectHostWalletForWidgetChain` keeps one object while the widget keeps reporting the same
  // thing, so identity tells a fresh report from the effect merely running again.
  const lastMirroredTradeStateRef = useRef<WidgetTradeState | undefined>(undefined)
  const widgetChainId = widgetTradeState?.chainId

  useEffect(() => {
    if (widgetMode === 'standalone' || !widgetChainId) return
    // Before the ref below, never after: the chain list arrives with the feature flags, a tick or
    // two after the widget's first report, and recording a chain it cannot hold yet loses the move.
    if (!availableChains.includes(widgetChainId)) return

    const previousWidgetChainId = previousWidgetChainIdRef.current
    previousWidgetChainIdRef.current = widgetChainId

    // The opening report says where the widget came up, not a move it made. Reading it as one hands
    // back the chain the host sent a moment ago, undoing a pick that has not reached the iframe yet.
    // Recorded as handled on the way out, or the next run over the same snapshot — an availability
    // change, say — would take it for a fresh report and write it over a host edit.
    if (previousWidgetChainId === undefined) {
      lastMirroredTradeStateRef.current = widgetTradeState

      return
    }

    if (widgetChainId === chainId) {
      // An arriving wallet runs before this hook and moves the ref without `chainId` catching up
      // until the next render, so mirroring then would put the host back on the chain being left
      // and the two would take turns forever.
      const hostIsWhereItSays = currentChainIdRef.current === chainId
      const widgetStayedPut = previousWidgetChainId === widgetChainId

      if (
        hostIsWhereItSays &&
        widgetStayedPut &&
        canAdoptWidgetPair(widgetTradeState, lastMirroredTradeStateRef.current)
      ) {
        setNetworkControlState(widgetChainId, widgetTradeState)
      }

      lastMirroredTradeStateRef.current = widgetTradeState

      return
    }

    // On a new chain being reported, not on the two merely differing: a move the host made itself
    // must not be undone by the chain the widget named before it.
    if (previousWidgetChainId === widgetChainId) return

    currentChainIdRef.current = widgetChainId
    lastMirroredTradeStateRef.current = widgetTradeState
    // The widget's own pair, not the chain's defaults: the user picked one of these to get here.
    setNetworkControlState(widgetChainId, widgetTradeState)
  }, [availableChains, chainId, widgetChainId, widgetTradeState, setNetworkControlState, widgetMode, currentChainIdRef])
}
