// An older approval can settle (its wallet request finally answers) while a newer one owns the shared progress modal.
// Only modal approvals claim it, so a modal-less one never strands a pending modal.
let latestApproveAttempt = 0

export function claimApproveAttempt(useModals: boolean): number {
  return useModals ? ++latestApproveAttempt : latestApproveAttempt
}

export function whenLatest<Args extends unknown[]>(
  attempt: number,
  fn: (...args: Args) => void,
): (...args: Args) => void {
  return (...args) => {
    if (attempt === latestApproveAttempt) fn(...args)
  }
}
