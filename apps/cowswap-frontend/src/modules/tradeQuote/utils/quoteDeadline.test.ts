import { WAIT_AND_SAVE_NEAR_EXPIRY_THRESHOLD_SECONDS } from '@cowprotocol/common-const'
import { MAX_VALID_TO_EPOCH } from '@cowprotocol/common-utils'
import { CrossChainQuoteAndPost } from '@cowprotocol/sdk-bridging'

import { getOrderValidTo, getQuoteTimeOffset, isQuoteExpired } from './quoteDeadline'

import { DEFAULT_TRADE_QUOTE_STATE, TradeQuoteState } from '../state/tradeQuoteAtom'

interface QuoteDeadlineParams {
  validFor: number | undefined
  quoteValidTo: number | undefined
  localQuoteTimestamp: number | undefined
  expiration?: string
}

// 2024-04-16T10:54:01.334Z
const NOW_TIME = 1713264841334

const getQuoteState = ({
  validFor,
  localQuoteTimestamp,
  quoteValidTo,
  expiration,
}: QuoteDeadlineParams): TradeQuoteState =>
  ({
    ...DEFAULT_TRADE_QUOTE_STATE,
    localQuoteTimestamp,
    quote: {
      quoteResults: {
        tradeParameters: {
          validFor,
        },
        quoteResponse: {
          quote: {
            validTo: quoteValidTo,
          },
          expiration,
        },
      },
    } as CrossChainQuoteAndPost,
  }) as TradeQuoteState

