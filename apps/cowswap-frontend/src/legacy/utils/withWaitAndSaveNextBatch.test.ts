import { withWaitAndSaveNextBatch } from './withWaitAndSaveNextBatch'

import type { WaitAndSaveVolumeFee } from '../state/orders/actions'

const VOLUME_FEE: WaitAndSaveVolumeFee = { numerator: '1', denominator: '2' }

describe('withWaitAndSaveNextBatch', () => {
  const order: { id: string; waitAndSaveNextBatch?: number; waitAndSaveVolumeFee?: WaitAndSaveVolumeFee } = {
    id: '0xorder',
  }

  it('stamps a finite batch time onto the order', () => {
    expect(withWaitAndSaveNextBatch(order, 1_700_000_200)).toEqual({
      id: '0xorder',
      waitAndSaveNextBatch: 1_700_000_200,
    })
  })

  it('stamps the volume-fee fraction onto the order', () => {
    expect(withWaitAndSaveNextBatch(order, undefined, VOLUME_FEE)).toEqual({
      id: '0xorder',
      waitAndSaveVolumeFee: VOLUME_FEE,
    })
  })

  it('stamps the batch and the volume fee together', () => {
    expect(withWaitAndSaveNextBatch(order, 1_700_000_200, VOLUME_FEE)).toEqual({
      id: '0xorder',
      waitAndSaveNextBatch: 1_700_000_200,
      waitAndSaveVolumeFee: VOLUME_FEE,
    })
  })

  it('leaves the order unchanged when Wait & Save did not produce a schedule or a fee', () => {
    expect(withWaitAndSaveNextBatch(order, undefined)).toBe(order)
    expect(withWaitAndSaveNextBatch(order, Number.NaN)).toBe(order)
    expect(withWaitAndSaveNextBatch(order, undefined, { numerator: '1.2', denominator: '2' })).toBe(order)
    expect(withWaitAndSaveNextBatch(order, undefined, { numerator: '1', denominator: '0' })).toBe(order)
  })
})
