// An older approval can settle (its wallet request finally answers) while a newer one owns the shared progress modal.
// Only modal approvals claim it, so a modal-less one never strands a pending modal.
let latestAttempt = 0

export function startApproveAttempt(useModals: boolean): (update: () => void) => void {
  const attempt = useModals ? ++latestAttempt : latestAttempt

  return (update) => {
    if (attempt === latestAttempt) update()
  }
}