// TODO: Break down this large function into smaller functions
describe('Quote deadline utils', () => {
  describe('getQuoteTimeOffset()', () => {
    it('When expected validTo and quote validTo are the same, then should return 0', () => {
      const validFor = 60 // 1 minute
      const localQuoteTimestamp = 1713167232

      expect(
        getQuoteTimeOffset(
          getQuoteState({
            validFor,
            localQuoteTimestamp,
            quoteValidTo: localQuoteTimestamp + validFor,
          }),
        ),
      ).toEqual(0)
    })

    it('When expected validTo bigger than quote validTo, then should return positive number', () => {
      const validFor = 60 // 1 minute
      const timeOffset = 120 * 60 // 2 hours
      const localQuoteTimestamp = 1713167232

      expect(
        getQuoteTimeOffset(
          getQuoteState({
            validFor,
            localQuoteTimestamp: localQuoteTimestamp + timeOffset,
            quoteValidTo: localQuoteTimestamp + validFor,
          }),
        ),
      ).toEqual(7200)
    })

    it('When expected validTo less than quote validTo, then should return positive number', () => {
      const validFor = 60 // 1 minute
      const timeOffset = -120 * 60 // -2 hours
      const localQuoteTimestamp = 1713167232

      expect(
        getQuoteTimeOffset(
          getQuoteState({
            validFor,
            localQuoteTimestamp: localQuoteTimestamp + timeOffset,
            quoteValidTo: localQuoteTimestamp + validFor,
          }),
        ),
      ).toEqual(-7200)
    })
  })

  describe('getOrderValidTo()', () => {
    beforeEach(() => {
      // Freeze time
      Date.now = jest.fn(() => NOW_TIME)
    })

    it('When time offset is not defined, then should be zero', () => {
      const deadline = 10
      const quoteDeadlineParams = {
        validFor: undefined,
        quoteValidTo: undefined,
        localQuoteTimestamp: undefined,
      }

      expect(getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams))).toEqual(0)
    })

    it('ValidTo should be now + deadline + timeOffset', () => {
      const deadline = 5400 // 1.5 hours
      const offset = 3600 // 1 hour
      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const quoteDeadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline + offset,
        localQuoteTimestamp: localQuoteTimestamp,
      }

      expect(getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams))).toEqual(
        Math.floor(NOW_TIME / 1000 + deadline + offset),
      )
    })

    it('When the result is too big, then it should be capped by MAX_VALID_TO_EPOCH', () => {
      const deadline = 54000000000000000
      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const quoteDeadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp,
      }

      expect(getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams))).toEqual(MAX_VALID_TO_EPOCH)
    })

    it('When Wait & Save batch data is set, ValidTo is nextBatchValidTo plus wall-clock entropy', () => {
      const deadline = 120 // 2 minutes
      const nextBatch = Math.floor(NOW_TIME / 1000) + 240 // batch in 4 minutes
      const nextBatchValidTo = nextBatch + 180
      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const quoteDeadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp,
      }
      const serverNowSec = Math.floor(NOW_TIME / 1000)
      const waitAndSaveEntropy = serverNowSec % 30
      const anchor = { nextBatch, nextBatchValidTo, intervalSeconds: 300 }
      const quoteState = getQuoteState(quoteDeadlineParams)

      expect(nextBatchValidTo).toBeGreaterThan(nextBatch)
      expect(nextBatchValidTo - serverNowSec).toBeGreaterThanOrEqual(WAIT_AND_SAVE_NEAR_EXPIRY_THRESHOLD_SECONDS)
      expect(getOrderValidTo(deadline, quoteState, anchor)).toEqual(nextBatchValidTo + waitAndSaveEntropy)
      expect(getOrderValidTo(deadline + 10_000, quoteState, anchor)).toEqual(nextBatchValidTo + waitAndSaveEntropy)
    })

    it('When nextBatchValidTo is inside the near-miss window, ValidTo covers the following batch', () => {
      const deadline = 120
      const intervalSeconds = 300
      const serverNowSec = Math.floor(NOW_TIME / 1000)
      const nextBatchValidTo = serverNowSec + WAIT_AND_SAVE_NEAR_EXPIRY_THRESHOLD_SECONDS - 1
      const localQuoteTimestamp = serverNowSec
      const quoteDeadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp,
      }
      const waitAndSaveEntropy = serverNowSec % 30

      expect(
        getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams), {
          nextBatch: serverNowSec,
          nextBatchValidTo,
          intervalSeconds,
        }),
      ).toEqual(nextBatchValidTo + intervalSeconds + waitAndSaveEntropy)
    })

    it('When nextBatchValidTo is exactly the near-miss threshold away, ValidTo stays on that batch', () => {
      const deadline = 120
      const serverNowSec = Math.floor(NOW_TIME / 1000)
      const nextBatchValidTo = serverNowSec + WAIT_AND_SAVE_NEAR_EXPIRY_THRESHOLD_SECONDS
      const localQuoteTimestamp = serverNowSec
      const quoteDeadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp,
      }

      expect(
        getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams), {
          nextBatch: serverNowSec,
          nextBatchValidTo,
          intervalSeconds: 300,
        }),
      ).toEqual(nextBatchValidTo + (serverNowSec % 30))
    })

    it('When Wait & Save eth-flow min deadline is set, ValidTo is floored at server now plus that duration', () => {
      const deadline = 120
      const minDeadlineSeconds = 900
      const nextBatch = Math.floor(NOW_TIME / 1000) + 240
      const nextBatchValidTo = nextBatch + 180
      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const quoteDeadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp,
      }
      const serverNowSec = Math.floor(NOW_TIME / 1000)
      const waitAndSaveEntropy = serverNowSec % 30
      const anchor = { nextBatch, nextBatchValidTo, intervalSeconds: 300 }

      expect(nextBatchValidTo - serverNowSec).toBeGreaterThanOrEqual(WAIT_AND_SAVE_NEAR_EXPIRY_THRESHOLD_SECONDS)
      expect(nextBatchValidTo).toBeLessThan(serverNowSec + minDeadlineSeconds)
      expect(getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams), anchor, { minDeadlineSeconds })).toEqual(
        serverNowSec + minDeadlineSeconds + waitAndSaveEntropy,
      )
    })

    it('When Wait & Save eth-flow min deadline is below nextBatchValidTo, ValidTo keeps the batch value', () => {
      const deadline = 120
      const minDeadlineSeconds = 900
      const nextBatch = Math.floor(NOW_TIME / 1000) + 1_200
      const nextBatchValidTo = nextBatch + 180
      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const quoteDeadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp,
      }
      const serverNowSec = Math.floor(NOW_TIME / 1000)
      const waitAndSaveEntropy = serverNowSec % 30
      const anchor = { nextBatch, nextBatchValidTo, intervalSeconds: 300 }

      expect(nextBatchValidTo).toBeGreaterThan(serverNowSec + minDeadlineSeconds)
      expect(getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams), anchor, { minDeadlineSeconds })).toEqual(
        nextBatchValidTo + waitAndSaveEntropy,
      )
    })

    it('When nextBatch is set, ValidTo differs across wall-clock seconds', () => {
      const deadline = 120
      const nextBatch = Math.floor(NOW_TIME / 1000) + 240
      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const quoteDeadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp,
      }
      const anchor = { nextBatch, nextBatchValidTo: nextBatch + 180, intervalSeconds: 300 }

      const first = getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams), anchor)
      Date.now = jest.fn(() => NOW_TIME + 1000)
      const second = getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams), anchor)

      expect(second).not.toEqual(first)
      expect(second - first).toBe(1)
    })

    it('When nextBatch is set, ValidTo entropy wraps within 30 seconds', () => {
      const deadline = 120
      const nextBatch = Math.floor(NOW_TIME / 1000) + 240
      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const quoteDeadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp,
      }
      const anchor = { nextBatch, nextBatchValidTo: nextBatch + 180, intervalSeconds: 300 }

      const first = getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams), anchor)
      Date.now = jest.fn(() => NOW_TIME + 30_000)
      const wrapped = getOrderValidTo(deadline, getQuoteState(quoteDeadlineParams), anchor)

      expect(wrapped).toEqual(first)
    })
  })

  describe('isQuoteExpired()', () => {
    beforeEach(() => {
      // Freeze time
      Date.now = jest.fn(() => NOW_TIME)
    })

    it('When time offset is not defined, then result should be undefined', () => {
      const expirationDate = '2024-04-16T10:54:01.334Z'

      const deadlineParams = {
        validFor: undefined,
        quoteValidTo: undefined,
        localQuoteTimestamp: undefined,
        expiration: expirationDate,
      }

      expect(isQuoteExpired(getQuoteState(deadlineParams))).toBe(undefined)
    })

    it('When current time is further than expiration time, then should return true', () => {
      // Now is 10:54:01, expiration is 10:44:01
      const expirationDate = '2024-04-16T10:44:01.334Z'

      const deadline = 5400 // 1.5 hours
      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const deadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp: localQuoteTimestamp,
        expiration: expirationDate,
      }

      expect(isQuoteExpired(getQuoteState(deadlineParams))).toBe(true)
    })

    it('When current time is before the expiration time, then should return false', () => {
      // Now is 10:54:01, expiration is 11:04:01
      const expirationDate = '2024-04-16T11:04:01.334Z'

      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const deadline = 5400 // 1.5 hours
      const deadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline,
        localQuoteTimestamp,
        expiration: expirationDate,
      }

      expect(isQuoteExpired(getQuoteState(deadlineParams))).toBe(false)
    })

    it('When there is a time offset, then it should be taken into account', () => {
      // Now is 10:54:01, expiration is 10:44:01
      const expirationDate = '2024-04-16T10:44:01.334Z'

      const deadline = 5400 // 1.5 hours
      const offset = 3600 // 1 hour
      const localQuoteTimestamp = Math.floor(NOW_TIME / 1000)
      const deadlineParams = {
        validFor: deadline,
        quoteValidTo: localQuoteTimestamp + deadline + offset,
        localQuoteTimestamp,
        expiration: expirationDate,
      }

      expect(isQuoteExpired(getQuoteState(deadlineParams))).toBe(true)
    })

    describe('When quote expiration is out of limit', () => {
      // Now is 10:54:01, expiration is 11:54:01 - will expire in 1 hour
      const expirationDate = '2024-04-16T11:54:01.334Z'

      it('And quote is not expired yet, then should return false', () => {
        const expirationGap = 59 // < 1 min
        const localQuoteTimestamp = Math.floor(NOW_TIME / 1000) - expirationGap // Not expired

        const deadline = 5400 // 1.5 hours
        const offset = 0
        const deadlineParams = {
          validFor: deadline,
          quoteValidTo: localQuoteTimestamp + deadline + offset,
          localQuoteTimestamp,
          expiration: expirationDate,
        }

        expect(isQuoteExpired(getQuoteState(deadlineParams))).toBe(false)
      })

      it('And quote is not expired yet, then should return false', () => {
        const expirationGap = 60 // 1 min
        const localQuoteTimestamp = Math.floor(NOW_TIME / 1000) - expirationGap // Expired

        const deadline = 5400 // 1.5 hours
        const offset = 0
        const deadlineParams = {
          validFor: deadline,
          quoteValidTo: localQuoteTimestamp + deadline + offset,
          localQuoteTimestamp,
          expiration: expirationDate,
        }

        expect(isQuoteExpired(getQuoteState(deadlineParams))).toBe(true)
      })
    })
  })
})
