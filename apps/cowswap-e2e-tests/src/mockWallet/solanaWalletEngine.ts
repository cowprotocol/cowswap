import { Keypair, Transaction, VersionedTransaction } from '@solana/web3.js'

import { decodeBase58 } from './base58'

export interface CreateSolanaWalletEngineOpts {
  /** 64-byte ed25519 secret key, base58 or JSON array — the shape `solana-keygen` writes. */
  secretKey: string
}

export interface SolanaSignCallRecord {
  transactionBase64: string
  signedBase64: string
}

export interface SolanaWalletEngine {
  readonly address: string
  /** The raw 32 public-key bytes the shim needs for `WalletAccount.publicKey`. */
  readonly publicKey: number[]
  signTransactions(transactionsBase64: string[]): string[]
  signCalls(): SolanaSignCallRecord[]
}

/**
 * Node-side half of the Solana mock wallet: holds the keypair and signs.
 *
 * Mirrors `createWalletEngine` — the key never reaches the page, so signing stays a pure function
 * this file's unit tests can exercise without a browser.
 */
export function createSolanaWalletEngine(opts: CreateSolanaWalletEngineOpts): SolanaWalletEngine {
  const keypair = Keypair.fromSecretKey(parseSecretKey(opts.secretKey))
  const calls: SolanaSignCallRecord[] = []

  return {
    address: keypair.publicKey.toBase58(),
    publicKey: Array.from(keypair.publicKey.toBytes()),
    signTransactions(transactionsBase64) {
      return transactionsBase64.map((transactionBase64) => {
        const signedBase64 = signTransaction(keypair, Buffer.from(transactionBase64, 'base64'))

        calls.push({ transactionBase64, signedBase64 })

        return signedBase64
      })
    },
    signCalls() {
      return [...calls]
    },
  }
}

function deserializeVersioned(bytes: Buffer): VersionedTransaction | null {
  try {
    return VersionedTransaction.deserialize(bytes)
  } catch {
    return null
  }
}

function parseSecretKey(secretKey: string): Uint8Array {
  const trimmed = secretKey.trim()

  if (trimmed.startsWith('[')) {
    const parsed: unknown = JSON.parse(trimmed)

    if (!Array.isArray(parsed) || parsed.some((byte) => typeof byte !== 'number')) {
      throw new Error('Solana mock wallet: JSON secret key must be an array of byte numbers')
    }

    return Uint8Array.from(parsed as number[])
  }

  return decodeBase58(trimmed)
}

function signTransaction(keypair: Keypair, bytes: Buffer): string {
  const versioned = deserializeVersioned(bytes)

  if (versioned) {
    versioned.sign([keypair])

    return Buffer.from(versioned.serialize()).toString('base64')
  }

  const legacy = Transaction.from(bytes)
  legacy.partialSign(keypair)

  // CoW leaves the sponsor's signature slot empty until the back end fills it, so a transaction the
  // user has correctly signed still fails `verifySignatures`.
  return legacy.serialize({ requireAllSignatures: false, verifySignatures: false }).toString('base64')
}
