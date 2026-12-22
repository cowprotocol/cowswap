import type { ReplacementReason } from 'viem'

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

export async function waitForCancellation(
  cancellation: SentCancellation,
  onRepriced: (txHash: string) => void,
): Promise<CancellationResult> {
  const { chainId, txHash } = cancellation
  const client = getPublicClient(chainId)

  if (!client) throw new Error(`Network ${chainId} is not supported`)

  let replacement: ReplacementReason | undefined

  const receipt = await client
    .waitForTransactionReceipt({
      hash: txHash,
      timeout: 0,
      onReplaced: ({ reason, transaction }) => {
        replacement = reason

        if (reason === 'repriced') onRepriced(transaction.hash)
      },
    })
    .catch(() => null)

  if (!receipt) {
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))

    return waitForCancellation(cancellation, onRepriced)
  }

  if (replacement === 'cancelled') return 'rejected'
  if (replacement === 'replaced') return 'replaced'

  return receipt.status === 'reverted' ? 'reverted' : 'mined'
}
