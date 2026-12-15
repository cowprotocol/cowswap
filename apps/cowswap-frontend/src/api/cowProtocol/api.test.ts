import { EnrichedOrder, SolverCompetitionResponse, SupportedChainId } from '@cowprotocol/cow-sdk'

import { orderBookApi } from 'cowSdk'

import { getOrdersByUids, getSolverCompetition } from './api'

jest.mock('cowSdk', () => ({
  orderBookApi: {
    getSolverCompetition: jest.fn(),
    getOrdersByUids: jest.fn(),
    getOrder: jest.fn(),
  },
}))

const getSolverCompetitionMock = orderBookApi.getSolverCompetition as jest.MockedFunction<
  typeof orderBookApi.getSolverCompetition
>
const getOrdersByUidsMock = orderBookApi.getOrdersByUids as jest.MockedFunction<typeof orderBookApi.getOrdersByUids>
const getOrderMock = orderBookApi.getOrder as jest.MockedFunction<typeof orderBookApi.getOrder>

const CHAIN_ID = SupportedChainId.MAINNET
const TX_HASH = '0xsettle'

describe('getSolverCompetition', () => {
  beforeEach(() => {
    getSolverCompetitionMock.mockReset()
  })

  it('loads the competition for a settlement tx hash', async () => {
    const competition = { auctionId: 42 } as SolverCompetitionResponse
    getSolverCompetitionMock.mockResolvedValue(competition)

    await expect(getSolverCompetition(CHAIN_ID, TX_HASH)).resolves.toBe(competition)
    expect(getSolverCompetitionMock).toHaveBeenCalledWith(TX_HASH, { chainId: CHAIN_ID })
  })

  it('returns undefined when the order book request fails', async () => {
    getSolverCompetitionMock.mockRejectedValue(new Error('not indexed'))

    await expect(getSolverCompetition(CHAIN_ID, TX_HASH)).resolves.toBeUndefined()
  })
})

describe('getOrdersByUids', () => {
  beforeEach(() => {
    getOrdersByUidsMock.mockReset()
    getOrderMock.mockReset()
  })

  it('returns the found orders and drops the UIDs the order book reports as errors', async () => {
    const order = { uid: '0xa' } as EnrichedOrder
    getOrdersByUidsMock.mockResolvedValue([{ order }, { error: { uid: '0xb', description: 'x' } }])

    await expect(getOrdersByUids(CHAIN_ID, ['0xa', '0xb'])).resolves.toEqual([order])
  })

  it('leaves `env` out of the context unless given, so the SDK keeps its own env', async () => {
    getOrdersByUidsMock.mockResolvedValue([])

    await getOrdersByUids(CHAIN_ID, ['0xa'])
    await getOrdersByUids(CHAIN_ID, ['0xb'], 'prod')

    expect(getOrdersByUidsMock.mock.calls.map(([, context]) => context)).toStrictEqual([
      { chainId: CHAIN_ID },
      { chainId: CHAIN_ID, env: 'prod' },
    ])
  })

  it('returns no orders when the request fails', async () => {
    getOrdersByUidsMock.mockRejectedValue(new Error('429'))

    await expect(getOrdersByUids(CHAIN_ID, ['0xa'])).resolves.toEqual([])
  })

  it('fetches Solana orders one by one, skipping the ones that fail', async () => {
    const order = { uid: '0xa' } as EnrichedOrder
    getOrderMock.mockResolvedValueOnce(order).mockRejectedValueOnce(new Error('not found'))

    await expect(getOrdersByUids(SupportedChainId.SOLANA, ['0xa', '0xb'])).resolves.toEqual([order])
    expect(getOrdersByUidsMock).not.toHaveBeenCalled()
  })
})
