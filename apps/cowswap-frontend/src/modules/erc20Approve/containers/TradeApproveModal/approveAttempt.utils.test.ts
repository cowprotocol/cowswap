import { startApproveAttempt } from './approveAttempt.utils'

describe('startApproveAttempt', () => {
  it('silences an older attempt once a newer modal approval starts', () => {
    const older = jest.fn()
    const newer = jest.fn()
    const ifOlderIsLatest = startApproveAttempt(true)
    const ifNewerIsLatest = startApproveAttempt(true)

    ifOlderIsLatest(older)
    ifNewerIsLatest(newer)

    expect(older).not.toHaveBeenCalled()
    expect(newer).toHaveBeenCalledTimes(1)
  })

  it('does not let a modal-less approval take over a pending modal', () => {
    const update = jest.fn()
    const ifLatest = startApproveAttempt(true)

    startApproveAttempt(false)
    ifLatest(update)

    expect(update).toHaveBeenCalledTimes(1)
  })
})
