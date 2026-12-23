import { isWaitingForOpenOrders, type OpenOrdersState } from './isWaitingForOpenOrders'

const OPENED_AT = 1_000

function ordersState(overrides: Partial<OpenOrdersState> = {}): OpenOrdersState {
  return { data: [], dataUpdatedAt: OPENED_AT - 1, error: null, isFetching: true, ...overrides }
}

describe('isWaitingForOpenOrders', () => {
  it('waits while an empty list from before the tab was opened is refreshed', () => {
    expect(isWaitingForOpenOrders(ordersState(), OPENED_AT)).toBe(true)
  })

  it('shows known orders while they are refreshed', () => {
    expect(isWaitingForOpenOrders(ordersState({ data: ['order'] }), OPENED_AT)).toBe(false)
  })

  it('does not wait during later refreshes of an empty list', () => {
    expect(isWaitingForOpenOrders(ordersState({ dataUpdatedAt: OPENED_AT + 1 }), OPENED_AT)).toBe(false)
  })

  it('does not present an old empty list as current after a failed refresh', () => {
    const failed = ordersState({ isFetching: false, error: new Error('failed') })

    expect(isWaitingForOpenOrders(failed, OPENED_AT)).toBe(true)
  })

  it('shows the saved list when no refresh can run', () => {
    expect(isWaitingForOpenOrders(ordersState({ isFetching: false }), OPENED_AT)).toBe(false)
  })
})
