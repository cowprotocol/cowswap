import { type Address, type Hash, type PublicClient, TransactionNotFoundError } from 'viem'

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getPublicClient } from '@/shared/lib/chain'

export type CancellationResult = 'mined' | 'replaced' | 'reverted'

export const REVERTED_CANCELLATION_ERROR = 'The cancellation transaction reverted'

export interface SentCancellation {
  chainId: number
  txHash: Hash
  owner: Address
  sentAt: number
}

const MINUTE_MS = 60_000
const DEFAULT_NOT_BROADCAST_GRACE_PERIOD_MS = 15_000
const NOT_BROADCAST_GRACE_PERIOD_MS: Partial<Record<number, number>> = {
  [SupportedChainId.MAINNET]: 60_000,
  [SupportedChainId.GNOSIS_CHAIN]: 30_000,
  [SupportedChainId.SEPOLIA]: 30_000,
}
const EIP_7702_DELEGATION_PREFIX = '0xef0100'

export function waitForCancellation(cancellation: SentCancellation): Promise<CancellationResult> {
  const client = getPublicClient(cancellation.chainId)

  if (!client) return Promise.reject(new Error(`Network ${cancellation.chainId} is not supported`))

  return new Promise((resolve) => {
    let checkedBlock: bigint | null = null
    let isChecking = false
    let wasReplaced = false

    const unwatch = client.watchBlockNumber({
      emitOnBegin: true,
      poll: true,
      onBlockNumber: async (block) => {
        const isDue = checkedBlock === null || block - checkedBlock >= getBlocksBetweenChecks(cancellation.sentAt)

        if (isChecking || !isDue) return

        isChecking = true
        const result = await checkCancellation(client, cancellation)
        isChecking = false
        checkedBlock = block

        if (result && (result !== 'replaced' || wasReplaced)) {
          unwatch()
          resolve(result)
        }

        wasReplaced = result === 'replaced'
      },
    })
  })
}

async function checkCancellation(
  client: PublicClient,
  cancellation: SentCancellation,
): Promise<CancellationResult | null> {
  const { txHash: hash } = cancellation
  const result = await getMinedResult(client, hash)

  if (result) return result

  try {
    const { blockNumber, from, nonce } = await client.getTransaction({ hash })

    if (blockNumber !== null) return null

    const isNonceUsed = nonce < (await client.getTransactionCount({ address: from }))

    return isNonceUsed ? ((await getMinedResult(client, hash)) ?? 'replaced') : null
  } catch (err: unknown) {
    const isUnknown = err instanceof TransactionNotFoundError && isGracePeriodOver(cancellation)

    return isUnknown && (await isEoa(client, cancellation.owner)) ? 'replaced' : null
  }
}

function getBlocksBetweenChecks(sentAt: number): number {
  const pendingMs = Date.now() - sentAt

  if (pendingMs > 5 * MINUTE_MS) return 3

  return pendingMs > MINUTE_MS ? 2 : 1
}

async function getMinedResult(client: PublicClient, hash: Hash): Promise<'mined' | 'reverted' | null> {
  const receipt = await client.getTransactionReceipt({ hash }).catch(() => null)

  if (!receipt) return null

  return receipt.status === 'reverted' ? 'reverted' : 'mined'
}

async function isEoa(client: PublicClient, address: Address): Promise<boolean> {
  try {
    const code = await client.getCode({ address })

    return !code || code === '0x' || code.startsWith(EIP_7702_DELEGATION_PREFIX)
  } catch {
    return false
  }
}

function isGracePeriodOver({ chainId, sentAt }: SentCancellation): boolean {
  return Date.now() - sentAt >= (NOT_BROADCAST_GRACE_PERIOD_MS[chainId] ?? DEFAULT_NOT_BROADCAST_GRACE_PERIOD_MS)
}
