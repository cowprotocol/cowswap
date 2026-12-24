import { encodeFunctionData } from 'viem'

import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { ComposableCoWAbi } from '@cowprotocol/cowswap-abis'

import { fetchTwapOrdersFromSafe } from './fetchTwapOrdersFromSafe'

const SAFE = '0x1111111111111111111111111111111111111111'
const ZERO_HASH = `0x${'00'.repeat(32)}` as const
const CONTRACT = { address: SAFE, abi: ComposableCoWAbi, chainId: SupportedChainId.MAINNET } as const

const TWAP_DATA = encodeFunctionData({
  abi: ComposableCoWAbi,
  functionName: 'createWithContext',
  args: [{ handler: SAFE, salt: ZERO_HASH, staticInput: '0x' }, SAFE, '0x', true],
})

const QUEUE_TX = {
  safe: SAFE,
  safeTxHash: '0xpending',
  chainId: '1',
  nonce: '7',
  data: TWAP_DATA,
  txHash: null,
  created: '2026-12-20T00:00:00Z',
  confirmations: [{ owner: SAFE }],
}

const EXECUTED_TX = {
  safe: SAFE,
  safeTxHash: '0xexecuted',
  nonce: '6',
  data: TWAP_DATA,
  isExecuted: true,
  transactionHash: '0xonchain',
  submissionDate: '2026-12-19T00:00:00Z',
  executionDate: '2026-12-19T01:00:00Z',
  confirmationsRequired: 2,
  confirmations: [{ owner: SAFE }, { owner: SAFE }],
}

function mockSafeApi(queue: { status: number; body: unknown }): jest.Mock {
  const fetchMock = jest.fn(async (url: string) => {
    const { status, body } = url.includes('/queue/')
      ? queue
      : { status: 200, body: { count: 1, results: [EXECUTED_TX] } }

    return { ok: status < 400, status, json: async () => body }
  })
  global.fetch = fetchMock as unknown as typeof fetch

  return fetchMock
}

describe('fetchTwapOrdersFromSafe', () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
  })

  it('reads pending orders from the Queue Service and executed ones from the Transaction Service', async () => {
    const fetchMock = mockSafeApi({ status: 200, body: { count: 1, next: null, results: [QUEUE_TX] } })

    const { orders, complete, newestSubmissionDate } = await fetchTwapOrdersFromSafe(
      SupportedChainId.MAINNET,
      SAFE,
      CONTRACT,
    )

    expect(complete).toBe(true)
    expect(newestSubmissionDate).toBe(EXECUTED_TX.submissionDate)
    expect(orders.map((order) => order.safeTxParams)).toEqual([
      {
        safeTxHash: '0xpending',
        nonce: '7',
        isExecuted: false,
        submissionDate: QUEUE_TX.created,
        executionDate: null,
        confirmations: 1,
        confirmationsRequired: undefined,
      },
      {
        safeTxHash: '0xexecuted',
        nonce: '6',
        isExecuted: true,
        submissionDate: EXECUTED_TX.submissionDate,
        executionDate: EXECUTED_TX.executionDate,
        confirmations: 2,
        confirmationsRequired: 2,
      },
    ])

    const transactionServiceUrls = fetchMock.mock.calls
      .map(([url]) => url)
      .filter((url) => url.includes('/tx-service/'))
    expect(transactionServiceUrls).toHaveLength(1)
    expect(transactionServiceUrls[0]).toContain('executed=true')
  })

  it('marks the scan as incomplete when the Queue Service fails', async () => {
    mockSafeApi({ status: 503, body: { detail: 'Unavailable' } })

    const { orders, complete } = await fetchTwapOrdersFromSafe(SupportedChainId.MAINNET, SAFE, CONTRACT)

    expect(complete).toBe(false)
    expect(orders.map((order) => order.safeTxParams.safeTxHash)).toEqual(['0xexecuted'])
  })
})
