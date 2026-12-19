import { IframeSolanaProviderBridge } from './IframeSolanaProviderBridge'
import { IframeSolanaProviderEvents, iframeSolanaProviderTransport } from './solanaProviderEvents'
import {
  SolanaProvider,
  SolanaProviderEvent,
  SolanaProviderEventHandler,
  SolanaProviderMethod,
} from './solanaProviderTypes'
import { WidgetSolanaProvider } from './WidgetSolanaProvider'

const TRUSTED_ORIGIN = 'https://swap.cow.fi'
const ACCOUNT = 'CoWSoLaNaAcCoUnT11111111111111111111111111'
const TX = Uint8Array.from([1, 2, 3])

/**
 * Both ends live in the same jsdom window, so `postMessage` is re-dispatched with the origin the
 * transport trusts — otherwise every message is rejected before either side sees it.
 */
function bridgeWindowsToEachOther(): () => void {
  const original = window.postMessage.bind(window)

  window.postMessage = ((data: unknown): void => {
    window.dispatchEvent(new MessageEvent('message', { data, origin: TRUSTED_ORIGIN, source: window }))
  }) as typeof window.postMessage

  return () => {
    window.postMessage = original
  }
}

function createHostWallet(overrides: Partial<SolanaProvider> = {}): SolanaProvider {
  const handlers = new Map<SolanaProviderEvent, SolanaProviderEventHandler[]>()

  return {
    connect: jest.fn(async () => [ACCOUNT]),
    disconnect: jest.fn(async () => void 0),
    signTransactions: jest.fn(async (transactions: Uint8Array[]) =>
      transactions.map((tx) => Uint8Array.from([...tx, 0xff])),
    ),
    on(event, handler) {
      handlers.set(event, [...(handlers.get(event) || []), handler])
    },
    removeListener(event, handler) {
      handlers.set(
        event,
        (handlers.get(event) || []).filter((candidate) => candidate !== handler),
      )
    },
    // Exposed for the tests to fire host-side events.
    ...overrides,
    emit: (event: SolanaProviderEvent, accounts: string[]) =>
      (handlers.get(event) || []).forEach((handler) => handler(accounts)),
  } as SolanaProvider & { emit(event: SolanaProviderEvent, accounts: string[]): void }
}

