import type { Order } from 'legacy/state/orders/actions'

import { isWaitAndSaveOrder } from './isWaitAndSaveOrder.utils'

const VOLUME_FEE: Order['waitAndSaveVolumeFee'] = { token: { numerator: '1', denominator: '2' } }

function fullAppData(enableWaitForCow: unknown): string {
  return JSON.stringify({
    appCode: 'CoW Swap',
    metadata: { enableWaitForCow },
    version: '1.16.0',
  })
}

function order(
  overrides: Partial<Pick<Order, 'fullAppData' | 'waitAndSaveNextBatch' | 'waitAndSaveVolumeFee'>> = {},
): Pick<Order, 'fullAppData' | 'waitAndSaveNextBatch' | 'waitAndSaveVolumeFee'> {
  return overrides
}

describe('isWaitAndSaveOrder', () => {
  it('reads a placement snapshot', () => {
    expect(isWaitAndSaveOrder(order({ waitAndSaveNextBatch: 1_796_745_600 }))).toBe(true)
    expect(isWaitAndSaveOrder(order({ waitAndSaveVolumeFee: VOLUME_FEE }))).toBe(true)
  })

  it('reads enableWaitForCow from fullAppData when the snapshot is missing', () => {
    expect(isWaitAndSaveOrder(order({ fullAppData: fullAppData(true) }))).toBe(true)
  })

  it('rejects a normal order', () => {
    expect(isWaitAndSaveOrder(undefined)).toBe(false)
    expect(isWaitAndSaveOrder(order())).toBe(false)
    expect(isWaitAndSaveOrder(order({ fullAppData: fullAppData(false) }))).toBe(false)
    expect(isWaitAndSaveOrder(order({ fullAppData: fullAppData('true') }))).toBe(false)
    expect(isWaitAndSaveOrder(order({ fullAppData: 'not-json' }))).toBe(false)
    expect(isWaitAndSaveOrder(order({ waitAndSaveNextBatch: Number.NaN }))).toBe(false)
    expect(
      isWaitAndSaveOrder(order({ waitAndSaveVolumeFee: { token: { numerator: 'nope', denominator: '1' } } })),
    ).toBe(false)
  })
})
