import type { TradeQuoteState } from 'modules/tradeQuote'

import { calculateBundleDeadline } from './calculateBundleDeadline.utils'

import { defaultLimitOrdersSettings } from '../state/limitOrdersSettingsAtom'

const NOW_SECONDS = 1713264840
const CUSTOM_DEADLINE = NOW_SECONDS + 3 * 60 * 60

const quoteState = {
  localQuoteTimestamp: NOW_SECONDS,
  quote: {
    quoteResults: {
      tradeParameters: { validFor: 60 },
      quoteResponse: { quote: { validTo: NOW_SECONDS + 60 } },
    },
  },
} as TradeQuoteState

function calculateAt(secondsLater: number, customDeadlineTimestamp: number | null): number {
  jest.setSystemTime((NOW_SECONDS + secondsLater) * 1000)

  return calculateBundleDeadline(
    { ...defaultLimitOrdersSettings, deadlineMilliseconds: 60 * 60 * 1000, customDeadlineTimestamp },
    quoteState,
  )
}

describe('calculateBundleDeadline', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('gives a retry with the same custom deadline a different validTo', () => {
    expect(calculateAt(5, CUSTOM_DEADLINE)).not.toBe(calculateAt(12, CUSTOM_DEADLINE))
  })

  it.each([0, 1, 29, 30, 59])('stays within 30 seconds before the custom deadline after %s seconds', (secondsLater) => {
    const validTo = calculateAt(secondsLater, CUSTOM_DEADLINE)

    expect(validTo).toBeLessThanOrEqual(CUSTOM_DEADLINE)
    expect(validTo).toBeGreaterThan(CUSTOM_DEADLINE - 30)
  })

  it('keeps the relative deadline, which already changes every second', () => {
    expect(calculateAt(7, null)).toBe(NOW_SECONDS + 7 + 60 * 60)
  })
})
