import { shouldApplyWaitAndSaveProtocolFeeResult } from './waitAndSaveProtocolFeeQuery.utils'

import { PROTOCOL_FEE_BPS_CACHE_TTL_MS } from '../state/protocolFeeBpsCacheAtom'

describe('shouldApplyWaitAndSaveProtocolFeeResult', () => {
  const now = 1_000_000

  it('applies a success that has not been consumed', () => {
    expect(shouldApplyWaitAndSaveProtocolFeeResult(undefined, now, now)).toBe(true)
  })

  it('does not apply the same dataUpdatedAt again', () => {
    expect(shouldApplyWaitAndSaveProtocolFeeResult(now - 1_000, now - 1_000, now)).toBe(false)
  })

  it('applies a newer query update', () => {
    expect(shouldApplyWaitAndSaveProtocolFeeResult(now - 1_000, now, now)).toBe(true)
  })

  it('does not apply a success older than the fee cache ttl once its marker is gone', () => {
    const dataUpdatedAt = now - PROTOCOL_FEE_BPS_CACHE_TTL_MS

    expect(shouldApplyWaitAndSaveProtocolFeeResult(undefined, dataUpdatedAt, now)).toBe(false)
  })

  it('applies a success one millisecond inside the ttl', () => {
    const dataUpdatedAt = now - PROTOCOL_FEE_BPS_CACHE_TTL_MS + 1

    expect(shouldApplyWaitAndSaveProtocolFeeResult(undefined, dataUpdatedAt, now)).toBe(true)
  })
})
