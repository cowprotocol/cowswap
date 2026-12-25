import { useIsInfiniteApproveDisabledInWidget } from 'modules/injectedWidget'

/**
 * Whether approving more than the trade needs is unavailable, so the approval is pinned to the
 * trade amount and the partial/full switcher is hidden.
 */
export function useIsInfiniteApproveDisabled(): boolean {
  return useIsInfiniteApproveDisabledInWidget()
}
