import { useCallback, useRef, useState } from 'react'

import { useConnection } from 'wagmi'

import { isRejectRequestProviderError, normalizeError } from '@cowprotocol/common-utils'
import { isEvmChain, SupportedChainId } from '@cowprotocol/cow-sdk'
import { OnTradeParamsPayload } from '@cowprotocol/events'
import { connectSameWalletForNamespace } from '@cowprotocol/reown-utils'
import { UiOrderType } from '@cowprotocol/types'
import { TradeType } from '@cowprotocol/widget-lib'

import { useAppKitAccount } from '@reown/appkit/react'
import { ChainController } from '@reown/appkit-controllers'

import { WidgetMode } from '../configurator.types'
import { reownAppKit } from '../wagmiConfig'

/** What the widget last reported it is trading, so the host's own controls can mirror it. */
export interface WidgetTradeState {
  chainId: SupportedChainId
  /** Token addresses. The configurator's form fields take an address or a symbol alike. */
  sellToken?: string
  buyToken?: string
  /** Absent for a tab the widget params cannot name, which is what keeps the host off it. */
  tradeType?: TradeType
}

// Taken from the function rather than from `@reown/appkit-common`, which this app does not depend
// on directly — the two can never drift apart this way.
type ChainNamespace = Parameters<typeof connectSameWalletForNamespace>[0]

/**
 * Keeps the host's wallet on the chain family the widget is actually showing.
 *
 * In dapp mode the widget owns no wallet: it signs through the provider this page lends it, and one
 * provider covers one family. So a user who picks an Ethereum sell token while this page has only a
 * Solana wallet connected leaves the widget with nothing to sign with, and dapp mode deliberately
 * gives it no connect button of its own — the host is the only one that can answer.
 *
 * A wallet covering both families (Phantom, the MetaMask extension) is carried into the other
 * namespace without disconnecting anything; otherwise this opens the host's own wallet list.
 *
 * This is the pattern a partner integration needs too, which is why it hangs off
 * `ON_CHANGE_TRADE_PARAMS` — a listener every integrator already has — rather than off anything
 * private to the configurator.
 */
