import { WAIT_AND_SAVE_NEAR_EXPIRY_THRESHOLD_SECONDS } from '@cowprotocol/common-const'
import { MAX_VALID_TO_EPOCH } from '@cowprotocol/common-utils'

import ms from 'ms.macro'

import type { WaitAndSaveBatchData } from 'modules/appData'

import { getIsFastQuote } from './getIsFastQuote'

import type { TradeQuoteState } from '../state/tradeQuoteAtom'

const MAX_EXPIRATION_TIME = ms`1min`

/** Max seconds added to Wait & Save `validTo` for UID uniqueness after soft cancel. */
const WAIT_AND_SAVE_VALID_TO_ENTROPY_SECONDS = 30

export interface GetOrderValidToOptions {
  /** Floor for Wait & Save `validTo` as seconds from corrected server now. Ignored without batch data. */
  minDeadlineSeconds?: number
}

/**
 * Calculate the validTo timestamp for the order.
 * Wait for CoWs signs `nextBatchValidTo`, or one batch later when that expiry is about to lapse
 * (optionally floored via `minDeadlineSeconds`).
 * That value is already after `nextBatch` and includes min validity, so the local `deadline`
 * does not extend it.
 */
export function getOrderValidTo(
  deadline: number,
  state: TradeQuoteState,
  waitAndSaveBatchData?: WaitAndSaveBatchData,
  options?: GetOrderValidToOptions,
): number {
  const timeOffset = getQuoteTimeOffset(state)

  if (timeOffset === undefined) return 0

  // Identical Wait for CoWs params rebuild the same UID and the API throws a DuplicatedOrder error.
  // Adding an arbitrary amount of seconds to the validTo makes the order unique:
  const now = Date.now() / 1000
  const serverNowSec = Math.floor(now - timeOffset)
  const waitAndSaveEntropy = serverNowSec % WAIT_AND_SAVE_VALID_TO_ENTROPY_SECONDS

  const validTo = waitAndSaveBatchData
    ? Math.floor(
        getWaitAndSaveExpiryEpochSec(waitAndSaveBatchData, serverNowSec, options?.minDeadlineSeconds ?? 0) +
          waitAndSaveEntropy,
      )
    : Math.floor(deadline + serverNowSec)

  // Should not be greater than what the contract supports
  return Math.min(validTo, MAX_VALID_TO_EPOCH)
}

/**
 * Calculate the time offset between the expected validTo and the actual quote validTo
 * validFor duration of the quote
 * quoteValidTo the timestamp when the quote is no longer valid (from API response)
 * localQuoteTimestamp the timestamp when the quote was created
 */
export function getQuoteTimeOffset(state: TradeQuoteState): number | undefined {
  const validFor = state.quote?.quoteResults.tradeParameters.validFor
  const quoteValidTo = state.quote?.quoteResults.quoteResponse.quote.validTo
  const localQuoteTimestamp = state.localQuoteTimestamp

  if (!validFor || !quoteValidTo || !localQuoteTimestamp) return undefined

  const expectedValidTo = localQuoteTimestamp + validFor

  return expectedValidTo - quoteValidTo
}

/**
 * `nextBatchValidTo`, plus one `intervalSeconds` when that expiry is inside the near-miss window.
 * `serverNowSec + minDeadlineSeconds` wins when that floor is later.
 */
export function getWaitAndSaveExpiryEpochSec(
  batchSchedule: Pick<WaitAndSaveBatchData, 'nextBatchValidTo' | 'intervalSeconds'>,
  serverNowSec: number,
  minDeadlineSeconds = 0,
): number {
  const { nextBatchValidTo, intervalSeconds } = batchSchedule
  const secondsUntilValidTo = nextBatchValidTo - serverNowSec
  const batchValidTo =
    secondsUntilValidTo < WAIT_AND_SAVE_NEAR_EXPIRY_THRESHOLD_SECONDS
      ? nextBatchValidTo + intervalSeconds
      : nextBatchValidTo

  return Math.max(batchValidTo, serverNowSec + minDeadlineSeconds)
}

/**
 * Because local time can be different from the server time, we need to calculate time offset and take it into account
 *
 * expirationDate the timestamp when the quote is no longer valid (from API response)
 * deadlineParams the deadline parameters for the quote
 */
export function isQuoteExpired(state: TradeQuoteState): boolean | undefined {
  if (!state.quote || !state.localQuoteTimestamp || getIsFastQuote(state.fetchParams)) return undefined

  const { expiration } = state.quote.quoteResults.quoteResponse

  const timeOffset = getQuoteTimeOffset(state)

  if (!expiration || timeOffset === undefined) {
    return undefined
  }

  const quoteExpirationTime = new Date(expiration).getTime()
  const maxExpirationTime = new Date(state.localQuoteTimestamp * 1000).getTime() + MAX_EXPIRATION_TIME
  const expirationTime = Math.min(quoteExpirationTime, maxExpirationTime)

  const now = Date.now()
  const delta = (expirationTime - now) / 1000

  /**
   * The difference between the expiration time and the current time (including 5 sec threshold)
   */
  return delta + timeOffset < 0
}
