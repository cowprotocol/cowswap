import { createCancellationAttemptId, isCancellationRequestCurrent } from './isCancellationRequestCurrent'

describe('createCancellationAttemptId', () => {
  it('returns a new id for each attempt', () => {
    const firstAttemptId = createCancellationAttemptId()
    const secondAttemptId = createCancellationAttemptId()

    expect(secondAttemptId).not.toBe(firstAttemptId)
  })
})

describe('isCancellationRequestCurrent', () => {
  it('is current only when the pending modal still shows the same attempt', () => {
    expect(
      isCancellationRequestCurrent({ orderId: 'order-a', isPendingSignature: true, attemptId: 1 }, 'order-a', 1),
    ).toBe(true)
  })

  it('is not current when another order owns the pending modal', () => {
    expect(
      isCancellationRequestCurrent({ orderId: 'order-b', isPendingSignature: true, attemptId: 1 }, 'order-a', 1),
    ).toBe(false)
  })

  it('is not current after the modal was dismissed', () => {
    expect(
      isCancellationRequestCurrent({ orderId: null, isPendingSignature: false, attemptId: null }, 'order-a', 1),
    ).toBe(false)
  })

  it('is not current when the same order is open but not pending', () => {
    expect(
      isCancellationRequestCurrent({ orderId: 'order-a', isPendingSignature: false, attemptId: 1 }, 'order-a', 1),
    ).toBe(false)
  })

  it('is not current when the same order was reopened as a newer attempt', () => {
    expect(
      isCancellationRequestCurrent({ orderId: 'order-a', isPendingSignature: true, attemptId: 2 }, 'order-a', 1),
    ).toBe(false)
  })
})
