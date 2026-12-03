import { toHex, type Hex } from 'viem'

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { expect, test as base, type BrowserContext, type Page } from '@playwright/test'

import { sharedFixtures, type SharedFixtures } from './shared'

import { getWalletInfo, injectedShim, type WalletBrand, type WalletInfo } from '../mockWallet/injectedShim'
import { seedAutoConnect } from '../mockWallet/seedAutoConnect'
import { seedSolanaAutoConnect } from '../mockWallet/seedSolanaAutoConnect'
import { E2E_SOLANA_WALLET_INFO, solanaStandardShim } from '../mockWallet/solanaStandardShim'
import {
  createSolanaWalletEngine,
  type SolanaSignCallRecord,
  type SolanaWalletEngine,
} from '../mockWallet/solanaWalletEngine'
import { createWalletEngine, type RpcCallRecord, type RpcStub, type WalletEngine } from '../mockWallet/walletEngine'

const SOLANA_CAIP_NETWORK_ID = 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp'

export interface MockWalletApi {
  readonly address: string
  readonly solanaAddress: string
  openApp(opts: { chainId: SupportedChainId; sell?: string; buy?: string }): Promise<void>
  switchChain(chainId: SupportedChainId): Promise<void>
  /**
   * `walletName` picks the row in AppKit's wallet list; `namespace` answers the "Select Chain"
   * step AppKit only shows for a wallet registered in more than one namespace.
   */
  connectViaModal(opts?: { walletName?: string; namespace?: 'eip155' | 'solana' }): Promise<void>
  stubRpc(method: string, handler: RpcStub | unknown): void
  restoreRpc(method: string): void
  rpcCalls(method?: string): RpcCallRecord[]
  /** Drops the Solana account the way a user disconnecting inside their extension would. */
  disconnectSolanaInWallet(): Promise<void>
  /** Empty unless `solanaWalletSecretKey` gave the wallet a key to sign with. */
  solanaSignCalls(): SolanaSignCallRecord[]
}

/**
 * Which chain families the mock wallet covers — the thing AppKit inspects when the app asks
 * whether the connected wallet can sign on the family it is switching to.
 *
 * - `eip155`: an EVM-only wallet (Rabby-shaped), announced over EIP-6963.
 * - `solana`: a Solana-only wallet (Squads-shaped), registered over the Wallet Standard.
 * - `both`: one wallet registering in both namespaces under a single name, which is what makes
 *   AppKit merge them into one multi-chain connector (Phantom-shaped).
 */
export type MockWalletNamespaces = 'eip155' | 'solana' | 'both'

interface MockWalletFixtures extends SharedFixtures {
  wallet: MockWalletApi
}

interface MockWalletOptions {
  mockWalletKey: Hex | undefined
  // When false, the fixture does not pre-seed reconnect state — the app boots
  // disconnected and specs drive `wallet.connectViaModal()` themselves.
  mockWalletAutoConnect: boolean
  mockWalletNamespaces: MockWalletNamespaces
  /**
   * Which wallet the mock presents itself as. `metamask` gives it MetaMask's EIP-6963 `rdns` and
   * name, which is what `connectSameWalletForNamespace` matches to decide whether MetaMask can
   * carry its connection into the other chain family.
   */
  mockWalletBrand: WalletBrand
  /**
   * A 64-byte ed25519 secret key (base58 or JSON array) that makes the Solana half sign for real.
   * Without one it registers `E2E_SOLANA_WALLET_INFO`'s fixed bytes and refuses to sign, which is
   * all the switching tests need.
   */
  solanaWalletSecretKey: string | undefined
  /**
   * Register the wallet in the top window only. The widget's dapp mode is only itself when the
   * wallet lives in the host page: registering inside the iframe too would let the widget connect
   * directly and pass a test the real lending path would fail.
   */
  mockWalletTopWindowOnly: boolean
  /**
   * Which namespace boots already connected. Defaults to the EVM one when the wallet has it, since
   * that is what most specs want. A dual-namespace wallet connected on Solana only is the shape a
   * Phantom user arrives in, and the one the widget's dapp mode keeps getting wrong.
   */
  mockWalletAutoConnectNamespace: 'eip155' | 'solana' | undefined
}

