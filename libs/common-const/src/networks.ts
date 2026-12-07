import { EvmChains, HttpsString, TargetChainId, NonEvmChains } from '@cowprotocol/cow-sdk'

const INFURA_KEY = process.env['REACT_APP_INFURA_KEY'] || '2af29cd5ac554ae3b8d991afe1ba4b7d' // Default rate-limited infura key (should be overridden, not reliable to use)

const RPC_URL_ENVS: Record<TargetChainId, HttpsString | undefined> = {
  [EvmChains.MAINNET]: (process.env['REACT_APP_NETWORK_URL_1'] as HttpsString) || undefined,
  [EvmChains.BNB]: (process.env['REACT_APP_NETWORK_URL_56'] as HttpsString) || undefined,
  [EvmChains.GNOSIS_CHAIN]: (process.env['REACT_APP_NETWORK_URL_100'] as HttpsString) || undefined,
  [EvmChains.POLYGON]: (process.env['REACT_APP_NETWORK_URL_137'] as HttpsString) || undefined,
  [EvmChains.ROBINHOOD]: (process.env['REACT_APP_NETWORK_URL_4663'] as HttpsString) || undefined,
  [EvmChains.BASE]: (process.env['REACT_APP_NETWORK_URL_8453'] as HttpsString) || undefined,
  [EvmChains.PLASMA]: (process.env['REACT_APP_NETWORK_URL_9745'] as HttpsString) || undefined,
  [EvmChains.ARBITRUM_ONE]: (process.env['REACT_APP_NETWORK_URL_42161'] as HttpsString) || undefined,
  [EvmChains.AVALANCHE]: (process.env['REACT_APP_NETWORK_URL_43114'] as HttpsString) || undefined,
  [EvmChains.INK]: (process.env['REACT_APP_NETWORK_URL_57073'] as HttpsString) || undefined,
  [EvmChains.SEPOLIA]: (process.env['REACT_APP_NETWORK_URL_11155111'] as HttpsString) || undefined,
  [EvmChains.OPTIMISM]: (process.env['REACT_APP_NETWORK_URL_10'] as HttpsString) || undefined,
  [NonEvmChains.SOLANA]: (process.env['REACT_APP_NETWORK_URL_1000000001'] as HttpsString) || undefined,
  [NonEvmChains.BITCOIN]: (process.env['REACT_APP_NETWORK_URL_1000000000'] as HttpsString) || undefined,
}

const DEFAULT_RPC_URL: Record<TargetChainId, { url: HttpsString; usesInfura: boolean }> = {
  [EvmChains.MAINNET]: { url: `https://mainnet.infura.io/v3/${INFURA_KEY}`, usesInfura: true },
  [EvmChains.BNB]: { url: `https://bsc-mainnet.infura.io/v3/${INFURA_KEY}`, usesInfura: true },
  [EvmChains.GNOSIS_CHAIN]: { url: `https://rpc.gnosis.gateway.fm`, usesInfura: false },
  [EvmChains.POLYGON]: { url: `https://polygon-mainnet.infura.io/v3/${INFURA_KEY}`, usesInfura: true },
  [EvmChains.ROBINHOOD]: { url: `https://rpc.mainnet.chain.robinhood.com`, usesInfura: false },
  [EvmChains.BASE]: { url: `https://base-mainnet.infura.io/v3/${INFURA_KEY}`, usesInfura: true },
  [EvmChains.PLASMA]: { url: `https://rpc.plasma.to`, usesInfura: false },
  [EvmChains.ARBITRUM_ONE]: { url: `https://arbitrum-mainnet.infura.io/v3/${INFURA_KEY}`, usesInfura: true },
  [EvmChains.AVALANCHE]: { url: `https://avalanche-mainnet.infura.io/v3/${INFURA_KEY}`, usesInfura: true },
  [EvmChains.INK]: { url: `https://rpc-ten.inkonchain.com`, usesInfura: false },
  [EvmChains.SEPOLIA]: { url: `https://sepolia.infura.io/v3/${INFURA_KEY}`, usesInfura: true },
  [EvmChains.OPTIMISM]: { url: `https://mainnet.optimism.io`, usesInfura: false },
  [NonEvmChains.SOLANA]: { url: `https://solana-rpc.publicnode.com`, usesInfura: false },
  [NonEvmChains.BITCOIN]: { url: 'https://bitcoin-rpc.publicnode.com', usesInfura: false },
}

const WIDGET_RPC_URLS = getWidgetRpcUrls()

export const HAS_WIDGET_RPC_URLS = Object.keys(WIDGET_RPC_URLS).length > 0

/**
 * Network URLs used when no other source of chain data is available.
 *
 * Keyed by `EvmChains` to keep non-EVM chains (Solana) out of EVM-only transports.
 * Includes `OPTIMISM` because it lives in `EvmChains`; on-chain trading there is not
 * supported by CoW Protocol today and its entry is a stub for future migration.
 */
// todo this will be replaced when pr https://github.com/cowprotocol/cow-sdk/pull/873 be merged
export const RPC_URLS: Record<TargetChainId, HttpsString> = (
  Object.keys(RPC_URL_ENVS) as unknown as EvmChains[]
).reduce(
  (acc, chainId) => {
    acc[Number(chainId) as TargetChainId] = getRpcUrl(Number(chainId) as TargetChainId)
    return acc
  },
  {} as Record<TargetChainId, HttpsString>,
)

export function isHttpsUrl(url: unknown): url is HttpsString {
  if (typeof url !== 'string') return false

  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

function getRpcUrl(chainId: TargetChainId): HttpsString {
  const envKey = `REACT_APP_NETWORK_URL_${chainId}`
  const rpcUrl = WIDGET_RPC_URLS[chainId] || RPC_URL_ENVS[chainId]

  if (rpcUrl) {
    return rpcUrl
  }

  const defaultRpc = DEFAULT_RPC_URL[chainId]
  if (defaultRpc.usesInfura && !INFURA_KEY) {
    throw new Error(`Either ${envKey} or REACT_APP_INFURA_KEY environment variable are required`)
  }

  return defaultRpc.url
}

// `rpcUrls` is written by widget-lib into the iframe URL of a widget route (`#/<chainId>/widget/...`). While it is
// active, the app keeps the wallet in dapp mode (see `WidgetStandaloneModeUpdater`), so a crafted URL can't pair a
// custom RPC with a wallet connected inside the iframe.
function getWidgetRpcUrls(): Partial<Record<TargetChainId, HttpsString>> {
  if (typeof window === 'undefined' || window.self === window.top) return {}

  const [path, search] = window.location.hash.split('?')
  if (!search || path.split('/')[2] !== 'widget') return {}

  let parsed: unknown
  try {
    parsed = JSON.parse(new URLSearchParams(search).get('rpcUrls') ?? '{}')
  } catch {
    return {}
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}

  return Object.entries(parsed).reduce<Partial<Record<TargetChainId, HttpsString>>>((acc, [chainId, url]) => {
    if (Object.hasOwn(RPC_URL_ENVS, chainId) && isHttpsUrl(url)) {
      acc[Number(chainId) as TargetChainId] = url
    }
    return acc
  }, {})
}
