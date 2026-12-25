import { type Chain, createPublicClient, defineChain, fallback, http, type PublicClient } from 'viem'

import { type EvmChainInfo, getChainInfo, isEvmChainInfo, SupportedChainId } from '@cowprotocol/cow-sdk'

import { getPageExplorerBaseUrl, WALLET_CONNECT_PROJECT_ID } from '@/shared/config'

const RPC_TIMEOUT_MS = 5_000

// Reown's RPC does not serve these chains (2026-12); a request there fails CORS and delays the real RPC
const REOWN_UNSUPPORTED_CHAIN_IDS = new Set<number>([
  SupportedChainId.PLASMA,
  SupportedChainId.INK,
  SupportedChainId.ROBINHOOD,
])

const publicClients = new Map<number, PublicClient>()

export function getChainLabel(chainId: number): string {
  return getChainInfo(chainId)?.label ?? `Chain ${chainId}`
}

export function getChainLogoUrl(chainId: number, isDark: boolean): string | null {
  const logo = getChainInfo(chainId)?.logo

  if (!logo) return null

  return isDark ? logo.dark : logo.light
}

export function getEvmChainInfo(chainId: number): EvmChainInfo | undefined {
  const chain = getChainInfo(chainId)

  return chain && isEvmChainInfo(chain) ? chain : undefined
}

export function getExplorerAddressUrl(chainId: number, address: string): string | null {
  const chain = getChainInfo(chainId)

  return chain ? `${chain.blockExplorer.url}/address/${address}` : null
}

export function getExplorerTxUrl(chainId: number, txHash: string): string | null {
  const chain = getChainInfo(chainId)

  return chain ? `${chain.blockExplorer.url}/tx/${txHash}` : null
}

/** CoW Explorer path prefix of each network, as `explorer.ts` of `@cowprotocol/common-utils` */
const COW_EXPLORER_CHAIN_PATHS: Partial<Record<number, string>> = {
  [SupportedChainId.MAINNET]: '',
  [SupportedChainId.GNOSIS_CHAIN]: '/gc',
  [SupportedChainId.ARBITRUM_ONE]: '/arb1',
  [SupportedChainId.BASE]: '/base',
  [SupportedChainId.SEPOLIA]: '/sepolia',
  [SupportedChainId.POLYGON]: '/pol',
  [SupportedChainId.AVALANCHE]: '/avax',
  [SupportedChainId.BNB]: '/bnb',
  [SupportedChainId.PLASMA]: '/plasma',
  [SupportedChainId.INK]: '/ink',
  [SupportedChainId.ROBINHOOD]: '/robinhood',
}
const TWAP_EVENT_ID = /^\d{60,78}$/

/** The order on the CoW Explorer of the widget's environment */
export function getCowExplorerOrderUrl(chainId: number, orderUid: string): string | null {
  return getCowExplorerUrl(chainId, `/orders/${orderUid}`)
}

/** The TWAP on the CoW Explorer of the widget's environment, `null` unless `eventId` is a TWAP creation event ID */
export function getCowExplorerTwapUrl(chainId: number, eventId: string): string | null {
  return TWAP_EVENT_ID.test(eventId) ? getCowExplorerUrl(chainId, `/twap/${eventId}`) : null
}

export function getPublicClient(chainId: number): PublicClient | null {
  const cached = publicClients.get(chainId)

  if (cached) return cached

  const chain = getEvmChainInfo(chainId)
  const rpcUrls = getPublicRpcUrls(chainId)

  if (!chain || !rpcUrls) return null

  const transport = fallback(
    rpcUrls.map((url) => http(url, { batch: true, timeout: RPC_TIMEOUT_MS, retryCount: 0 })),
    { retryCount: 0 },
  )
  const client = createPublicClient({ chain: toViemChain(chain), transport })
  publicClients.set(chainId, client)

  return client
}

export function getPublicRpcUrls(chainId: number): string[] | null {
  const chain = getEvmChainInfo(chainId)

  if (!chain) return null

  // The SDK default RPCs are public and rate limited (eth.merkle.io answers with Cloudflare error 1015), so they are only a fallback
  return REOWN_UNSUPPORTED_CHAIN_IDS.has(chain.id)
    ? [...chain.rpcUrls.default.http]
    : [getReownRpcUrl(chain.id), ...chain.rpcUrls.default.http]
}

export function toViemChain(chain: EvmChainInfo): Chain {
  return defineChain({
    id: chain.id,
    name: chain.label,
    nativeCurrency: {
      name: chain.nativeCurrency.name ?? chain.nativeCurrency.symbol ?? chain.label,
      symbol: chain.nativeCurrency.symbol ?? '',
      decimals: chain.nativeCurrency.decimals,
    },
    rpcUrls: { default: { http: chain.rpcUrls.default.http } },
    blockExplorers: { default: { name: chain.blockExplorer.name, url: chain.blockExplorer.url } },
    testnet: chain.isTestnet,
    contracts: chain.contracts.multicall3 ? { multicall3: chain.contracts.multicall3 } : undefined,
  })
}

function getCowExplorerUrl(chainId: number, path: string): string | null {
  const chainPath = COW_EXPLORER_CHAIN_PATHS[chainId]

  return chainPath === undefined ? null : `${getPageExplorerBaseUrl()}${chainPath}${path}`
}

function getReownRpcUrl(chainId: number): string {
  return `https://rpc.walletconnect.org/v1/?chainId=eip155:${chainId}&projectId=${WALLET_CONNECT_PROJECT_ID}`
}