function createMockWalletApi(
  engine: WalletEngine,
  page: Page,
  context: BrowserContext,
  opts: { hasEvm: boolean; isBootingConnected: boolean; walletInfo: WalletInfo; solanaEngine?: SolanaWalletEngine },
): MockWalletApi {
  return {
    get address() {
      return engine.address
    },
    get solanaAddress() {
      return opts.solanaEngine?.address ?? E2E_SOLANA_WALLET_INFO.address
    },
    async openApp({ chainId, sell = '', buy = '' }) {
      engine.setChainId(chainId)
      // `setChainId`'s `chainChanged` emit targets the page that's about to be discarded by the
      // `goto` below — it's lost, not just delayed, so the fresh document must never rely on it.
      // Every `addInitScript` call re-seeds `window.ethereum` with a snapshot of `chainIdHex` taken
      // at registration time (`injectedShim`'s `cfg` is frozen, not a live reference to `engine`),
      // so the ORIGINAL registration in the `wallet` fixture below — always Sepolia — is what a
      // fresh navigation actually sees unless re-registered here with the real target chain first.
      if (opts.hasEvm) {
        await context.addInitScript(injectedShim, {
          ...opts.walletInfo,
          address: engine.address,
          chainIdHex: toHex(chainId),
        })
      }
      await page.goto(`/#/${chainId}/swap/${sell}/${buy}`, { waitUntil: 'domcontentloaded' })
      // Nothing to wait for when the app is meant to boot disconnected — the spec connects itself.
      if (opts.isBootingConnected) await page.locator('#web3-status-connected').waitFor()
    },
    async switchChain(chainId) {
      engine.setChainId(chainId)
      // Same staleness risk as `openApp` for whatever navigation comes next (e.g. a later
      // `page.reload()`), even though the live `chainChanged` emit above already updates the
      // currently-loaded document correctly.
      if (opts.hasEvm) {
        await context.addInitScript(injectedShim, {
          ...opts.walletInfo,
          address: engine.address,
          chainIdHex: toHex(chainId),
        })
      }
    },
    async connectViaModal({ walletName = opts.walletInfo.name, namespace } = {}) {
      await page
        .getByRole('button', { name: /connect wallet/i })
        .first()
        .click()
      // AppKit renders its wallet list as `<w3m-list-wallet name="...">` inside a shadow root,
      // which Playwright pierces. Matching the `name` attribute rather than the rendered text
      // avoids also hitting the "installed" badge and the wallet-image element beside it.
      await page.locator(`w3m-list-wallet[name="${walletName}"]`).first().click()
      // A wallet registered in both namespaces makes AppKit ask which one to connect first.
      if (namespace) await page.getByTestId(`wui-list-chain-${namespace}`).click()
      await page.locator('#web3-status-connected').waitFor()
    },
    stubRpc(method, handler) {
      engine.stubRpc(method, handler)
    },
    restoreRpc(method) {
      engine.restoreRpc(method)
    },
    rpcCalls(method) {
      return engine.rpcCalls(method)
    },
    async disconnectSolanaInWallet() {
      await page.evaluate(() =>
        (window as never as { __e2eSolanaWalletDisconnect?(): void }).__e2eSolanaWalletDisconnect?.(),
      )
    },
    solanaSignCalls() {
      return opts.solanaEngine?.signCalls() ?? []
    },
  }
}

async function registerSolanaWallet(
  context: BrowserContext,
  opts: { engine: SolanaWalletEngine | undefined; name: string; topWindowOnly: boolean },
): Promise<void> {
  const { engine } = opts

  if (engine) {
    await context.exposeBinding('__e2eSolanaWalletSign', (_source, transactionsBase64: string[]) =>
      engine.signTransactions(transactionsBase64),
    )
  }

  await context.addInitScript(solanaStandardShim, {
    ...E2E_SOLANA_WALLET_INFO,
    ...(engine ? { address: engine.address, publicKey: engine.publicKey } : {}),
    name: opts.name,
    topWindowOnly: opts.topWindowOnly,
  })
}

function resolvePrivateKey(mockWalletKey: Hex | undefined): Hex {
  const raw = mockWalletKey ?? process.env.INTEGRATION_TEST_PRIVATE_KEY
  if (!raw) {
    throw new Error('Mock wallet needs a private key: set INTEGRATION_TEST_PRIVATE_KEY or test.use({ mockWalletKey })')
  }
  return (raw.startsWith('0x') ? raw : `0x${raw}`) as Hex
}

