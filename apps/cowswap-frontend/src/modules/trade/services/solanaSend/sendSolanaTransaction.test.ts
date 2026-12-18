/**
 * PublicKey.isOnCurve misreports every point as on-curve under jsdom, exhausting findProgramAddressSync's bumps.
 * @jest-environment node
 */
import {
  buildComputeBudgetInstructions,
  getRuntimeDefaultComputeUnitLimit,
  resolveSolanaComputeBudget,
} from '@cowprotocol/sdk-trading-solana'

import {
  Connection,
  PublicKey,
  TransactionInstruction,
  TransactionMessage,
  VersionedTransaction,
} from '@solana/web3.js'

import { sendSolanaTransaction } from './sendSolanaTransaction'

import type { Provider as SolanaProvider } from '@reown/appkit-adapter-solana/react'

// Only the resolver is mocked: it is the half that talks to the network. The real
// `buildComputeBudgetInstructions` stays, so a change to what it emits fails here.
jest.mock('@cowprotocol/sdk-trading-solana', () => ({
  ...jest.requireActual('@cowprotocol/sdk-trading-solana'),
  resolveSolanaComputeBudget: jest.fn(),
}))

const COMPUTE_BUDGET = { unitLimit: 110_000, unitPriceMicroLamports: 10_000 }

const mockResolveSolanaComputeBudget = jest.mocked(resolveSolanaComputeBudget)

const OWNER = new PublicKey('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM')
const BLOCKHASH = 'GHtXQBsoZHVnNFa9YevAzFr17DJjgHXk3ycTKD5xD3Zi'
const LAST_VALID_BLOCK_HEIGHT = 1_234
const HASH = '4hXTCkRzt9WyecNzV1XPgCDfGAZzQKNxLXgynz5QDuWWPSAZBZSHptvWRL3BjCvzUXRdKvHL2b7yGrRQcWyaqsaB'

function createConnection(): Connection {
  return {
    getLatestBlockhash: jest
      .fn()
      .mockResolvedValue({ blockhash: BLOCKHASH, lastValidBlockHeight: LAST_VALID_BLOCK_HEIGHT }),
  } as unknown as Connection
}

function createProvider(sendTransaction: jest.Mock): SolanaProvider {
  return { sendTransaction } as unknown as SolanaProvider
}

function dummyInstruction(): TransactionInstruction {
  return new TransactionInstruction({ keys: [], programId: OWNER, data: Buffer.from([]) })
}

function sentInstructions(sendTransaction: jest.Mock, call = 0): TransactionInstruction[] {
  const [transaction] = sendTransaction.mock.calls[call] as [VersionedTransaction]

  return TransactionMessage.decompile(transaction.message).instructions
}

describe('sendSolanaTransaction', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockResolveSolanaComputeBudget.mockResolvedValue(COMPUTE_BUDGET)
  })

  // A wallet sets its own budget on a transaction that carries none, and on a self-paid transaction
  // the owner pays for it.
  it('carries the resolved compute budget ahead of the callers own instructions', async () => {
    const sendTransaction = jest.fn().mockResolvedValue(HASH)
    const instruction = dummyInstruction()

    await sendSolanaTransaction(createConnection(), createProvider(sendTransaction), OWNER, [instruction])

    expect(sentInstructions(sendTransaction)).toEqual([...buildComputeBudgetInstructions(COMPUTE_BUDGET), instruction])
  })

  it('prices the bundle it is about to send, naming the owner as the payer', async () => {
    const connection = createConnection()
    const instructions = [dummyInstruction(), dummyInstruction()]

    await sendSolanaTransaction(connection, createProvider(jest.fn().mockResolvedValue(HASH)), OWNER, instructions)

    expect(mockResolveSolanaComputeBudget).toHaveBeenCalledWith(
      connection,
      expect.objectContaining({ instructions, feePayer: OWNER }),
    )
  })

  // The SDK's own fallback fits one order creation. A cancellation batch takes this same path, and
  // capped there it would fail on-chain after the owner signed — so the fallback has to scale with
  // the bundle, counting the two compute budget instructions this function prepends.
  it('asks for a fallback sized to the bundle, not the creation-sized default', async () => {
    const instructions = Array.from({ length: 20 }, dummyInstruction)

    await sendSolanaTransaction(
      createConnection(),
      createProvider(jest.fn().mockResolvedValue(HASH)),
      OWNER,
      instructions,
    )

    expect(mockResolveSolanaComputeBudget).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ fallbackUnitLimit: getRuntimeDefaultComputeUnitLimit(22) }),
    )
  })

  it('returns the hash with the blockhash the transaction was built on', async () => {
    const result = await sendSolanaTransaction(
      createConnection(),
      createProvider(jest.fn().mockResolvedValue(HASH)),
      OWNER,
      [dummyInstruction()],
    )

    expect(result).toEqual({ hash: HASH, blockhash: BLOCKHASH, lastValidBlockHeight: LAST_VALID_BLOCK_HEIGHT })
  })

  // Pricing is what the retry is not for: re-resolving would cost two more round trips and could
  // append a second budget to a batch that already carries one.
  it('resolves the budget once across retries, without duplicating it', async () => {
    const sendTransaction = jest.fn().mockRejectedValueOnce(new Error('Blockhash not found')).mockResolvedValue(HASH)
    const instruction = dummyInstruction()

    await sendSolanaTransaction(createConnection(), createProvider(sendTransaction), OWNER, [instruction])

    expect(mockResolveSolanaComputeBudget).toHaveBeenCalledTimes(1)
    expect(sendTransaction).toHaveBeenCalledTimes(2)
    expect(sentInstructions(sendTransaction, 1)).toEqual([
      ...buildComputeBudgetInstructions(COMPUTE_BUDGET),
      instruction,
    ])
  })

  it('gives up after three attempts on a blockhash that keeps expiring', async () => {
    const sendTransaction = jest.fn().mockRejectedValue(new Error('Block height exceeded'))

    await expect(
      sendSolanaTransaction(createConnection(), createProvider(sendTransaction), OWNER, [dummyInstruction()]),
    ).rejects.toThrow('Block height exceeded')
    expect(sendTransaction).toHaveBeenCalledTimes(3)
  })

  it('rethrows anything that is not an expired blockhash', async () => {
    const sendTransaction = jest.fn().mockRejectedValue(new Error('User rejected the request'))

    await expect(
      sendSolanaTransaction(createConnection(), createProvider(sendTransaction), OWNER, [dummyInstruction()]),
    ).rejects.toThrow('User rejected the request')
    expect(sendTransaction).toHaveBeenCalledTimes(1)
  })

  // The budget would otherwise be the whole transaction: a cancellation whose selection emptied out
  // would reach the wallet as a no-op, for a fee.
  it('refuses an empty batch before pricing it', async () => {
    const sendTransaction = jest.fn()

    await expect(sendSolanaTransaction(createConnection(), createProvider(sendTransaction), OWNER, [])).rejects.toThrow(
      'No instructions',
    )
    expect(mockResolveSolanaComputeBudget).not.toHaveBeenCalled()
    expect(sendTransaction).not.toHaveBeenCalled()
  })
})
