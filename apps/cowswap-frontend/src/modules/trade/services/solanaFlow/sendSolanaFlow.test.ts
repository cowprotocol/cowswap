/**
 * PublicKey.isOnCurve misreports every point as on-curve under jsdom, exhausting findProgramAddressSync's bumps.
 * @jest-environment node
 */
import {
  ComputeBudgetProgram,
  Connection,
  PublicKey,
  TransactionInstruction,
  TransactionMessage,
  VersionedTransaction,
} from '@solana/web3.js'

import { sendSolanaFlow, SolanaFlowContext } from './sendSolanaFlow'
import { SolanaFlowStep } from './types'

import type { Provider as SolanaProvider } from '@reown/appkit-adapter-solana/react'

const OWNER = new PublicKey('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM')
const SIGNATURE = '5x8VXqZ8pQ2mJ7Yb1kL3nR4tW6uH9dF2sG5cA7eB1vN3mK4pQ8rT2yU6iO9aS1dF'
const BLOCKHASH = 'GHtXQBsoZHVnNFa9YevAzFr17DJjgHXk3ycTKD5xD3Zi'
const LAST_VALID_BLOCK_HEIGHT = 1_234
const ORDER_ID = '0x' + 'ab'.repeat(32)

interface Harness {
  context: SolanaFlowContext
  sentTransactions: VersionedTransaction[]
  addTransaction: jest.Mock
}

function createHarness(): Harness {
  const sentTransactions: VersionedTransaction[] = []

  const connection = {
    getLatestBlockhash: jest
      .fn()
      .mockResolvedValue({ blockhash: BLOCKHASH, lastValidBlockHeight: LAST_VALID_BLOCK_HEIGHT }),
  } as unknown as Connection

  const provider = {
    sendTransaction: jest.fn(async (transaction: VersionedTransaction) => {
      sentTransactions.push(transaction)

      return SIGNATURE
    }),
  } as unknown as SolanaProvider

  const addTransaction = jest.fn()

  return { context: { connection, provider, owner: OWNER, addTransaction }, sentTransactions, addTransaction }
}

function dummyInstruction(): TransactionInstruction {
  return new TransactionInstruction({ keys: [], programId: OWNER, data: Buffer.from([]) })
}

function orderStep(instructions: TransactionInstruction[], summary: string): SolanaFlowStep {
  return { instructions, summary, fundedAccounts: [], createdOrderId: ORDER_ID }
}

// Every self-paid send prepends a compute budget no step asked for; this file is about the steps.
function plannedInstructionsOf(transaction: VersionedTransaction): TransactionInstruction[] {
  return TransactionMessage.decompile(transaction.message).instructions.filter(
    ({ programId }) => !programId.equals(ComputeBudgetProgram.programId),
  )
}

function step(instructions: TransactionInstruction[], summary: string): SolanaFlowStep {
  return { instructions, summary, fundedAccounts: [] }
}

describe('sendSolanaFlow', () => {
  it('throws when given no steps', async () => {
    const { context } = createHarness()

    await expect(sendSolanaFlow(context, [])).rejects.toThrow('sendSolanaFlow: no steps to send')
  })

  it("flattens every step's instructions into a single transaction, in order", async () => {
    const { context, sentTransactions } = createHarness()
    const [ixA, ixB, ixC] = [dummyInstruction(), dummyInstruction(), dummyInstruction()]

    await sendSolanaFlow(context, [step([ixA, ixB], 'Wrap 1 SOL'), step([ixC], 'Approve WSOL')])

    expect(plannedInstructionsOf(sentTransactions[0])).toEqual([ixA, ixB, ixC])
  })

  it('records one transaction joining every step summary', async () => {
    const { context, addTransaction } = createHarness()

    await sendSolanaFlow(context, [
      step([dummyInstruction()], 'Wrap 1 SOL'),
      step([dummyInstruction()], 'Approve WSOL'),
    ])

    expect(addTransaction).toHaveBeenCalledWith({
      hash: SIGNATURE,
      summary: 'Wrap 1 SOL, Approve WSOL',
      solanaOrderCreation: undefined,
      data: { lastValidBlockHeight: LAST_VALID_BLOCK_HEIGHT },
    })
  })

  // The activity list hides order-creation transactions and shows the order instead, so the tag has to
  // track what was actually bundled: mis-tagging a wrap- or delegate-only transaction would make a real
  // transaction disappear from activity and suppress its confirmation event.
  it('tags the transaction when a step creates an order', async () => {
    const { context, addTransaction } = createHarness()

    await sendSolanaFlow(context, [
      step([dummyInstruction()], 'Wrap 1 SOL'),
      orderStep([dummyInstruction()], 'Swap SOL for USDC'),
    ])

    // The id, not just a flag: it is the only link back to the order, which has to be failed if this
    // transaction never lands.
    expect(addTransaction).toHaveBeenCalledWith(expect.objectContaining({ solanaOrderCreation: { orderId: ORDER_ID } }))
  })

  it('leaves a wrap- or delegate-only transaction untagged, so it stays visible in activity', async () => {
    const { context, addTransaction } = createHarness()

    await sendSolanaFlow(context, [step([dummyInstruction()], 'Wrap 1 SOL')])

    expect(addTransaction).toHaveBeenCalledWith(expect.objectContaining({ solanaOrderCreation: undefined }))
  })

  it('returns the transaction hash', async () => {
    const { context } = createHarness()

    const result = await sendSolanaFlow(context, [step([dummyInstruction()], 'Wrap 1 SOL')])

    expect(result).toEqual({ hash: SIGNATURE })
  })
})
