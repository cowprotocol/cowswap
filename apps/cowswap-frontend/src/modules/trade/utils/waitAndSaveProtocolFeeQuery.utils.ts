import { PROTOCOL_FEE_BPS_CACHE_TTL_MS } from '../state/protocolFeeBpsCacheAtom'

/** Copy a query success once, and ignore it after the fee-cache TTL. */
export function shouldApplyWaitAndSaveProtocolFeeResult(
  consumedDataUpdatedAt: number | undefined,
  dataUpdatedAt: number,
  now: number,
): boolean {
  if (consumedDataUpdatedAt === dataUpdatedAt) return false

  return now - dataUpdatedAt < PROTOCOL_FEE_BPS_CACHE_TTL_MS
}
