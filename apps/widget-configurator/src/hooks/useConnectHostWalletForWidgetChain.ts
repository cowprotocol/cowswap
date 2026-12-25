import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { useConnection } from 'wagmi'

import { isRejectRequestProviderError, normalizeError } from '@cowprotocol/common-utils'
import { isEvmChain, isSolanaChain, SupportedChainId } from '@cowprotocol/cow-sdk'
import { OnTradeParamsPayload } from '@cowprotocol/events'
import { connectSameWalletForNamespace } from '@cowprotocol/reown-utils'
import { UiOrderType } from '@cowprotocol/types'
import { TradeType } from '@cowprotocol/widget-lib'

import { useAppKitAccount } from '@reown/appkit/react'
import { ChainController } from '@reown/appkit-controllers'

import { WidgetMode } from '../configurator.types'
import {
  BOOT_REPORTS_GRACE_MS,
  checkBootReport,
  recordLeftHostChain,
} from '../utils/stale-boot-reports/staleBootReports.utils'
import { reownAppKit } from '../wagmiConfig'

/** What the widget last reported it is trading, so the host's own controls can mirror it. */
export interface WidgetTradeState {
  chainId: SupportedChainId
  /** Token addresses. The configurator's form fields take an address or a symbol alike. */
  sellToken?: string
  buyToken?: string
  /** Absent for a tab the widget params cannot name, which is what keeps the host off it. */
  tradeType?: TradeType
  /** Where `buyToken` lives. The widget reports the sell chain, so a different one is a bridge. */
  buyTokenChainId?: SupportedChainId
}

// From the function rather than `@reown/appkit-common`, which this app does not depend on directly.
type ChainNamespace = Parameters<typeof connectSameWalletForNamespace>[0]

/**
 * Keeps the host's wallet on the chain family the widget is showing. One lent provider covers one
 * family, and dapp mode gives the widget no connect button, so the host is the only one that can
 * answer. A wallet covering both is carried across; one that is not gets dropped.
 *
 * Hung off `ON_CHANGE_TRADE_PARAMS` rather than anything private to the configurator, because this
 * is the pattern a partner integration needs too.
 */
export function useConnectHostWalletForWidgetChain(
  widgetMode: WidgetMode | undefined,
  /** The chain in the params the host last handed the widget. */
  hostChainId?: SupportedChainId,
): {
  onTradeParams: (payload: OnTradeParamsPayload) => void
  onIframeReady: () => void
  widgetTradeState: WidgetTradeState | undefined
} {
  const { isConnected: isEvmConnected } = useConnection()
  const { address: solanaAddress } = useAppKitAccount({ namespace: 'solana' })
  // The widget re-emits its params on every quote refresh, so without this the same namespace is
  // asked for again every few seconds while a prompt is already on screen.
  const attemptedNamespace = useRef<ChainNamespace | null>(null)
  // A counter rather than the namespace: two attempts for one family are alike by name, and a stale
  // one would pass a name check and prompt again.
  const attemptCounter = useRef(0)
  // The family the widget last reported, so a report can be told from a move.
  const reportedNamespace = useRef<ChainNamespace | null>(null)
  const [widgetTradeState, setWidgetTradeState] = useState<WidgetTradeState | undefined>()
  const { onIframeReady, isStaleBootReport } = useStaleBootReports(hostChainId)

  // Leaving dapp mode stops new reports, but not an attempt already waiting on the wallet — and its
  // fallback is a disconnect, which must not land on a page that has stopped lending anything.
  // The families seen so far go with it: coming back is a new session, not a move the user made.
  useEffect(() => {
    if (widgetMode === 'dapp') return

    attemptedNamespace.current = null
    reportedNamespace.current = null
    attemptCounter.current++
  }, [widgetMode])

  // "Already asked for this family" is only true of the wallet that was asked. A different one
  // deserves its own attempt, or a wallet connected after a drop never gets offered the family the
  // dropped one could not cover.
  useEffect(() => {
    attemptedNamespace.current = null
  }, [isEvmConnected, solanaAddress])

  const followTradeParams = useCallback(
    ({ chainId, sellToken, buyToken, orderType }: OnTradeParamsPayload) => {
      if (widgetMode !== 'dapp' || !chainId) return

      const next = toWidgetTradeState(chainId, sellToken, buyToken, orderType)

      // One object across repeated reports: a fresh one would re-run the effect every quote refresh.
      setWidgetTradeState((previous) => (isSameTradeState(previous, next) ? previous : next))

      const isEvmTarget = isEvmChain(chainId)
      const namespace: ChainNamespace = isEvmTarget ? 'eip155' : 'solana'

      // Before the exits below, so families passed with nothing lent still count as where it was.
      const previousNamespace = reportedNamespace.current
      reportedNamespace.current = namespace

      const hasAccountForChain = isEvmTarget ? isEvmConnected : Boolean(solanaAddress)
      const hasAccountInOtherFamily = isEvmTarget ? Boolean(solanaAddress) : isEvmConnected

      if (hasAccountForChain) {
        attemptedNamespace.current = null
        // The family has an account now, so a prompt still out for it answers a stale question.
        attemptCounter.current++
        makeNamespaceActive(namespace)
        return
      }

      // Nothing to carry across; the page's own "Connect Wallet" covers having no wallet at all.
      if (!hasAccountInOtherFamily) return

      if (attemptedNamespace.current === namespace) return

      attemptedNamespace.current = namespace

      const attemptId = ++attemptCounter.current
      // `null` is the opening report: the widget came up on this family rather than moving to it.
      const movedFamily = previousNamespace !== null && previousNamespace !== namespace

      void connectHostWalletForNamespace(namespace, movedFamily, () => attemptId === attemptCounter.current)
    },
    [widgetMode, isEvmConnected, solanaAddress],
  )

  const onTradeParams = useCallback(
    (payload: OnTradeParamsPayload) => {
      if (payload.chainId && isStaleBootReport(payload.chainId)) return

      followTradeParams(payload)
    },
    [followTradeParams, isStaleBootReport],
  )

  return { onTradeParams, onIframeReady, widgetTradeState }
}

