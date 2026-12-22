import type { ReplacementReason, ReplacementReturnType, TransactionReceipt } from 'viem'

import { getPublicClient } from '@/shared/lib/chain'

/** `rejected` when the user cancelled the transaction in the wallet */
export type CancellationResult = 'mined' | 'rejected' | 'replaced' | 'reverted'

export const CANCELLATION_ERRORS: Record<Extract<CancellationResult, 'replaced' | 'reverted'>, string> = {
  replaced: 'The cancellation transaction was replaced',
  reverted: 'The cancellation transaction reverted',
}

type WaitForReceipt = (
  onReplaced: (replacement: ReplacementReturnType) => void,
) => Promise<Pick<TransactionReceipt, 'status'>>

export async function waitForCancellation(
  waitForReceipt: WaitForReceipt,
  onRepriced: (txHash: string) => void,
): Promise<CancellationResult> {
  let replacement: ReplacementReason | undefined

  const receipt = await waitForReceipt(({ reason, transaction }) => {
    replacement = reason

    if (reason === 'repriced') onRepriced(transaction.hash)
  })

  if (replacement === 'cancelled') return 'rejected'
  if (replacement === 'replaced') return 'replaced'

  return receipt.status === 'reverted' ? 'reverted' : 'mined'
}

/** Waits without a wallet connection, for a cancellation sent before the page was loaded */
export async function waitForSentCancellation(
  { chainId, txHash }: { chainId: number; txHash: `0x${string}` },
  onRepriced: (txHash: string) => void,
): Promise<CancellationResult> {
  const client = getPublicClient(chainId)

  if (!client) throw new Error(`Network ${chainId} is not supported`)

  return waitForCancellation(
    (onReplaced) => client.waitForTransactionReceipt({ hash: txHash, onReplaced, timeout: 0 }),
    onRepriced,
  )
}
