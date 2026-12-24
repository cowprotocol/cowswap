import type { OrdersStateNetwork } from 'legacy/state/orders/reducer'

import type { TradeQuoteState } from 'modules/tradeQuote'

import { calculateBundleDeadline, getUsedDeadlines } from './calculateBundleDeadline.utils'

import { defaultLimitOrdersSettings } from '../state/limitOrdersSettingsAtom'

const NOW_SECONDS = 1713264840
const CUSTOM_DEADLINE = NOW_SECONDS + 3 * 60 * 60
const RELATIVE_DEADLINE = NOW_SECONDS + 60 * 60

const quoteState = {
  localQuoteTimestamp: NOW_SECONDS,
  quote: {
    quoteResults: {
      tradeParameters: { validFor: 60 },
      quoteResponse: { quote: { validTo: NOW_SECONDS + 60 } },
    },
  },
} as TradeQuoteState

function calculate(customDeadlineTimestamp: number | null, usedDeadlines: number[]): number {
  return calculateBundleDeadline(
    { ...defaultLimitOrdersSettings, deadlineMilliseconds: 60 * 60 * 1000, customDeadlineTimestamp },
    quoteState,
    new Set(usedDeadlines),
  )
}

describe('calculateBundleDeadline', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(NOW_SECONDS * 1000)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it.each([
    ['the exact custom deadline on the first attempt', [], CUSTOM_DEADLINE],
    ['one second earlier on a retry', [CUSTOM_DEADLINE], CUSTOM_DEADLINE - 1],
    ['the next free second after several retries', [CUSTOM_DEADLINE, CUSTOM_DEADLINE - 1], CUSTOM_DEADLINE - 2],
  ])('uses %s', (_name, usedDeadlines, expected) => {
    expect(calculate(CUSTOM_DEADLINE, usedDeadlines)).toBe(expected)
  })

  it('gives the same retry deadline at any time', () => {
    const first = calculate(CUSTOM_DEADLINE, [CUSTOM_DEADLINE])
    jest.setSystemTime((NOW_SECONDS + 30) * 1000)

    expect(calculate(CUSTOM_DEADLINE, [CUSTOM_DEADLINE])).toBe(first)
  })

  it('never returns a used deadline, even when no future second is left', () => {
    const deadline = NOW_SECONDS + 1

    expect(calculate(deadline, [deadline])).toBe(NOW_SECONDS)
  })

  it.each([
    ['keeps an unused relative deadline', [], RELATIVE_DEADLINE],
    ['moves a used relative deadline one second earlier', [RELATIVE_DEADLINE], RELATIVE_DEADLINE - 1],
  ])('%s', (_name, usedDeadlines, expected) => {
    expect(calculate(null, usedDeadlines)).toBe(expected)
  })
})

describe('getUsedDeadlines', () => {
  const pair = {
    owner: '0x1111111111111111111111111111111111111111',
    sellToken: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    buyToken: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
  }

  it('collects the deadlines of the same pair from every order list', () => {
    const state = {
      lastCheckedBlock: 5,
      failed: { rejected: { order: { ...pair, isHidden: true, validTo: 100 } } },
      presignaturePending: { signing: { order: { ...pair, sellToken: pair.sellToken.toLowerCase(), validTo: 99 } } },
      pending: { otherPair: { order: { ...pair, buyToken: pair.owner, validTo: 98 } } },
      fulfilled: { otherOwner: { order: { ...pair, owner: pair.buyToken, validTo: 97 } } },
    } as unknown as OrdersStateNetwork

    expect(getUsedDeadlines(state, pair)).toEqual(new Set([100, 99]))
  })

  it('is empty when there are no stored orders', () => {
    expect(getUsedDeadlines(undefined, pair)).toEqual(new Set())
  })
})