async function connectHostWalletForNamespace(
  namespace: ChainNamespace,
  movedFamily: boolean,
  isStillTarget: () => boolean,
): Promise<void> {
  try {
    if (await connectSameWalletForNamespace(namespace)) return
  } catch (err: unknown) {
    // Turning the wallet's prompt down is an answer: disconnecting anyway ignores it.
    if (isRejectRequestProviderError(normalizeError(err))) return
  }

  // The await outlives the move that started it, and what follows is destructive.
  if (!isStillTarget()) return

  // Only a move the widget made can cost the host its wallet. Params come back on every quote
  // refresh, so a wallet connected while the widget sits on the other family meets a report that
  // predates it, and dropping on that one disconnects what the user just picked.
  if (!movedFamily) return

  // Deliberately no wallet list afterwards: the host owns its own connect UI, which keeps the
  // integrator's contract to one sentence.
  //
  // The whole-instance disconnect rather than `ConnectionController.disconnect({ namespace })`:
  // that one files the wallet under the *other* namespace in `disconnected_connector_ids`, and
  // AppKit's reconnect sync picks it straight back up.
  try {
    await reownAppKit.disconnect()
  } catch (err: unknown) {
    console.error('Could not disconnect the host wallet', normalizeError(err))
  }
}

function isSameTradeState(a: WidgetTradeState | undefined, b: WidgetTradeState): boolean {
  return (
    a?.chainId === b.chainId &&
    a.sellToken === b.sellToken &&
    a.buyToken === b.buyToken &&
    a.buyTokenChainId === b.buyTokenChainId &&
    a.tradeType === b.tradeType
  )
}

/** `UiOrderType.HOOKS` has no counterpart in `tradeType`, so the host leaves the form's tab alone. */
const TRADE_TYPE_BY_ORDER_TYPE: Readonly<Partial<Record<UiOrderType, TradeType>>> = {
  [UiOrderType.SWAP]: TradeType.SWAP,
  [UiOrderType.LIMIT]: TradeType.LIMIT,
  [UiOrderType.TWAP]: TradeType.ADVANCED,
  [UiOrderType.YIELD]: TradeType.YIELD,
}

/**
 * AppKit's account UI reads whichever namespace connected last, so a host holding both families
 * goes on showing the other one's address. State only — this asks the wallet for nothing.
 */
function makeNamespaceActive(namespace: ChainNamespace): void {
  if (ChainController.state.activeChain === namespace) return

  ChainController.setActiveNamespace(namespace)
}

/**
 * The widget reports the sell chain, so a buy token on another one is a bridge destination — except
 * when selling on Solana, which bridges to nothing: there it can only be a token from the family
 * being left, reported mid-move, and handing it back would pin one that cannot resolve.
 */
function toWidgetTradeState(
  chainId: SupportedChainId,
  sellToken: OnTradeParamsPayload['sellToken'],
  buyToken: OnTradeParamsPayload['buyToken'],
  orderType: OnTradeParamsPayload['orderType'],
): WidgetTradeState {
  const keptBuyToken = buyToken?.chainId === chainId || !isSolanaChain(chainId) ? buyToken : undefined

  return {
    chainId,
    sellToken: sellToken?.chainId === chainId ? sellToken.address : undefined,
    buyToken: keptBuyToken?.address,
    buyTokenChainId: keptBuyToken?.chainId,
    tradeType: TRADE_TYPE_BY_ORDER_TYPE[orderType],
  }
}

/** Lifecycle around `checkBootReport`: which chains the host left, and when the widget last booted. */
function useStaleBootReports(hostChainId: SupportedChainId | undefined): {
  onIframeReady: () => void
  isStaleBootReport: (chainId: SupportedChainId) => boolean
} {
  const staleUntil = useRef(0)
  const hostChainIdRef = useRef(hostChainId)
  const leftHostChainIds = useRef<SupportedChainId[]>([])
  const bootChainIds = useRef<SupportedChainId[]>([])

  // Layout, not passive: a passive effect can run after the widget's next message, and a boot report
  // matching the chain the host just left would then close the stale window early.
  useLayoutEffect(() => {
    if (hostChainIdRef.current === hostChainId) return

    leftHostChainIds.current = recordLeftHostChain(leftHostChainIds.current, hostChainIdRef.current)
    hostChainIdRef.current = hostChainId
  }, [hostChainId])

  const onIframeReady = useCallback(() => {
    bootChainIds.current = leftHostChainIds.current
    leftHostChainIds.current = []
    staleUntil.current = Date.now() + BOOT_REPORTS_GRACE_MS
  }, [])

  const isStaleBootReport = useCallback((chainId: SupportedChainId) => {
    const decision = checkBootReport({
      chainId,
      hostChainId: hostChainIdRef.current,
      bootChainIds: bootChainIds.current,
      now: Date.now(),
      staleUntil: staleUntil.current,
    })

    staleUntil.current = decision.staleUntil

    return decision.isStale
  }, [])

  return { onIframeReady, isStaleBootReport }
}
