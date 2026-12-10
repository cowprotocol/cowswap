import { EnrichedOrder, ETH_ADDRESS, Order, SupportedChainId } from '@cowprotocol/cow-sdk'

import { orderBookApi } from 'cowSdk'

import { getOrdersByUids } from './getOrdersByUids'

jest.mock('cowSdk', () => ({
  orderBookApi: {
    getOrderLink: jest.fn((uid: string) => `https://api.cow.fi/mainnet/api/v1/orders/${uid}`),
    getOrder: jest.fn(),
  },
}))

const getOrderLinkMock = orderBookApi.getOrderLink as jest.MockedFunction<typeof orderBookApi.getOrderLink>
const getOrderMock = orderBookApi.getOrder as jest.MockedFunction<typeof orderBookApi.getOrder>

const BY_UIDS_URL = 'https://api.cow.fi/mainnet/api/v1/orders/by_uids'

function buildOrder(overrides: Partial<Order> = {}): Order {
  return {
    uid: '0xuid',
    owner: '0xowner',
    sellToken: '0xsell',
    feeAmount: '0',
    executedFeeAmount: '1',
    executedFee: '2',
    executedSellAmount: '100',
    executedSellAmountBeforeFees: '100',
    validTo: 1,
    ...overrides,
  } as Order
}

function mockFetch(...bodies: unknown[]): jest.SpyInstance {
  const spy = jest.spyOn(globalThis, 'fetch')

  bodies.forEach((body) => spy.mockResolvedValueOnce({ ok: true, json: async () => body } as Response))

  return spy
}

describe('getOrdersByUids', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    jest.clearAllMocks()
  })

  it('sends one POST per 128 UIDs and drops the UIDs the order book reports as errors', async () => {
    const uids = Array.from({ length: 130 }, (_, i) => `0x${i}`)
    const fetchSpy = mockFetch([{ order: buildOrder({ uid: '0x0' }) }], [{ error: { uid: '0x129', description: 'x' } }])

    const orders = await getOrdersByUids(SupportedChainId.MAINNET, uids)

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(fetchSpy.mock.calls.map(([url]) => url)).toEqual([BY_UIDS_URL, BY_UIDS_URL])
    expect(fetchSpy.mock.calls.map(([, init]) => JSON.parse(String(init?.body)).length)).toEqual([128, 2])
    expect(orders).toEqual([expect.objectContaining({ uid: '0x0', totalFee: '3' })])
  })

  it('applies the SDK transform to EthFlow orders', async () => {
    const ethflowData = { userValidTo: 123, refundTxHash: null } as Order['ethflowData']
    mockFetch([{ order: buildOrder({ ethflowData, onchainUser: '0xuser' }) }])

    const [order] = await getOrdersByUids(SupportedChainId.MAINNET, ['0xuid'])

    expect(order).toMatchObject({ validTo: 123, owner: '0xuser', sellToken: ETH_ADDRESS })
  })

  it('leaves `env` out of the context unless given, so the SDK keeps its own env', async () => {
    mockFetch([], [])

    await getOrdersByUids(SupportedChainId.MAINNET, ['0xa'])
    await getOrdersByUids(SupportedChainId.MAINNET, ['0xb'], 'prod')

    expect(getOrderLinkMock.mock.calls.map(([, context]) => context)).toStrictEqual([
      { chainId: SupportedChainId.MAINNET },
      { chainId: SupportedChainId.MAINNET, env: 'prod' },
    ])
  })

  it('keeps the orders of the chunks whose request succeeds', async () => {
    const uids = Array.from({ length: 130 }, (_, i) => `0x${i}`)
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({ ok: true, json: async () => [{ order: buildOrder({ uid: '0x0' }) }] } as Response)
      .mockResolvedValueOnce({ ok: false, status: 429 } as Response)

    const orders = await getOrdersByUids(SupportedChainId.MAINNET, uids)

    expect(orders.map(({ uid }) => uid)).toEqual(['0x0'])
  })

  it('fetches Solana orders one by one, skipping the ones that fail', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch')
    const order = { uid: '0xa' } as EnrichedOrder
    getOrderMock.mockResolvedValueOnce(order).mockRejectedValueOnce(new Error('not found'))

    const orders = await getOrdersByUids(SupportedChainId.SOLANA, ['0xa', '0xb'])

    expect(orders).toEqual([order])
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
