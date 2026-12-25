import { CHAIN_INFO } from '@cowprotocol/common-const'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import {
  fetchPendingSafeTransactions,
  getSafeTransaction,
  getSafeWebUrl,
  normalizeSafeError,
  SafeApiError,
} from './index'

const mockQueueGetTransaction = jest.fn()
const mockIndexerGetTransaction = jest.fn()

jest.mock('@safe-global/api-kit', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    queue: { getTransaction: mockQueueGetTransaction },
    indexer: { getTransaction: mockIndexerGetTransaction },
  })),
}))

const SAFE_ADDRESS = '0x000000000000000000000000000000000000dEaD'
const SAFE_TX_HASH = '0x' + 'a'.repeat(64)

describe('getSafeWebUrl', () => {
  it('uses the query-param format (safe= as query, not as path segment) on MAINNET', () => {
    const url = getSafeWebUrl(SupportedChainId.MAINNET, SAFE_ADDRESS, SAFE_TX_HASH)
    const mainnetPrefix = CHAIN_INFO[SupportedChainId.MAINNET].addressPrefix

    // The fix: safe identifier must be a query param, not a path segment.
    expect(url).toContain(`?safe=${mainnetPrefix}:${SAFE_ADDRESS}`)

    // The transactions/tx path must NOT contain the safe identifier as a path segment.
    expect(url).not.toContain(`/${mainnetPrefix}:${SAFE_ADDRESS}/transactions`)

    // The id query param must remain correct.
    expect(url).toContain(`&id=multisig_${SAFE_ADDRESS}_${SAFE_TX_HASH}`)
  })

  it('builds the full expected URL on MAINNET', () => {
    const url = getSafeWebUrl(SupportedChainId.MAINNET, SAFE_ADDRESS, SAFE_TX_HASH)
    const mainnetPrefix = CHAIN_INFO[SupportedChainId.MAINNET].addressPrefix

    expect(url).toBe(
      `https://app.safe.global/transactions/tx?safe=${mainnetPrefix}:${SAFE_ADDRESS}&id=multisig_${SAFE_ADDRESS}_${SAFE_TX_HASH}`,
    )
  })

  it('uses the query-param format on GNOSIS_CHAIN', () => {
    const url = getSafeWebUrl(SupportedChainId.GNOSIS_CHAIN, SAFE_ADDRESS, SAFE_TX_HASH)
    const gnosisPrefix = CHAIN_INFO[SupportedChainId.GNOSIS_CHAIN].addressPrefix

    expect(url).toContain(`?safe=${gnosisPrefix}:${SAFE_ADDRESS}`)
    expect(url).toContain(`&id=multisig_${SAFE_ADDRESS}_${SAFE_TX_HASH}`)
    expect(url).not.toContain(`/${gnosisPrefix}:${SAFE_ADDRESS}/transactions`)
  })

  it('uses the Safe short name on ROBINHOOD', () => {
    const url = getSafeWebUrl(SupportedChainId.ROBINHOOD, SAFE_ADDRESS, SAFE_TX_HASH)

    expect(url).toContain(`?safe=robinhood:${SAFE_ADDRESS}`)
  })
})

describe('normalizeSafeError', () => {
  it('preserves statusCode from Safe API errors', () => {
    const err: SafeApiError = Object.assign(new Error('Rate limit'), { statusCode: 429 })

    expect(normalizeSafeError(err)).toMatchObject({
      message: 'Rate limit',
      statusCode: 429,
    })
  })
})

describe('Safe Queue Service', () => {
  const originalFetch = global.fetch
  const fetchMock = jest.fn()

  const QUEUE_TX = {
    safe: SAFE_ADDRESS,
    safeTxHash: SAFE_TX_HASH,
    nonce: '7',
    data: null,
    txHash: null,
    created: '2026-12-20T00:00:00Z',
    confirmations: [{ owner: SAFE_ADDRESS }],
  }

  beforeEach(() => {
    fetchMock.mockReset()
    mockQueueGetTransaction.mockReset()
    mockIndexerGetTransaction.mockReset()
    global.fetch = fetchMock as unknown as typeof fetch
  })

  afterAll(() => {
    global.fetch = originalFetch
  })

  it('maps a pending transaction', async () => {
    mockQueueGetTransaction.mockResolvedValue(QUEUE_TX)

    await expect(getSafeTransaction(SupportedChainId.MAINNET, SAFE_TX_HASH)).resolves.toEqual({
      safe: SAFE_ADDRESS,
      safeTxHash: SAFE_TX_HASH,
      nonce: '7',
      data: null,
      submissionDate: '2026-12-20T00:00:00Z',
      isExecuted: false,
      transactionHash: null,
      confirmations: [{ owner: SAFE_ADDRESS }],
    })
    expect(mockIndexerGetTransaction).not.toHaveBeenCalled()
  })

  it('treats a transaction with an on-chain hash as executed', async () => {
    mockQueueGetTransaction.mockResolvedValue({ ...QUEUE_TX, txHash: '0xonchain' })

    await expect(getSafeTransaction(SupportedChainId.MAINNET, SAFE_TX_HASH)).resolves.toMatchObject({
      isExecuted: true,
      transactionHash: '0xonchain',
    })
  })

  it('falls back to the Transaction Service for transactions that were never proposed', async () => {
    const executed = { safeTxHash: SAFE_TX_HASH, isExecuted: true }
    mockQueueGetTransaction.mockRejectedValue(
      Object.assign(new Error('MultisigTransaction not found.'), { statusCode: 404 }),
    )
    mockIndexerGetTransaction.mockResolvedValue(executed)

    await expect(getSafeTransaction(SupportedChainId.MAINNET, SAFE_TX_HASH)).resolves.toBe(executed)
    expect(mockIndexerGetTransaction).toHaveBeenCalledWith(SAFE_TX_HASH, { chainId: 1n })
  })

  it('does not fall back on other errors', async () => {
    mockQueueGetTransaction.mockRejectedValue(Object.assign(new Error('Unavailable'), { statusCode: 503 }))

    await expect(getSafeTransaction(SupportedChainId.MAINNET, SAFE_TX_HASH)).rejects.toMatchObject({ statusCode: 503 })
    expect(mockIndexerGetTransaction).not.toHaveBeenCalled()
  })

  it('lists pending transactions of a single chain, including the superseded ones', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ count: 1, next: 'next-page', results: [QUEUE_TX] }),
    })

    const page = await fetchPendingSafeTransactions(SupportedChainId.GNOSIS_CHAIN, SAFE_ADDRESS)

    expect(page.next).toBe('next-page')
    expect(page.results).toEqual([expect.objectContaining({ safeTxHash: SAFE_TX_HASH, isExecuted: false })])

    const url = new URL(fetchMock.mock.calls[0][0])
    expect(url.pathname).toBe(`/queue/api/v1/safes/${SAFE_ADDRESS}/multisig-transactions`)
    expect(Object.fromEntries(url.searchParams)).toEqual({ chainId: '100', executed: 'false', limit: '100' })
  })
})