export function useConnectHostWalletForWidgetChain(widgetMode: WidgetMode | undefined): {
  onTradeParams: (payload: OnTradeParamsPayload) => void
  widgetTradeState: WidgetTradeState | undefined
} {
  const { isConnected: isEvmConnected } = useConnection()
  const { address: solanaAddress } = useAppKitAccount({ namespace: 'solana' })
  // The widget re-emits its params on every quote refresh, so without this the same namespace would
  // be asked for again every few seconds while a connect prompt is already on screen.
  const attemptedNamespace = useRef<ChainNamespace | null>(null)
  // Identifies the attempt in flight, read by that attempt once its await comes back. A counter
  // rather than the namespace: two attempts for the same family are indistinguishable by name, so
  // a stale one would pass a name check and prompt the user a second time.
  const attemptCounter = useRef(0)
  // The family the widget last reported, so a report can be told from a move.
  const reportedNamespace = useRef<ChainNamespace | null>(null)
  const [widgetTradeState, setWidgetTradeState] = useState<WidgetTradeState | undefined>()

  const onTradeParams = useCallback(
    ({ chainId, sellToken, buyToken, orderType }: OnTradeParamsPayload) => {
      if (widgetMode !== 'dapp' || !chainId) return

      const next = toWidgetTradeState(chainId, sellToken, buyToken, orderType)

      // Kept identical across the widget's repeated reports: this object drives an effect, and a
      // fresh one on every quote refresh would re-run it a few times a minute.
      setWidgetTradeState((previous) => (isSameTradeState(previous, next) ? previous : next))

      const isEvmTarget = isEvmChain(chainId)
      const namespace: ChainNamespace = isEvmTarget ? 'eip155' : 'solana'

      // Recorded before any of the exits below, so the families the widget passed through while the
      // host had nothing to lend still count as where it was.
      const previousNamespace = reportedNamespace.current
      reportedNamespace.current = namespace

      const hasAccountForChain = isEvmTarget ? isEvmConnected : Boolean(solanaAddress)
      const hasAccountInOtherFamily = isEvmTarget ? Boolean(solanaAddress) : isEvmConnected

      if (hasAccountForChain) {
        attemptedNamespace.current = null
        // Bumped here too: the family now has an account, so anything still waiting on a prompt for
        // it is answering a question that has moved on.
        attemptCounter.current++
        makeNamespaceActive(namespace)
        return
      }

      // Nothing to carry across: the page has no wallet at all, and its own "Connect Wallet" covers
      // that without a modal opening behind the user's back.
      if (!hasAccountInOtherFamily) return

      if (attemptedNamespace.current === namespace) return

      attemptedNamespace.current = namespace

      const attemptId = ++attemptCounter.current
      // `null` is the widget's opening report: it came up on this family rather than moving to it,
      // and a host wallet restored alongside it is not an answer to anything the user just did.
      const movedFamily = previousNamespace !== null && previousNamespace !== namespace

      void connectHostWalletForNamespace(namespace, movedFamily, () => attemptId === attemptCounter.current)
    },
    [widgetMode, isEvmConnected, solanaAddress],
  )

  return { onTradeParams, widgetTradeState }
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

  // The await above outlives the move that started it: the user can be somewhere else entirely by
  // the time a prompt is answered or a connect fails. What follows is destructive, so a stale
  // attempt would drop the wallet the widget is signing with right now.
  if (!isStillTarget()) return

  // Only a move the widget made can cost the host its wallet. The widget re-emits its params on
  // every quote refresh, so a wallet connected while it sits on the other family arrives to a
  // report that predates it — and dropping on that one disconnects the wallet the user just picked.
  if (!movedFamily) return

  // The wallet covers one family only, and the host lends the widget one provider per family — so
  // an address that cannot sign what the widget now shows has to go.
  //
  // Deliberately no wallet list afterwards. The host owns its own connect UI, and the contract an
  // integrator has to implement stays one sentence: when the widget moves to a family your wallet
  // cannot sign for, drop it. Opening a picker on the widget's behalf makes the host answer for a
  // flow it did not start, and leaves two wallets per page to reason about instead of one.
  //
  // The whole-instance disconnect rather than `ConnectionController.disconnect({ namespace })`:
  // that one files the wallet under the *other* namespace in AppKit's `disconnected_connector_ids`,
  // so its reconnect sync picks the wallet straight back up within the second. Reaching here means
  // the target family has no account, so the one family that is connected is all there is to drop.
  try {
    await reownAppKit.disconnect()
  } catch (err: unknown) {
    console.error('Could not disconnect the host wallet', normalizeError(err))
  }
}

function isSameTradeState(a: WidgetTradeState | undefined, b: WidgetTradeState): boolean {
  return (
    a?.chainId === b.chainId && a.sellToken === b.sellToken && a.buyToken === b.buyToken && a.tradeType === b.tradeType
  )
}

/**
 * The tab the widget is on, named the way the widget's own params name it.
 *
 * `UiOrderType.HOOKS` has no counterpart: the hooks store is not something `tradeType` can ask for,
 * so it maps to nothing and the host leaves the form's tab alone rather than guessing.
 */
const TRADE_TYPE_BY_ORDER_TYPE: Readonly<Partial<Record<UiOrderType, TradeType>>> = {
  [UiOrderType.SWAP]: TradeType.SWAP,
  [UiOrderType.LIMIT]: TradeType.LIMIT,
  [UiOrderType.TWAP]: TradeType.ADVANCED,
  [UiOrderType.YIELD]: TradeType.YIELD,
}

/**
 * AppKit's account UI reads whichever namespace was connected last, so a host holding a wallet in
 * both families goes on showing the other family's address after the widget moves back. State only:
 * this asks the wallet for nothing.
 */
function makeNamespaceActive(namespace: ChainNamespace): void {
  if (ChainController.state.activeChain === namespace) return

  ChainController.setActiveNamespace(namespace)
}

/**
 * Keeps only the tokens that belong to the chain being reported. The widget emits its params while
 * it is still moving, so one side can still hold the chain it is leaving, and handing that back
 * would pin a token the new chain cannot resolve.
 */
function toWidgetTradeState(
  chainId: SupportedChainId,
  sellToken: OnTradeParamsPayload['sellToken'],
  buyToken: OnTradeParamsPayload['buyToken'],
  orderType: OnTradeParamsPayload['orderType'],
): WidgetTradeState {
  return {
    chainId,
    sellToken: sellToken?.chainId === chainId ? sellToken.address : undefined,
    buyToken: buyToken?.chainId === chainId ? buyToken.address : undefined,
    tradeType: TRADE_TYPE_BY_ORDER_TYPE[orderType],
  }
}
