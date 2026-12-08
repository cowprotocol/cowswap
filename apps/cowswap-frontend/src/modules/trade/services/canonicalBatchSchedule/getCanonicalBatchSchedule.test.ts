import { backendEnv } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { orderBookApi } from 'cowSdk'

import {
  CANONICAL_BATCH_SCHEDULE_REQUEST_TIMEOUT_MS,
  CanonicalBatchSchedule,
  fetchCanonicalBatchSchedule,
  getOptimisticCanonicalBatchSchedule,
} from './getCanonicalBatchSchedule'

jest.mock('cowSdk', () => ({
  orderBookApi: {
    getCanonicalBatchSchedule: jest.fn(),
  },
}))

const getCanonicalBatchSchedule = orderBookApi.getCanonicalBatchSchedule as jest.MockedFunction<
  typeof orderBookApi.getCanonicalBatchSchedule
>

const schedule: CanonicalBatchSchedule = {
  nextBatch: 1_700_000_240,
  nextBatchValidTo: 1_700_000_600,
  intervalSeconds: 300,
}

const responseSchedule = {
  intervalSeconds: 300,
  nextBatch: 1_700_000_240,
  nextBatchValidTo: 1_700_000_900,
  secondsUntilNextBatch: 55,
}

describe('fetchCanonicalBatchSchedule', () => {
  afterEach(() => {
    jest.useRealTimers()
    getCanonicalBatchSchedule.mockReset()
  })

  it('asks the orderbook client for that chain and env', async () => {
    getCanonicalBatchSchedule.mockResolvedValue(responseSchedule)

    await fetchCanonicalBatchSchedule(SupportedChainId.MAINNET)
    await fetchCanonicalBatchSchedule(SupportedChainId.GNOSIS_CHAIN)
    await fetchCanonicalBatchSchedule(SupportedChainId.BASE)

    expect(getCanonicalBatchSchedule.mock.calls).toEqual([
      [{ chainId: SupportedChainId.MAINNET, env: backendEnv }],
      [{ chainId: SupportedChainId.GNOSIS_CHAIN, env: backendEnv }],
      [{ chainId: SupportedChainId.BASE, env: backendEnv }],
    ])
  })

  it('keeps nextBatch, nextBatchValidTo, and intervalSeconds', async () => {
    getCanonicalBatchSchedule.mockResolvedValue(responseSchedule)

    await expect(fetchCanonicalBatchSchedule(SupportedChainId.MAINNET)).resolves.toEqual({
      intervalSeconds: 300,
      nextBatch: 1_700_000_240,
      nextBatchValidTo: 1_700_000_900,
    })
  })

  it('propagates an orderbook error', async () => {
    getCanonicalBatchSchedule.mockRejectedValue(new Error('canonical_batch_schedule failed with 404'))

    await expect(fetchCanonicalBatchSchedule(SupportedChainId.MAINNET)).rejects.toThrow(
      'canonical_batch_schedule failed with 404',
    )
  })

  it('rejects a stalled request when the timeout elapses', async () => {
    jest.useFakeTimers()
    getCanonicalBatchSchedule.mockReturnValue(new Promise(() => undefined))

    const pending = fetchCanonicalBatchSchedule(SupportedChainId.MAINNET)
    let settled = false
    const result = pending.then(
      () => {
        settled = true
        throw new Error('stalled request resolved')
      },
      (error: unknown) => {
        settled = true
        return error
      },
    )

    await jest.advanceTimersByTimeAsync(CANONICAL_BATCH_SCHEDULE_REQUEST_TIMEOUT_MS - 1)

    expect(settled).toBe(false)

    await jest.advanceTimersByTimeAsync(1)

    await expect(result).resolves.toMatchObject({ name: 'TimeoutError' })
  })

  it('rejects when the caller signal aborts', async () => {
    const controller = new AbortController()
    getCanonicalBatchSchedule.mockReturnValue(new Promise(() => undefined))

    const pending = fetchCanonicalBatchSchedule(SupportedChainId.MAINNET, controller.signal)
    const result = pending.then(
      () => {
        throw new Error('aborted request resolved')
      },
      (error: unknown) => error,
    )

    controller.abort()

    await expect(result).resolves.toMatchObject({ name: 'AbortError' })
  })
})

describe('getOptimisticCanonicalBatchSchedule', () => {
  it('keeps the schedule while the batch is still ahead', () => {
    expect(getOptimisticCanonicalBatchSchedule(schedule, 1_700_000_239_000)).toEqual(schedule)
  })

  it('steps one interval forward when the batch is due', () => {
    expect(getOptimisticCanonicalBatchSchedule(schedule, schedule.nextBatch * 1_000)).toEqual({
      nextBatch: schedule.nextBatch + schedule.intervalSeconds,
      nextBatchValidTo: schedule.nextBatchValidTo + schedule.intervalSeconds,
      intervalSeconds: schedule.intervalSeconds,
    })
  })

  it('steps across the intervals that passed before the refetch resolves', () => {
    const nowMs = (schedule.nextBatch + schedule.intervalSeconds + 10) * 1_000

    expect(getOptimisticCanonicalBatchSchedule(schedule, nowMs)).toEqual({
      nextBatch: schedule.nextBatch + schedule.intervalSeconds * 2,
      nextBatchValidTo: schedule.nextBatchValidTo + schedule.intervalSeconds * 2,
      intervalSeconds: schedule.intervalSeconds,
    })
  })
})
