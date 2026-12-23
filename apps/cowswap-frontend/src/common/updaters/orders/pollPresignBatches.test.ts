import { Config } from 'wagmi'
import { getCallsStatus, getConnection } from 'wagmi/actions'

import { USDC_MAINNET, USDT } from '@cowprotocol/common-const'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { OrderStatus, resolvePresignBatch } from 'legacy/state/orders/actions'
import { generateOrder } from 'legacy/state/orders/mocks'

import { pollPresignBatches } from './pollPresignBatches'

jest.mock('wagmi/actions', () => ({ getCallsStatus: jest.fn(), getConnection: jest.fn() }))

const account = '0x1111111111111111111111111111111111111111'
const chainId = SupportedChainId.MAINNET
const connector = { id: 'wallet', uid: 'connector-uid' }
const connection = { address: account, chainId, connector } as ReturnType<typeof getConnection>
const config = {} as Config
const dispatch = jest.fn()
const order = {
  ...generateOrder({ owner: account, sellToken: USDT, buyToken: USDC_MAINNET }),
  owner: account,
  status: OrderStatus.PRESIGNATURE_PENDING,
  presignBatch: { id: 'batch-id', connectorId: connector.id },
}

type CallsStatus = Awaited<ReturnType<typeof getCallsStatus>>
const successfulStatus = {
  id: 'batch-id',
  chainId,
  atomic: true,
  status: 'success',
  statusCode: 200,
  version: '2.0.0',
  receipts: [{ status: 'success' }],
} as CallsStatus

describe('pollPresignBatches', () => {
  beforeEach(() => {
    jest.resetAllMocks()
    jest.mocked(getConnection).mockReturnValue(connection)
    jest.mocked(getCallsStatus).mockResolvedValue(successfulStatus)
  })

  it('resolves a successful atomic bundle', async () => {
    await pollPresignBatches(config, chainId, [order], dispatch)
    expect(getCallsStatus).toHaveBeenCalledWith(config, { id: 'batch-id', connector })
    expect(dispatch).toHaveBeenCalledWith(
      resolvePresignBatch({ chainId, orderId: order.id, batchId: 'batch-id', status: 'success' }),
    )
  })

  it.each([400, 500, 600])('resolves terminal failure status %s', async (statusCode) => {
    jest.mocked(getCallsStatus).mockResolvedValue({ ...successfulStatus, status: 'failure', statusCode })
    await pollPresignBatches(config, chainId, [order], dispatch)
    expect(dispatch).toHaveBeenCalledWith(
      resolvePresignBatch({ chainId, orderId: order.id, batchId: 'batch-id', status: 'failure' }),
    )
  })

  it.each([
    { status: 'pending', statusCode: 100 },
    { id: 'other-id' },
    { chainId: 100 },
    { atomic: false },
    { receipts: [] },
  ] as Partial<CallsStatus>[])('ignores non-confirming status %o', async (override) => {
    jest.mocked(getCallsStatus).mockResolvedValue({ ...successfulStatus, ...override })
    await pollPresignBatches(config, chainId, [order], dispatch)
    expect(dispatch).not.toHaveBeenCalled()
  })

  it('does not query the wrong wallet or a Safe transaction hash', async () => {
    await pollPresignBatches(
      config,
      chainId,
      [
        { ...order, presignBatch: { id: 'batch-id', connectorId: 'other-wallet' } },
        { ...order, presignBatch: undefined, presignGnosisSafeTxHash: 'safe-hash' },
        { ...order, owner: '0x2222222222222222222222222222222222222222' },
      ],
      dispatch,
    )
    expect(getCallsStatus).not.toHaveBeenCalled()
  })

  it('ignores a response if the connection changed while the status request was pending', async () => {
    jest
      .mocked(getConnection)
      .mockReturnValueOnce(connection)
      .mockReturnValue({
        ...connection,
        chainId: 100,
      } as ReturnType<typeof getConnection>)
    await pollPresignBatches(config, chainId, [order], dispatch)
    expect(dispatch).not.toHaveBeenCalled()
  })

  it('does not repeat a status request that is still in flight', async () => {
    let respond: (status: CallsStatus) => void = () => undefined
    jest.mocked(getCallsStatus).mockReturnValueOnce(new Promise((resolve) => (respond = resolve)))

    const firstPoll = pollPresignBatches(config, chainId, [order], dispatch)
    await pollPresignBatches(config, chainId, [order], dispatch)
    expect(getCallsStatus).toHaveBeenCalledTimes(1)

    respond(successfulStatus)
    await firstPoll
    await pollPresignBatches(config, chainId, [order], dispatch)
    expect(getCallsStatus).toHaveBeenCalledTimes(2)
  })

  it('retries after a timeout and still applies a late answer', async () => {
    jest.useFakeTimers()
    let respond: (status: CallsStatus) => void = () => undefined
    jest.mocked(getCallsStatus).mockReturnValueOnce(new Promise((resolve) => (respond = resolve)))

    const timedOutPoll = pollPresignBatches(config, chainId, [order], dispatch)
    await jest.advanceTimersByTimeAsync(10_000)
    await timedOutPoll
    expect(dispatch).not.toHaveBeenCalled()

    respond(successfulStatus)
    await jest.advanceTimersByTimeAsync(0)
    expect(dispatch).toHaveBeenCalledTimes(1)

    await pollPresignBatches(config, chainId, [order], dispatch)
    expect(getCallsStatus).toHaveBeenCalledTimes(2)
    jest.useRealTimers()
  })

  it('polls an order that is still signing even if its batch already has a saved outcome', async () => {
    const restoredOrder = { ...order, presignBatch: { ...order.presignBatch, status: 'success' as const } }
    await pollPresignBatches(config, chainId, [restoredOrder], dispatch)
    expect(dispatch).toHaveBeenCalledTimes(1)
  })

  it('keeps an order pending when the RPC fails', async () => {
    jest.mocked(getCallsStatus).mockRejectedValue(new Error('RPC unavailable'))
    await pollPresignBatches(config, chainId, [order], dispatch)
    expect(dispatch).not.toHaveBeenCalled()
  })
})
