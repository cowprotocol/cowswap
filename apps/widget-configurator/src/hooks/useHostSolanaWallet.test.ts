/**
 * @solana/web3.js rejects jsdom's `Buffer`: it comes from another realm, so `instanceof Uint8Array`
 * is false and every buffer-layout encode throws.
 * @jest-environment node
 */
import {
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionMessage,
  VersionedTransaction,
} from '@solana/web3.js'

import { toSolanaProvider } from './useHostSolanaWallet'

import type { Provider as AppKitSolanaProvider } from '@reown/appkit-adapter-solana/react'

// The module under test pulls AppKit in at import time, and its ESM build is not transformed here.
jest.mock('@reown/appkit/react', () => ({ useAppKitAccount: jest.fn(), useAppKitProvider: jest.fn() }))
jest.mock('@reown/appkit-controllers/react', () => ({ useDisconnect: jest.fn() }))
jest.mock('../wagmiConfig', () => ({ reownAppKit: { open: jest.fn() } }))

const PAYER = Keypair.generate()

/** The other wire format, which has to keep working: a wallet may still hand one over. */
function legacyTransactionBase64(): string {
  const transaction = new Transaction({
    feePayer: PAYER.publicKey,
    recentBlockhash: PublicKey.default.toBase58(),
  }).add(SystemProgram.transfer({ fromPubkey: PAYER.publicKey, toPubkey: PAYER.publicKey, lamports: 1 }))

  return transaction.serialize({ requireAllSignatures: false, verifySignatures: false }).toString('base64')
}

/** A v0 transaction, which is what `buildSolanaTransaction` produces for every Solana order. */
function versionedTransactionBase64(): string {
  const message = new TransactionMessage({
    payerKey: PAYER.publicKey,
    recentBlockhash: PublicKey.default.toBase58(),
    instructions: [SystemProgram.transfer({ fromPubkey: PAYER.publicKey, toPubkey: PAYER.publicKey, lamports: 1 })],
  }).compileToV0Message()

  return Buffer.from(new VersionedTransaction(message).serialize()).toString('base64')
}

describe('toSolanaProvider', () => {
  it('signs the versioned transactions the widget actually sends', async () => {
    const signAllTransactions = jest.fn(async (transactions: unknown[]) => transactions)
    const provider = { signAllTransactions } as unknown as AppKitSolanaProvider

    const transactionBase64 = versionedTransactionBase64()
    const address = PAYER.publicKey.toBase58()
    const signed = await toSolanaProvider(provider, address).signTransactions([transactionBase64], address)

    // The wallet is handed the transaction rather than an exception: `Transaction.from` parses only
    // the legacy wire format and chokes on the version prefix a v0 message carries.
    expect(signAllTransactions.mock.calls[0][0][0]).toBeInstanceOf(VersionedTransaction)
    // And it survives the round trip, so the widget gets back something it can send.
    expect(signed[0]).toBe(transactionBase64)
  })

  it('still round-trips a legacy transaction byte for byte', async () => {
    const signAllTransactions = jest.fn(async (transactions: unknown[]) => transactions)
    const provider = { signAllTransactions } as unknown as AppKitSolanaProvider

    const transactionBase64 = legacyTransactionBase64()
    const address = PAYER.publicKey.toBase58()
    const signed = await toSolanaProvider(provider, address).signTransactions([transactionBase64], address)

    expect(signed[0]).toBe(transactionBase64)
  })

  it('refuses to sign for an account other than the one it was built around', async () => {
    const signAllTransactions = jest.fn(async (transactions: unknown[]) => transactions)
    const provider = { signAllTransactions } as unknown as AppKitSolanaProvider

    // This provider signs with whatever AppKit currently holds, so a request naming another account
    // has to be refused rather than answered with the wrong signer.
    await expect(
      toSolanaProvider(provider, PAYER.publicKey.toBase58()).signTransactions([versionedTransactionBase64()], 'other'),
    ).rejects.toThrow('can no longer sign for other')
    expect(signAllTransactions).not.toHaveBeenCalled()
  })
})
