import { CHAIN_INFO } from '@cowprotocol/common-const'
import { logSafeApi, NormalizedError, normalizeError } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import type { SafeInfoResponse, default as SafeApiKitType } from '@safe-global/api-kit'
import type { ListResponse, SafeMultisigTransactionResponse } from '@safe-global/types-kit'

// The Safe Transaction Service is EVM-only, so non-EVM chains (e.g. Solana) are omitted
const SAFE_API_NETWORK_ID: Partial<Record<SupportedChainId, string>> = {
  [SupportedChainId.MAINNET]: 'eth',
  [SupportedChainId.GNOSIS_CHAIN]: 'gno',
  [SupportedChainId.ARBITRUM_ONE]: 'arb1',
  [SupportedChainId.BASE]: 'base',
  [SupportedChainId.SEPOLIA]: 'sep',
  [SupportedChainId.POLYGON]: 'pol',
  [SupportedChainId.AVALANCHE]: 'avax',
  [SupportedChainId.BNB]: 'bnb',
  [SupportedChainId.PLASMA]: 'plasma',
  [SupportedChainId.INK]: 'ink',
  [SupportedChainId.ROBINHOOD]: 'robinhood',
}

export function getSafeApiUrl(chainId: SupportedChainId): string {
  return `https://api.safe.global/tx-service/${SAFE_API_NETWORK_ID[chainId]}/api/`
}

const SAFE_API_AUTH_TOKEN = process.env.REACT_APP_SAFE_API_AUTH_TOKEN

const SAFE_BASE_URL = 'https://app.safe.global'

// Off-chain data (proposals, confirmations) for every chain. On-chain data stays in the Transaction Service.
const SAFE_QUEUE_API_URL = 'https://api.safe.global/queue/api/v1'

let safeApiKit: SafeApiKitType | undefined

export const SAFE_RATE_LIMIT_MSG = 'Rate limit'

export type SafeApiError = NormalizedError & { statusCode?: number }

export interface SafeTransactionInfo {
  safe: string
  safeTxHash: string
  nonce: string
  data?: string | null
  submissionDate: string
  /** Only set by the Transaction Service */
  executionDate?: string | null
  isExecuted: boolean
  transactionHash: string | null
  confirmations?: { owner: string }[]
  /** Only set by the Transaction Service. Use the Safe threshold otherwise */
  confirmationsRequired?: number
}

export interface SafeTransactionsPage {
  results: SafeTransactionInfo[]
  next?: string | null
}

export async function fetchPendingSafeTransactions(
  chainId: SupportedChainId,
  safeAddress: string,
  nextUrl?: string,
): Promise<SafeTransactionsPage> {
  // Not `/multisig-transactions/queue`: it omits superseded proposals, which callers need to detect replaced ones
  const url =
    nextUrl ||
    `${SAFE_QUEUE_API_URL}/safes/${safeAddress}/multisig-transactions?chainId=${chainId}&executed=false&limit=100`
  const { results, next } = await fetchSafeApi<ListResponse<SafeMultisigTransactionResponse>>(url)

  return { results: results.map(mapQueueTransaction), next }
}

// API Kit rejects Safe hosted URLs without an API key, so requests that must also work without one go through here
export async function fetchSafeApi<T>(url: string): Promise<T> {
  const headers = SAFE_API_AUTH_TOKEN ? { Authorization: `Bearer ${SAFE_API_AUTH_TOKEN}` } : undefined
  let response = await fetch(url, { headers })

  if (headers && (response.status === 429 || response.status === 403)) {
    logSafeApi.debug('Fetching without API Key (fallback)')
    response = await fetch(url)
  }

  if (!response.ok) {
    throw Object.assign(new Error(`Safe API request failed with status ${response.status}`), {
      statusCode: response.status,
    })
  }

  return response.json()
}

export function getSafeAccountUrl(chainId: SupportedChainId, safeAddress: string): string {
  const chainShortName = getSafeChainShortName(chainId)

  return `${SAFE_BASE_URL}/${chainShortName}:${safeAddress}`
}

export async function getSafeInfo(chainId: number, safeAddress: string): Promise<SafeInfoResponse> {
  logSafeApi.debug(`Fetch Safe info`, { chainId, safeAddress })
  const { indexer } = await getSafeApiKit()
  const safeInfo = await indexer.getSafeInfo(safeAddress, { chainId: BigInt(chainId) })
  logSafeApi.info(`Fetched Safe info`, safeInfo)
  return safeInfo
}

export async function getSafeTransaction(chainId: number, safeTxHash: string): Promise<SafeTransactionInfo> {
  logSafeApi.debug('getSafeTransaction', chainId, safeTxHash)

  const apiKit = await getSafeApiKit()

  try {
    return mapQueueTransaction(await apiKit.queue.getTransaction(safeTxHash))
  } catch (err: unknown) {
    if (normalizeSafeError(err).statusCode !== 404) throw err
  }

  // The Queue Service doesn't know transactions that were executed without being proposed
  return apiKit.indexer.getTransaction(safeTxHash, { chainId: BigInt(chainId) })
}

export function getSafeWebUrl(chainId: SupportedChainId, safeAddress: string, safeTxHash: string): string {
  const chainShortName = getSafeChainShortName(chainId)

  return `${SAFE_BASE_URL}/transactions/tx?safe=${chainShortName}:${safeAddress}&id=multisig_${safeAddress}_${safeTxHash}`
}

export function normalizeSafeError(err: unknown): SafeApiError {
  return normalizeError(err)
}

async function getSafeApiKit(): Promise<SafeApiKitType> {
  if (!safeApiKit) {
    if (!SAFE_API_AUTH_TOKEN) {
      logSafeApi.warn('No Safe API auth token provided. Requests to the Safe API will fail.')
    }
    const SafeApiKit = await import('@safe-global/api-kit').then((r) => r.default)
    safeApiKit = new SafeApiKit({ apiKey: SAFE_API_AUTH_TOKEN || undefined })
  }

  return safeApiKit
}

// Safe names Robinhood `robinhood` instead of its EIP-3770 short name `robinhoodchain`
function getSafeChainShortName(chainId: SupportedChainId): string {
  return chainId === SupportedChainId.ROBINHOOD ? 'robinhood' : CHAIN_INFO[chainId].addressPrefix
}

function mapQueueTransaction(transaction: SafeMultisigTransactionResponse): SafeTransactionInfo {
  const { safe, safeTxHash, nonce, data, confirmations, created, txHash } = transaction

  return {
    safe,
    safeTxHash,
    nonce,
    data,
    confirmations,
    submissionDate: created,
    isExecuted: !!txHash,
    transactionHash: txHash,
  }
}
