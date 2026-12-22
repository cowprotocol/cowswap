import { OrderStatus } from '@cowprotocol/cow-sdk'

import { formatOrderProgress, formatTwapProgress, getOrderStatusLabel } from './orderProgress'

import type { TwapProgress } from './twapProgress'

const NOW = 1_800_000_000

describe('formatOrderProgress', () => {
  it('counts down to the expiry', () => {
    expect(formatOrderProgress({ filledFraction: 0, validTo: NOW + 28 * 60 }, NOW)).toBe('Expires in 28 min')
  })

  it('rounds the minutes up', () => {
    expect(formatOrderProgress({ filledFraction: 0, validTo: NOW + 27 * 60 + 1 }, NOW)).toBe('Expires in 28 min')
  })

  it('shows hours and days for later expiries', () => {
    expect(formatOrderProgress({ filledFraction: 0, validTo: NOW + 6 * 3600 + 120 }, NOW)).toBe('Expires in 6h')
    expect(formatOrderProgress({ filledFraction: 0, validTo: NOW + 3 * 86_400 }, NOW)).toBe('Expires in 3d')
  })

  it('shows the filled part and the time left of a partly filled order', () => {
    expect(formatOrderProgress({ filledFraction: 0.25, validTo: NOW + 6 * 3600 }, NOW)).toBe('25% filled · 6h left')
  })

  it('shows an order past its expiry the order book still lists as open as expired', () => {
    expect(formatOrderProgress({ filledFraction: 0, validTo: NOW - 30 }, NOW)).toBe('Expired')
    expect(formatOrderProgress({ filledFraction: 0, validTo: NOW }, NOW)).toBe('Expired')
    expect(formatOrderProgress({ filledFraction: 0.25, validTo: NOW - 30 }, NOW)).toBe('25% filled · Expired')
  })
})

describe('formatTwapProgress', () => {
  const progress = (overrides: Partial<TwapProgress>): TwapProgress => ({
    isScheduled: false,
    part: 2,
    partsCount: 4,
    targetTime: NOW,
    secondsLeft: 600,
    isLastPart: false,
    ...overrides,
  })

  it('rounds minutes and hours down', () => {
    expect(formatTwapProgress(progress({}))).toBe('Part 2/4 in 10 min')
    expect(formatTwapProgress(progress({ secondsLeft: 119 }))).toBe('Part 2/4 in 1 min')
    expect(formatTwapProgress(progress({ secondsLeft: 2 * 3600 + 60 }))).toBe('Part 2/4 in 2h')
  })

  it('counts the last minute down in seconds', () => {
    expect(formatTwapProgress(progress({ secondsLeft: 60 }))).toBe('Part 2/4 in 1 min')
    expect(formatTwapProgress(progress({ secondsLeft: 59 }))).toBe('Part 2/4 in 59 sec')
  })

  it('shows a started part as being created until it is posted', () => {
    expect(formatTwapProgress(progress({ isScheduled: true, part: 1, secondsLeft: 0 }))).toBe('Part 1/4 · Creating…')
  })

  it('shows the time left of the last part once it has started', () => {
    expect(formatTwapProgress(progress({ part: 4, isLastPart: true, secondsLeft: 720 }))).toBe('Part 4/4 · 12 min left')
  })

  it('counts down to the start of a TWAP with a single part', () => {
    const singlePart = { isScheduled: true, isLastPart: true, part: 1, partsCount: 1 }

    expect(formatTwapProgress(progress({ ...singlePart, secondsLeft: 30 }))).toBe('Part 1/1 in 30 sec')
  })
})

describe('getOrderStatusLabel', () => {
  const twapProgress = (isScheduled: boolean): TwapProgress => ({
    isScheduled,
    part: 1,
    partsCount: 2,
    targetTime: NOW + 600,
    secondsLeft: 600,
    isLastPart: false,
  })

  it('shows Open until validTo, then Expired', () => {
    expect(getOrderStatusLabel({ status: OrderStatus.OPEN, validTo: NOW + 60, isCancelling: false }, null, NOW)).toBe(
      'Open',
    )
    expect(getOrderStatusLabel({ status: OrderStatus.OPEN, validTo: NOW, isCancelling: false }, null, NOW)).toBe(
      'Expired',
    )
  })

  it('keeps the presign and TWAP labels regardless of validTo', () => {
    expect(
      getOrderStatusLabel(
        { status: OrderStatus.PRESIGNATURE_PENDING, validTo: NOW - 60, isCancelling: false },
        null,
        NOW,
      ),
    ).toBe('Awaiting signature')
    expect(
      getOrderStatusLabel(
        { status: OrderStatus.OPEN, validTo: NOW - 60, isCancelling: false },
        twapProgress(true),
        NOW,
      ),
    ).toBe('Scheduled')
    expect(
      getOrderStatusLabel(
        { status: OrderStatus.OPEN, validTo: NOW - 60, isCancelling: false },
        twapProgress(false),
        NOW,
      ),
    ).toBe('Open')
  })

  it('shows a cancelling order as such whatever its status', () => {
    const cancelling = { validTo: NOW + 60, isCancelling: true }

    expect(getOrderStatusLabel({ ...cancelling, status: OrderStatus.OPEN }, null, NOW)).toBe('Cancelling…')
    expect(getOrderStatusLabel({ ...cancelling, status: OrderStatus.PRESIGNATURE_PENDING }, null, NOW)).toBe(
      'Cancelling…',
    )
    expect(getOrderStatusLabel({ ...cancelling, status: OrderStatus.OPEN }, twapProgress(true), NOW)).toBe(
      'Cancelling…',
    )
  })
})
