import {
  buildComputeBudgetInstructions,
  getRuntimeDefaultComputeUnitLimit,
  resolveSolanaComputeBudget,
} from '@cowprotocol/sdk-trading-solana'

import { Connection, PublicKey, TransactionInstruction } from '@solana/web3.js'

import { buildSolanaTransaction } from './buildSolanaTransaction'
import { mapTrustWalletSigningError } from './mapTrustWalletSigningError'

import type { Provider as SolanaProvider } from '@reown/appkit-adapter-solana/react'

/** A wallet's own signing confirmation can fail on an expired blockhash if the owner takes a while to
 * approve — refetching and retrying is the standard mitigation, not a sign of a broken transaction. */
const MAX_SEND_ATTEMPTS = 3

/** `SetComputeUnitLimit` and `SetComputeUnitPrice`, which the runtime counts like any other. */
const COMPUTE_BUDGET_INSTRUCTION_COUNT = 2

export interface SentSolanaTransaction {
  hash: string
  /** The block height past which the transaction can no longer be included. */
  lastValidBlockHeight: number
  blockhash: string
}

/**
 * Packs `instructions` into a complete transaction and sends it via the Solana wallet provider, retrying
 * on an expired blockhash. Shared by every self-paid Solana flow: order creation, wrap/unwrap, approve,
 * cancellation and rent reclaim.
 */
export async function sendSolanaTransaction(
  connection: Connection,
  provider: SolanaProvider,
  owner: PublicKey,
  instructions: TransactionInstruction[],
): Promise<SentSolanaTransaction> {
  // `buildSolanaTransaction`'s own guard no longer sees an empty batch — the compute budget below
  // arrives ahead of it — and a cancellation whose selection emptied out must not reach the wallet
  // as a budget-only no-op, for a fee.
  if (instructions.length === 0) throw new Error('No instructions')

  // A wallet handed a transaction that carries no compute budget sets one itself, and here the owner
  // pays what it picks: QA saw 75,000 lamports asked for a bundle that consumes under 500. Resolved
  // once rather than per attempt — the retry below changes only the blockhash, not what runs.
  //
  // The SDK's own fallback is sized for one order creation, and this is also the path a cancellation
  // batch takes: unsimulated, those would be capped below what they consume and fail on-chain after
  // the owner has signed. Falling back to what the runtime would have granted keeps them no worse
  // off than before a limit was pinned at all. The two instructions below count toward it.
  const computeBudget = await resolveSolanaComputeBudget(connection, {
    instructions,
    feePayer: owner,
    fallbackUnitLimit: getRuntimeDefaultComputeUnitLimit(instructions.length + COMPUTE_BUDGET_INSTRUCTION_COUNT),
  })

  return sendWithRetry(connection, provider, owner, [...buildComputeBudgetInstructions(computeBudget), ...instructions])
}

function isBlockhashExpiredError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)

  return /blockhash not found/i.test(message) || /block ?height exceeded/i.test(message)
}

/**
 * Each attempt rebuilds the transaction so it picks up a fresh blockhash: the provider's signing UI runs
 * between our fetch and the user's approval, and a slow approval can carry the transaction past the
 * blockhash's validity window. Anything other than that expiry failure is rethrown as-is.
 */
async function sendWithRetry(
  connection: Connection,
  provider: SolanaProvider,
  owner: PublicKey,
  instructions: TransactionInstruction[],
  attemptsLeft = MAX_SEND_ATTEMPTS,
): Promise<SentSolanaTransaction> {
  const { transaction, lastValidBlockHeight, blockhash } = await buildSolanaTransaction({
    connection,
    instructions,
    feePayer: owner,
  })

  try {
    const hash = await provider.sendTransaction(transaction, connection)

    return { hash, lastValidBlockHeight, blockhash }
  } catch (err: unknown) {
    const error = mapTrustWalletSigningError(err)
    if (attemptsLeft <= 1 || !isBlockhashExpiredError(error)) throw error

    return sendWithRetry(connection, provider, owner, instructions, attemptsLeft - 1)
  }
}
