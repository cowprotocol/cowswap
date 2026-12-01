import { toHex, type Hex } from 'viem'

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { expect, test as base, type BrowserContext, type Page } from '@playwright/test'

import { sharedFixtures, type SharedFixtures } from './shared'

import { getWalletInfo, injectedShim, type WalletBrand, type WalletInfo } from '../mockWallet/injectedShim'
import { seedAutoConnect } from '../mockWallet/seedAutoConnect'
import { E2E_SOLANA_WALLET_INFO, solanaStandardShim } from '../mockWallet/solanaStandardShim'
import { createWalletEngine, type RpcCallRecord, type RpcStub, type WalletEngine } from '../mockWallet/walletEngine'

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
   * name, which is what `connectSameWalletForNamespace` matches to send MetaMask down the
   * disconnect path even when it covers both chain families.
   */
  mockWalletBrand: WalletBrand
}

function createMockWalletApi(
  engine: WalletEngine,
  page: Page,
  context: BrowserContext,
  opts: { hasEvm: boolean; isBootingConnected: boolean; walletInfo: WalletInfo },
): MockWalletApi {
  return {
    get address() {
      return engine.address
    },
    get solanaAddress() {
      return E2E_SOLANA_WALLET_INFO.address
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
  }
}

function resolvePrivateKey(mockWalletKey: Hex | undefined): Hex {
  const raw = mockWalletKey ?? process.env.INTEGRATION_TEST_PRIVATE_KEY
  if (!raw) {
    throw new Error('Mock wallet needs a private key: set INTEGRATION_TEST_PRIVATE_KEY or test.use({ mockWalletKey })')
  }
  return (raw.startsWith('0x') ? raw : `0x${raw}`) as Hex
}

export const test = base.extend<MockWalletFixtures & MockWalletOptions>({
  ...sharedFixtures,
  mockWalletKey: [undefined, { option: true }],
  mockWalletAutoConnect: [true, { option: true }],
  mockWalletNamespaces: ['eip155', { option: true }],
  mockWalletBrand: ['e2e', { option: true }],
  // `auto: true` so the injected provider and auto-connect seeding are installed for every
  // test using this entrypoint — the app boots connected whether or not the test body ever
  // touches the `wallet` handle (Playwright instantiates fixtures lazily otherwise).
  wallet: [
    async ({ context, page, mockWalletKey, mockWalletAutoConnect, mockWalletNamespaces, mockWalletBrand }, use) => {
      const hasEvm = mockWalletNamespaces !== 'solana'
      const hasSolana = mockWalletNamespaces !== 'eip155'
      const walletInfo = getWalletInfo(mockWalletBrand)

      const engine = createWalletEngine({
        privateKey: resolvePrivateKey(mockWalletKey),
        chainId: SupportedChainId.SEPOLIA,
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
      if (hasSolana) {
        await context.addInitScript(solanaStandardShim, {
          ...E2E_SOLANA_WALLET_INFO,
          // Sharing the EVM shim's name is the whole of what makes AppKit treat the two
          // registrations as one dual-namespace wallet.
          name: mockWalletNamespaces === 'both' ? walletInfo.name : E2E_SOLANA_WALLET_INFO.name,
        })
      }

      const isBootingConnected = mockWalletAutoConnect && hasEvm

      if (isBootingConnected) {
        await context.addInitScript(seedAutoConnect, {
          rdns: walletInfo.rdns,
          defaultChainId: SupportedChainId.SEPOLIA,
        })
      }

      await use(createMockWalletApi(engine, page, context, { hasEvm, isBootingConnected, walletInfo }))
    },
    { auto: true },
  ],
})

export { expect }