describe('Solana iframe provider', () => {
  let restorePostMessage: () => void
  let bridge: IframeSolanaProviderBridge
  let provider: WidgetSolanaProvider

  beforeEach(() => {
    restorePostMessage = bridgeWindowsToEachOther()
    bridge = new IframeSolanaProviderBridge(window, TRUSTED_ORIGIN)
    provider = new WidgetSolanaProvider({ eventSource: window, eventTarget: window, targetOrigin: TRUSTED_ORIGIN })
  })

  afterEach(() => {
    bridge.disconnect()
    restorePostMessage()
  })

  it.each([
    ['base64 strings, the old wire format', ['AQID']],
    ['no transactions at all', undefined],
    ['an empty batch', []],
  ])('refuses a signing request carrying %s, without asking the wallet', async (_, transactions) => {
    const wallet = createHostWallet()
    const onResponse = jest.fn()

    bridge.onConnect(wallet)
    iframeSolanaProviderTransport.listenToMessageFromWindow(
      window,
      window,
      IframeSolanaProviderEvents.SOLANA_PROVIDER_RESPONSE,
      onResponse,
      TRUSTED_ORIGIN,
    )
    iframeSolanaProviderTransport.postMessageToWindow(
      window,
      IframeSolanaProviderEvents.SOLANA_PROVIDER_REQUEST,
      {
        solanaRequest: { id: 7, method: SolanaProviderMethod.SIGN_TRANSACTIONS, transactions, account: ACCOUNT },
      } as never,
      TRUSTED_ORIGIN,
    )

    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(onResponse).toHaveBeenCalledWith(
      expect.objectContaining({
        solanaResponse: { id: 7, error: 'The signing request carries no transactions' },
      }),
    )
    expect(wallet.signTransactions).not.toHaveBeenCalled()
  })

  it('connects through the host wallet', async () => {
    bridge.onConnect(createHostWallet())

    await expect(provider.connect()).resolves.toEqual([ACCOUNT])
    expect(provider.connectedAccounts).toEqual([ACCOUNT])
  })

  it('round-trips a transaction to the host wallet and back', async () => {
    const wallet = createHostWallet()
    bridge.onConnect(wallet)

    await expect(provider.signTransactions([TX], ACCOUNT)).resolves.toEqual([Uint8Array.from([1, 2, 3, 0xff])])
    // The account travels with the request: the host must not sign with whichever one it holds by
    // the time it gets there.
    expect(wallet.signTransactions).toHaveBeenCalledWith([TX], ACCOUNT)
  })

  it('rejects with the host wallet error instead of hanging', async () => {
    bridge.onConnect(
      createHostWallet({
        signTransactions: jest.fn(async () => {
          throw new Error('User rejected the request')
        }),
      }),
    )

    await expect(provider.signTransactions([TX], ACCOUNT)).rejects.toThrow('User rejected the request')
  })

  it('replays requests that arrived before the host connected its wallet', async () => {
    const pending = provider.connect()

    bridge.onConnect(createHostWallet())

    await expect(pending).resolves.toEqual([ACCOUNT])
  })

  it('forwards the host wallet switching accounts', async () => {
    const wallet = createHostWallet() as SolanaProvider & {
      emit(event: SolanaProviderEvent, accounts: string[]): void
    }
    bridge.onConnect(wallet)
    await provider.connect()

    wallet.emit(SolanaProviderEvent.ACCOUNTS_CHANGED, ['OtherAccount1111111111111111111111111111111'])

    expect(provider.connectedAccounts).toEqual(['OtherAccount1111111111111111111111111111111'])
  })

  it('clears the accounts when the host wallet disconnects', async () => {
    const wallet = createHostWallet() as SolanaProvider & {
      emit(event: SolanaProviderEvent, accounts: string[]): void
    }
    bridge.onConnect(wallet)
    await provider.connect()

    wallet.emit(SolanaProviderEvent.DISCONNECT, [])

    expect(provider.connectedAccounts).toEqual([])
  })

  it('serves again through a fresh bridge after the old one was disconnected', async () => {
    bridge.onConnect(createHostWallet())
    bridge.disconnect()

    const nextWallet = createHostWallet()
    const nextBridge = new IframeSolanaProviderBridge(window, TRUSTED_ORIGIN)
    nextBridge.onConnect(nextWallet)

    await expect(provider.connect()).resolves.toEqual([ACCOUNT])
    expect(nextWallet.connect).toHaveBeenCalled()

    nextBridge.disconnect()
  })

  it('does not let a connect answer restore an account disconnected while it was in flight', async () => {
    let releaseConnect = (): void => void 0
    const wallet = createHostWallet({
      connect: jest.fn(
        async () =>
          new Promise<string[]>((resolve) => {
            releaseConnect = () => resolve([ACCOUNT])
          }),
      ),
    }) as SolanaProvider & { emit(event: SolanaProviderEvent, accounts: string[]): void }

    bridge.onConnect(wallet)

    const connecting = provider.connect()

    // The host drops the wallet before its own connect promise has settled. The event reaches the
    // widget first, because the bridge forwards events as they arrive and answers only after the
    // wallet's promise resolves.
    wallet.emit(SolanaProviderEvent.DISCONNECT, [])
    releaseConnect()

    await expect(connecting).resolves.toEqual([])
    expect(provider.connectedAccounts).toEqual([])
  })

  it('does not let a connect answer survive a disconnect that overtook it', async () => {
    let releaseConnect = (): void => void 0
    const wallet = createHostWallet({
      connect: jest.fn(
        async () =>
          new Promise<string[]>((resolve) => {
            releaseConnect = () => resolve([ACCOUNT])
          }),
      ),
    })

    bridge.onConnect(wallet)

    const connecting = provider.connect()

    // A provider that implements no events has no other way to say the account is gone, so the
    // disconnect is all the widget gets — and the connect it overtook must not undo it.
    await provider.disconnect()
    releaseConnect()

    await expect(connecting).resolves.toEqual([])
    expect(provider.connectedAccounts).toEqual([])
  })

  it('fails a signature asked for before a wallet exists, rather than replaying it later', async () => {
    const signing = provider.signTransactions([TX], ACCOUNT)

    await expect(signing).rejects.toThrow(/not connected/)

    // The host turns up afterwards. The queue is for the opening connect only, so nothing is
    // replayed into the wallet — the person who asked for this signature is long gone.
    const wallet = createHostWallet()
    bridge.onConnect(wallet)
    await provider.connect()

    expect(wallet.signTransactions).not.toHaveBeenCalled()
  })

  it('ignores events from a wallet the host has already given up', async () => {
    // `on` without `removeListener`: a legal host provider, and the one the bridge cannot
    // unsubscribe from — so this subscription outlives the bridge that made it.
    const abandoned = createHostWallet({ removeListener: undefined }) as SolanaProvider & {
      emit(event: SolanaProviderEvent, accounts: string[]): void
    }
    bridge.onConnect(abandoned)
    await provider.connect()

    bridge.disconnect()

    const nextBridge = new IframeSolanaProviderBridge(window, TRUSTED_ORIGIN)
    nextBridge.onConnect(createHostWallet())
    await provider.connect()

    abandoned.emit(SolanaProviderEvent.ACCOUNTS_CHANGED, ['OtherAccount1111111111111111111111111111111'])

    expect(provider.connectedAccounts).toEqual([ACCOUNT])

    nextBridge.disconnect()
  })

  it('stops serving requests once the bridge is disconnected', async () => {
    bridge.onConnect(createHostWallet())
    await provider.connect()

    bridge.disconnect()

    const provider2 = new WidgetSolanaProvider({
      eventSource: window,
      eventTarget: window,
      targetOrigin: TRUSTED_ORIGIN,
      timeoutMilliseconds: 10,
    })

    await expect(provider2.signTransactions([TX], ACCOUNT)).rejects.toThrow(/did not answer/)
  })
})
