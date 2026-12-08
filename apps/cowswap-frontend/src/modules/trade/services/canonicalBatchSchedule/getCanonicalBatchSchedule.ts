import { backendEnv } from '@cowprotocol/common-utils'
import { CanonicalBatchSchedule as OrderBookCanonicalBatchSchedule, SupportedChainId } from '@cowprotocol/cow-sdk'

import { orderBookApi } from 'cowSdk'

/**
 * Countdown and `validTo` use these fields. `secondsUntilNextBatch` is the server clock at fetch time.
 */
export type CanonicalBatchSchedule = Pick<
  OrderBookCanonicalBatchSchedule,
  'intervalSeconds' | 'nextBatch' | 'nextBatchValidTo'
>

/** Hung `fetch` never rejects, so this bounds the request the orderbook client cannot abort. */
export const CANONICAL_BATCH_SCHEDULE_REQUEST_TIMEOUT_MS = 10_000

export async function fetchCanonicalBatchSchedule(
  chainId: SupportedChainId,
  signal?: AbortSignal,
): Promise<CanonicalBatchSchedule> {
  const timeoutSignal = AbortSignal.timeout(CANONICAL_BATCH_SCHEDULE_REQUEST_TIMEOUT_MS)
  const abortSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal
  // OrderBookApi has no abort hook, so a cancelled query still leaves its HTTP request running.
  const schedule = await rejectWhenAborted(
    orderBookApi.getCanonicalBatchSchedule({ chainId, env: backendEnv }),
    abortSignal,
  )

  return {
    intervalSeconds: schedule.intervalSeconds,
    nextBatch: schedule.nextBatch,
    nextBatchValidTo: schedule.nextBatchValidTo,
  }
}

/**
 * Once `nextBatch` is due, step it and `nextBatchValidTo` forward by whole intervals.
 * Callers keep a future batch while the refetch is still in flight. The offset between the two
 * timestamps stays put, because the orderbook already baked min validity into `nextBatchValidTo`.
 */
export function getOptimisticCanonicalBatchSchedule(
  schedule: CanonicalBatchSchedule,
  nowMs: number = Date.now(),
): CanonicalBatchSchedule {
  const nowSec = Math.floor(nowMs / 1000)

  if (nowSec < schedule.nextBatch) {
    return schedule
  }

  const elapsedIntervals = Math.floor((nowSec - schedule.nextBatch) / schedule.intervalSeconds) + 1
  const shiftSeconds = elapsedIntervals * schedule.intervalSeconds

  return {
    intervalSeconds: schedule.intervalSeconds,
    nextBatch: schedule.nextBatch + shiftSeconds,
    nextBatchValidTo: schedule.nextBatchValidTo + shiftSeconds,
  }
}

function rejectWhenAborted<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) {
    return Promise.reject(signal.reason)
  }

  return new Promise((resolve, reject) => {
    const onAbort = (): void => {
      reject(signal.reason)
    }

    signal.addEventListener('abort', onAbort, { once: true })

    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort)
        resolve(value)
      },
      (error: unknown) => {
        signal.removeEventListener('abort', onAbort)
        reject(error)
      },
    )
  })
}
