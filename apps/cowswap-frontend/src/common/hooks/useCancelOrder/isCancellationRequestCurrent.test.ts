import { isCancellationRequestCurrent } from './isCancellationRequestCurrent'

describe('isCancellationRequestCurrent', () => {
  it('is current only when the pending modal still shows the same order', () => {
    expect(isCancellationRequestCurrent({ orderId: 'order-a', isPendingSignature: true }, 'order-a')).toBe(true)
  })

  it('is not current when another order owns the pending modal', () => {
    expect(isCancellationRequestCurrent({ orderId: 'order-b', isPendingSignature: true }, 'order-a')).toBe(false)
  })

  it('is not current after the modal was dismissed', () => {
    expect(isCancellationRequestCurrent({ orderId: null, isPendingSignature: false }, 'order-a')).toBe(false)
  })

  it('is not current when the same order is open but not pending', () => {
    expect(isCancellationRequestCurrent({ orderId: 'order-a', isPendingSignature: false }, 'order-a')).toBe(false)
  })
})
