import { claimApproveAttempt, whenLatest } from './approveAttempt.utils'

describe('approveAttempt', () => {
  it('silences an older attempt once a newer modal approval starts', () => {
    const older = jest.fn()
    const newer = jest.fn()
    const updateOlder = whenLatest(claimApproveAttempt(true), older)
    const updateNewer = whenLatest(claimApproveAttempt(true), newer)

    updateOlder()
    updateNewer()

    expect(older).not.toHaveBeenCalled()
    expect(newer).toHaveBeenCalledTimes(1)
  })

  it('does not let a modal-less approval take over a pending modal', () => {
    const update = jest.fn()
    const updatePending = whenLatest(claimApproveAttempt(true), update)

    claimApproveAttempt(false)
    updatePending()

    expect(update).toHaveBeenCalledTimes(1)
  })
})
