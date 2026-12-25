import {
  Connection,
  PACKET_DATA_SIZE,
  PublicKey,
  TransactionInstruction,
  TransactionMessage,
  VersionedTransaction,
} from '@solana/web3.js'

export interface BuildSolanaTransactionParams {
  connection: Connection
  instructions: TransactionInstruction[]
  /** The connected owner for a self-paid transaction; for a sponsored order the funder, who never signs here. */
  feePayer: PublicKey
}

export interface BuiltSolanaTransaction {
  transaction: VersionedTransaction
  /** The block height past which the transaction can no longer be included. */
  lastValidBlockHeight: number
  blockhash: string
}

/**
 * Packs `instructions` into a transaction ready to be signed; wallet providers populate neither the
 * blockhash nor the fee payer. Fetched per call, never reused: a blockhash lives ~60-90s and callers
 * spend an unpredictable part of that waiting on the user to approve.
 */
export async function buildSolanaTransaction({
  connection,
  instructions,
  feePayer,
}: BuildSolanaTransactionParams): Promise<BuiltSolanaTransaction> {
  // Legacy `Transaction.add(...instructions)` threw this on an empty batch, while
  // `compileToV0Message()` compiles one into a valid 136-byte transaction: without the guard a
  // cancellation whose selection emptied out would put a no-op in front of the wallet, for a fee.
  if (instructions.length === 0) throw new Error('No instructions')

  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash()

  // v0 rather than legacy: Trust Wallet's in-app browser re-inflates whatever it is handed through
  // `VersionedTransaction.deserialize`, then calls the legacy-only `serializeMessage()` on the result
  // when the message reads as legacy (trust-web3-provider `MobileAdapter.legacySign`), which throws.
  // Compiled without address lookup tables: the order book rejects a creation transaction using them.
  const message = new TransactionMessage({
    payerKey: feePayer,
    recentBlockhash: blockhash,
    instructions,
  }).compileToV0Message()
  const transaction = new VersionedTransaction(message)

  assertFitsInOnePacket(transaction)

  return { transaction, lastValidBlockHeight, blockhash }
}

/**
 * Legacy `Transaction.serialize()` asserted the packet limit, so an oversized batch — cancelling many
 * orders at once — failed before the wallet prompt opened. `VersionedTransaction.serialize()` encodes
 * into a 2KB buffer and asserts nothing, and past the encoder's own buffers throws a RangeError
 * instead of returning a length; either way the transaction is too big to be sent.
 */
function assertFitsInOnePacket(transaction: VersionedTransaction): void {
  let size: number

  try {
    size = transaction.serialize().length
  } catch {
    throw new Error(`Transaction too large: over ${PACKET_DATA_SIZE} bytes`)
  }

  if (size > PACKET_DATA_SIZE) throw new Error(`Transaction too large: ${size} > ${PACKET_DATA_SIZE}`)
}
