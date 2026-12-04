import { useCallback, useRef, useState } from 'react'

import { useConnection } from 'wagmi'

import { isRejectRequestProviderError, normalizeError } from '@cowprotocol/common-utils'
import { isEvmChain, SupportedChainId } from '@cowprotocol/cow-sdk'
import { OnTradeParamsPayload } from '@cowprotocol/events'
import { connectSameWalletForNamespace } from '@cowprotocol/reown-utils'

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
  // The family the widget is on right now, read by an attempt once its await comes back.
  const targetNamespace = useRef<ChainNamespace | null>(null)
  const [widgetTradeState, setWidgetTradeState] = useState<WidgetTradeState | undefined>()

  const onTradeParams = useCallback(
    ({ chainId, sellToken, buyToken }: OnTradeParamsPayload) => {
      if (widgetMode !== 'dapp' || !chainId) return

      const next = toWidgetTradeState(chainId, sellToken, buyToken)

      // Kept identical across the widget's repeated reports: this object drives an effect, and a
      // fresh one on every quote refresh would re-run it a few times a minute.
      setWidgetTradeState((previous) => (isSameTradeState(previous, next) ? previous : next))

      const isEvmTarget = isEvmChain(chainId)
      const namespace: ChainNamespace = isEvmTarget ? 'eip155' : 'solana'

      targetNamespace.current = namespace

      const hasAccountForChain = isEvmTarget ? isEvmConnected : Boolean(solanaAddress)
      const hasAccountInOtherFamily = isEvmTarget ? Boolean(solanaAddress) : isEvmConnected

      if (hasAccountForChain) {
        attemptedNamespace.current = null
        makeNamespaceActive(namespace)
        return
      }

      // Nothing to carry across: the page has no wallet at all, and its own "Connect Wallet" covers
      // that without a modal opening behind the user's back.
      if (!hasAccountInOtherFamily) return

      if (attemptedNamespace.current === namespace) return

      attemptedNamespace.current = namespace

      void connectHostWalletForNamespace(namespace, () => targetNamespace.current === namespace)
    },
    [widgetMode, isEvmConnected, solanaAddress],
  )

  return { onTradeParams, widgetTradeState }
}

async function connectHostWalletForNamespace(namespace: ChainNamespace, isStillTarget: () => boolean): Promise<void> {
  try {
    if (await connectSameWalletForNamespace(namespace)) return
  } catch (err: unknown) {
    // Turning the wallet's prompt down is an answer: offering the wallet list instead ignores it.
    if (isRejectRequestProviderError(normalizeError(err))) return
  }

  // The await above outlives the move that started it: the user can be back on the other family by
  // the time a prompt is answered or a connect fails. Everything below is destructive, so a stale
  // attempt would drop the wallet the widget is signing with right now and open a list for a family
  // it has already left.
  if (!isStillTarget()) return

  // The wallet covers one family only. The host lends the widget one provider per family, so
  // leaving this one connected keeps an address on screen that cannot sign anything the widget now
  // shows. The app confirms this with the user first; the configurator has no modal of its own, so
  // the disconnect goes out unasked and the wallet list below is what replaces it.
  //
  // Deliberately the whole-instance disconnect rather than `ConnectionController.disconnect({
  // namespace })`: that one files the wallet under the *other* namespace in AppKit's
  // `disconnected_connector_ids`, so nothing stops its reconnect sync from picking the wallet
  // straight back up — the site is still authorized, and the namespace comes back within the
  // second. Reaching here means the target family has no account, so the one family that is
  // connected is all there is to drop.
  try {
    await reownAppKit.disconnect()
  } catch (err: unknown) {
    console.error('Could not disconnect the host wallet', normalizeError(err))
  }

  void reownAppKit.open({ view: 'Connect', namespace })
}

function isSameTradeState(a: WidgetTradeState | undefined, b: WidgetTradeState): boolean {
  return a?.chainId === b.chainId && a.sellToken === b.sellToken && a.buyToken === b.buyToken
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
): WidgetTradeState {
  return {
    chainId,
    sellToken: sellToken?.chainId === chainId ? sellToken.address : undefined,
    buyToken: buyToken?.chainId === chainId ? buyToken.address : undefined,
  }
}
