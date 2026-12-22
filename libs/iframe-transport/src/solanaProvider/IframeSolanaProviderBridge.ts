import {
  IframeSolanaProviderEvents,
  iframeSolanaProviderTransport,
  SolanaProviderRequest,
  SolanaProviderRequestPayload,
  SolanaProviderResponse,
} from './solanaProviderEvents'
import {
  SolanaProvider,
  SolanaProviderEvent,
  SolanaProviderEventHandler,
  SolanaProviderMethod,
} from './solanaProviderTypes'

import type { WindowListener } from '../types'

const EVENTS_TO_FORWARD_TO_IFRAME = [SolanaProviderEvent.ACCOUNTS_CHANGED, SolanaProviderEvent.DISCONNECT]

/**
 * Solana counterpart of {@link IframeRpcProviderBridge}: the widget serializes each transaction,
 * posts it up here, and gets the signed bytes back, plus the host wallet's account changes.
 */
export class IframeSolanaProviderBridge {
  private solanaProvider: SolanaProvider | null = null

  /** The host connects asynchronously, so the widget's first `connect` can genuinely beat it. */
  private requestsWaitingForConnection: SolanaProviderRequest[] = []

  private providerEventListeners: Array<{ event: SolanaProviderEvent; handler: SolanaProviderEventHandler }> = []

  private requestListener: WindowListener | null = null

  constructor(
    private iframeWindow: Window,
    private iframeOrigin?: string,
  ) {
    if (typeof window === 'undefined') return

    this.requestListener = iframeSolanaProviderTransport.listenToMessageFromWindow(
      window,
      this.iframeWindow,
      IframeSolanaProviderEvents.SOLANA_PROVIDER_REQUEST,
      this.processRequestFromWindow,
      this.iframeOrigin,
    )
  }

  disconnect(): void {
    if (typeof window === 'undefined') return

    this.detachProviderListeners()
    this.solanaProvider = null

    // Anything still queued can never be answered now; fail it rather than let the widget wait out
    // the request timeout.
    const pending = this.requestsWaitingForConnection
    this.requestsWaitingForConnection = []
    pending.forEach(({ id }) => this.forwardResponseToIframe({ id, error: 'The host wallet was disconnected' }))

    if (this.requestListener) {
      iframeSolanaProviderTransport.stopListeningWindowListener(window, this.requestListener)
    }
  }

  onConnect(newProvider: SolanaProvider): void {
    if (typeof window === 'undefined') return

    this.detachProviderListeners()
    this.solanaProvider = newProvider

    const pendingRequests = this.requestsWaitingForConnection
    this.requestsWaitingForConnection = []
    pendingRequests.forEach((request) => this.processRequest(request))

    if (typeof newProvider.on !== 'function') return

    EVENTS_TO_FORWARD_TO_IFRAME.forEach((event) => {
      const handler: SolanaProviderEventHandler = (accounts) => {
        // `removeListener` is optional, so a host with only `on` keeps calling this after the
        // wallet was given up.
        if (this.solanaProvider !== newProvider) return

        this.onProviderEvent(event, accounts)
      }

      this.providerEventListeners.push({ event, handler })
      newProvider.on?.(event, handler)
    })
  }

  private detachProviderListeners(): void {
    const provider = this.solanaProvider

    if (provider && typeof provider.removeListener === 'function') {
      for (const { event, handler } of this.providerEventListeners) {
        provider.removeListener(event, handler)
      }
    }

    this.providerEventListeners = []
  }

  private processRequestFromWindow = ({ solanaRequest }: SolanaProviderRequestPayload): void => {
    if (!this.solanaProvider) {
      // Only the opening connect waits. A signature has a person waiting on it and a timeout of its
      // own, so by the time a wallet turns up the widget has long given the request up — replaying
      // it then puts a signing prompt in front of someone who cancelled, and the answer comes back
      // to a request that no longer exists.
      if (solanaRequest.method !== SolanaProviderMethod.CONNECT) {
        this.forwardResponseToIframe({ id: solanaRequest.id, error: 'The host wallet is not connected' })
        return
      }

      this.requestsWaitingForConnection.push(solanaRequest)
      return
    }

    this.processRequest(solanaRequest)
  }

  private processRequest(request: SolanaProviderRequest): void {
    const provider = this.solanaProvider

    if (!provider) return

    this.callProvider(provider, request)
      .then((answer) => this.forwardResponseToIframe({ id: request.id, ...answer }))
      .catch((err: unknown) => this.forwardResponseToIframe({ id: request.id, error: stringifyError(err) }))
  }

  private async callProvider(
    provider: SolanaProvider,
    request: SolanaProviderRequest,
  ): Promise<Omit<SolanaProviderResponse, 'id' | 'error'>> {
    const { method, transactions, account } = request

    switch (method) {
      case SolanaProviderMethod.CONNECT: {
        return { accounts: await provider.connect() }
      }

      case SolanaProviderMethod.DISCONNECT: {
        await provider.disconnect()
        return {}
      }

      case SolanaProviderMethod.SIGN_TRANSACTIONS: {
        if (!account) throw new Error('The signing request names no account')
        if (!isTransactionList(transactions)) throw new Error('The signing request carries no transactions')

        return { signedTransactions: await provider.signTransactions(transactions, account) }
      }

      default: {
        throw new Error(`Unknown Solana provider method: ${method}`)
      }
    }
  }

  private onProviderEvent(event: SolanaProviderEvent, accounts: string[]): void {
    iframeSolanaProviderTransport.postMessageToWindow(
      this.iframeWindow,
      IframeSolanaProviderEvents.SOLANA_PROVIDER_ON_EVENT,
      { event, accounts },
      this.iframeOrigin,
    )
  }

  private forwardResponseToIframe(solanaResponse: SolanaProviderResponse): void {
    iframeSolanaProviderTransport.postMessageToWindow(
      this.iframeWindow,
      IframeSolanaProviderEvents.SOLANA_PROVIDER_RESPONSE,
      { solanaResponse },
      this.iframeOrigin,
    )
  }
}

// Structured clone rebuilds a typed array in the receiving realm, so `instanceof` holds across the frame.
function isTransactionList(value: unknown): value is Uint8Array[] {
  return Array.isArray(value) && value.length > 0 && value.every((item) => item instanceof Uint8Array)
}

function stringifyError(err: unknown): string {
  if (typeof err === 'string') return err
  if (err instanceof Error) return err.message

  return 'Unknown Solana provider error'
}