async function seedReconnectState(
  context: BrowserContext,
  opts: { namespace: 'eip155' | 'solana'; rdns: string; solanaWalletName: string },
): Promise<void> {
  if (opts.namespace === 'eip155') {
    await context.addInitScript(seedAutoConnect, { rdns: opts.rdns, defaultChainId: SupportedChainId.SEPOLIA })

    return
  }

  // Solana is not managed by wagmi, so its reconnect state lives under AppKit's own key.
  await context.addInitScript(seedSolanaAutoConnect, {
    connectorId: opts.solanaWalletName,
    caipNetworkId: SOLANA_CAIP_NETWORK_ID,
  })
}

export const test = base.extend<MockWalletFixtures & MockWalletOptions>({
  ...sharedFixtures,
  mockWalletKey: [undefined, { option: true }],
  mockWalletAutoConnect: [true, { option: true }],
  mockWalletNamespaces: ['eip155', { option: true }],
  mockWalletBrand: ['e2e', { option: true }],
  solanaWalletSecretKey: [undefined, { option: true }],
  mockWalletTopWindowOnly: [false, { option: true }],
  mockWalletAutoConnectNamespace: [undefined, { option: true }],
  // `auto: true` so the injected provider and auto-connect seeding are installed for every
  // test using this entrypoint — the app boots connected whether or not the test body ever
  // touches the `wallet` handle (Playwright instantiates fixtures lazily otherwise).
  wallet: [
    async (
      {
        context,
        page,
        mockWalletKey,
        mockWalletAutoConnect,
        mockWalletNamespaces,
        mockWalletBrand,
        solanaWalletSecretKey,
        mockWalletTopWindowOnly,
        mockWalletAutoConnectNamespace,
      },
      use,
    ) => {
      const hasEvm = mockWalletNamespaces !== 'solana'
      const hasSolana = mockWalletNamespaces !== 'eip155'
      const walletInfo = getWalletInfo(mockWalletBrand)
      const solanaEngine =
        hasSolana && solanaWalletSecretKey ? createSolanaWalletEngine({ secretKey: solanaWalletSecretKey }) : undefined

      const bootNamespace = mockWalletAutoConnectNamespace ?? (hasEvm ? 'eip155' : 'solana')

      const engine = createWalletEngine({
        privateKey: resolvePrivateKey(mockWalletKey),
        chainId: SupportedChainId.SEPOLIA,
        // A wallet the user connected on Solana alone has not approved this site for EVM yet, so
        // wagmi must see it as unauthorized until something asks for accounts.
        isEvmApproved: hasEvm && bootNamespace === 'eip155',
        emit: (event, payload) => {
          page
            .evaluate(
              ([e, p]) =>
                (window as never as { __e2eWalletEmit?(ev: unknown, pl: unknown): void }).__e2eWalletEmit?.(e, p),
              [event, payload] as const,
            )
            .catch(() => undefined) // page may be navigating; event loss is acceptable mid-teardown
        },
      })

      await context.exposeBinding('__e2eWalletRequest', (_source, req: { method: string; params?: unknown[] }) =>
        engine.handleRequest(req),
      )
      if (hasEvm) {
        await context.addInitScript(injectedShim, {
          ...walletInfo,
          address: engine.address,
          chainIdHex: toHex(SupportedChainId.SEPOLIA),
        })
      }
      // Sharing the EVM shim's name is the whole of what makes AppKit treat the two registrations
      // as one dual-namespace wallet.
      const solanaWalletName = mockWalletNamespaces === 'both' ? walletInfo.name : E2E_SOLANA_WALLET_INFO.name

      if (hasSolana) {
        await registerSolanaWallet(context, {
          engine: solanaEngine,
          name: solanaWalletName,
          topWindowOnly: mockWalletTopWindowOnly,
        })
      }

      const isBootingConnected = mockWalletAutoConnect

      if (isBootingConnected) {
        await seedReconnectState(context, {
          namespace: bootNamespace,
          rdns: walletInfo.rdns,
          solanaWalletName,
        })
      }

      await use(createMockWalletApi(engine, page, context, { hasEvm, isBootingConnected, walletInfo, solanaEngine }))
    },
    { auto: true },
  ],
})

export { expect }
