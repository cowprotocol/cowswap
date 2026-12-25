import { OrderStatus } from '@cowprotocol/cow-sdk'

import { formatOrderProgress, formatTwapProgress, getOrderStatusLabel } from './orderProgress'

import type { TwapPartStatus, TwapProgress } from './twapProgress'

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
    status: 'scheduled',
    part: 2,
    partsCount: 4,
    targetTime: NOW,
    secondsLeft: 600,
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
    expect(formatTwapProgress(progress({ secondsLeft: 0 }))).toBe('Part 2/4 · Creating…')
  })

  it('shows the time left of a posted part', () => {
    expect(formatTwapProgress(progress({ status: 'open', secondsLeft: 720 }))).toBe('Part 2/4 · 12 min left')
  })

  it('shows no time once the last part is finished', () => {
    expect(formatTwapProgress(progress({ status: 'finished', part: 4 }))).toBe('Part 4/4 · Finished')
  })
})

describe('getOrderStatusLabel', () => {
  const twapProgress = (status: TwapPartStatus): TwapProgress => ({
    status,
    part: 1,
    partsCount: 2,
    targetTime: NOW + 600,
    secondsLeft: 600,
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
        twapProgress('scheduled'),
        NOW,
      ),
    ).toBe('Scheduled')
    expect(
      getOrderStatusLabel(
        { status: OrderStatus.OPEN, validTo: NOW - 60, isCancelling: false },
        twapProgress('open'),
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
    expect(getOrderStatusLabel({ ...cancelling, status: OrderStatus.OPEN }, twapProgress('scheduled'), NOW)).toBe(
      'Cancelling…',
    )
  })
})
