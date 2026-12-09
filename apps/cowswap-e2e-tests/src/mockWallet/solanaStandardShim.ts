import { encodeBase58 } from './base58'

export interface SolanaStandardShimConfig {
  /**
   * AppKit groups a wallet's per-namespace connectors by name (`mergeMultiChainConnectors`), so
   * passing the EVM shim's name here is what makes the two look like one dual-namespace wallet,
   * and passing a different one is what makes them look like two single-family wallets.
   */
  name: string
  icon: string
  address: string
  /** The 32 raw bytes behind `address` — `addInitScript` JSON-serializes its argument, so a `Uint8Array` would arrive as `{}`. */
  publicKey: number[]
}

/** Bytes chosen only for determinism; nothing signs with them. */
const E2E_SOLANA_PUBLIC_KEY = Array.from({ length: 32 }, (_, i) => (i * 7 + 13) % 256)

export const E2E_SOLANA_WALLET_INFO = {
  name: 'E2E Solana Wallet',
  address: encodeBase58(E2E_SOLANA_PUBLIC_KEY),
  publicKey: E2E_SOLANA_PUBLIC_KEY,
  icon:
    'data:image/svg+xml;base64,' +
    Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" rx="6" fill="#9945ff"/><text x="16" y="21" font-size="12" text-anchor="middle" fill="#fff">SOL</text></svg>',
    ).toString('base64'),
} satisfies SolanaStandardShimConfig

/**
 * Installed via `context.addInitScript(solanaStandardShim, cfg)` — the function is SERIALIZED into
 * the page, so it must not reference any imports or captured identifiers.
 *
 * Registers a Wallet Standard wallet, which is how AppKit's Solana adapter discovers wallets
 * (`watchStandard` -> `@wallet-standard/app`), the way `injectedShim` registers an EIP-6963 one for
 * the EVM adapter. The feature set is the minimum `isWalletAdapterCompatibleStandardWallet`
 * accepts: `standard:connect`, `standard:events` and one of the two Solana signing features —
 * anything less and the wallet is filtered out before AppKit ever sees it.
 */
export function solanaStandardShim(cfg: SolanaStandardShimConfig): void {
  const listeners = new Set<(properties: { accounts?: unknown[] }) => void>()
  const account = {
    address: cfg.address,
    publicKey: Uint8Array.from(cfg.publicKey),
    chains: ['solana:mainnet'],
    features: ['solana:signTransaction', 'solana:signMessage'],
    label: cfg.name,
    icon: cfg.icon,
  }

  let accounts: (typeof account)[] = []

  function notify(): void {
    listeners.forEach((listener) => listener({ accounts }))
  }

  const wallet = {
    version: '1.0.0',
    name: cfg.name,
    icon: cfg.icon,
    chains: ['solana:mainnet'],
    get accounts() {
      return accounts
    },
    features: {
      'standard:connect': {
        version: '1.0.0',
        connect: async () => {
          accounts = [account]
          notify()
          return { accounts }
        },
      },
      'standard:disconnect': {
        version: '1.0.0',
        disconnect: async () => {
          accounts = []
          notify()
        },
      },
      'standard:events': {
        version: '1.0.0',
        on: (event: string, listener: (properties: { accounts?: unknown[] }) => void) => {
          if (event !== 'change') return () => undefined

          listeners.add(listener)

          return () => listeners.delete(listener)
        },
      },
      // Never exercised by the switching tests — present because the compatibility check above
      // rejects a wallet without it, and because a test that did sign should fail loudly.
      'solana:signTransaction': {
        version: '1.0.0',
        supportedTransactionVersions: ['legacy', 0],
        signTransaction: async () => {
          throw new Error('E2E Solana wallet cannot sign')
        },
      },
      'solana:signMessage': {
        version: '1.0.0',
        signMessage: async () => {
          throw new Error('E2E Solana wallet cannot sign')
        },
      },
    },
  }

  // The two halves of the Wallet Standard handshake: the event covers an app that is already
  // listening, the listener covers an app that starts listening after this script has run. An init
  // script always runs first, so in practice it is the listener that fires.
  const register = (api: { register(wallet: unknown): void }): void => {
    api.register(wallet)
  }

  try {
    window.dispatchEvent(new CustomEvent('wallet-standard:register-wallet', { detail: register }))
  } catch {
    // No app listening yet — the `app-ready` listener below covers it.
  }

  window.addEventListener('wallet-standard:app-ready', (event) => {
    register((event as CustomEvent<{ register(wallet: unknown): void }>).detail)
  })
}
