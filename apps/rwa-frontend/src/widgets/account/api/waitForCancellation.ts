import { type PublicClient, type ReplacementReason, TransactionNotFoundError } from 'viem'

import { getPublicClient } from '@/shared/lib/chain'

export type CancellationResult = 'mined' | 'rejected' | 'replaced' | 'reverted'

export const CANCELLATION_ERRORS: Record<Extract<CancellationResult, 'replaced' | 'reverted'>, string> = {
  replaced: 'The cancellation transaction was replaced',
  reverted: 'The cancellation transaction reverted',
}

interface SentCancellation {
  chainId: number
  txHash: `0x${string}`
}

const RETRY_DELAY_MS = 5_000
const UNKNOWN_TRANSACTION_TIMEOUT_MS = 10 * 60 * 1000

export async function waitForCancellation(
  cancellation: SentCancellation,
  onRepriced: (txHash: string) => void,
  deadline = Date.now() + UNKNOWN_TRANSACTION_TIMEOUT_MS,
): Promise<CancellationResult> {
  const { chainId, txHash } = cancellation
  const client = getPublicClient(chainId)

  if (!client) throw new Error(`Network ${chainId} is not supported`)

  let replacement: ReplacementReason | undefined

  const receipt = await client
    .waitForTransactionReceipt({
      hash: txHash,
      timeout: Math.max(deadline - Date.now(), RETRY_DELAY_MS),
      onReplaced: ({ reason, transaction }) => {
        replacement = reason

        if (reason === 'repriced') onRepriced(transaction.hash)
      },
    })
    .catch(() => null)

  if (!receipt) {
    const isOverdue = Date.now() >= deadline

    if (isOverdue && (await isUnknownTransaction(client, txHash))) return 'rejected'

    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))

    return waitForCancellation(cancellation, onRepriced, isOverdue ? undefined : deadline)
  }

  if (replacement === 'cancelled') return 'rejected'
  if (replacement === 'replaced') return 'replaced'

  return receipt.status === 'reverted' ? 'reverted' : 'mined'
}

async function isUnknownTransaction(client: PublicClient, txHash: `0x${string}`): Promise<boolean> {
  try {
    await client.getTransaction({ hash: txHash })

    return false
  } catch (err: unknown) {
    return err instanceof TransactionNotFoundError
  }
}
