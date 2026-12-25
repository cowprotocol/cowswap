import { isWaitingForTabData, type TabDataState } from './isWaitingForTabData'

const OPENED_AT = 1_000

function tabState(overrides: Partial<TabDataState> = {}): TabDataState {
  return { data: [], dataUpdatedAt: OPENED_AT - 1, error: null, errorUpdatedAt: 0, isFetching: true, ...overrides }
}

describe('isWaitingForTabData', () => {
  it('waits while an empty list from before the page was opened is refreshed', () => {
    expect(isWaitingForTabData(tabState(), OPENED_AT)).toBe(true)
  })

  it('waits while a known list from before the page was opened is refreshed', () => {
    expect(isWaitingForTabData(tabState({ data: ['order'] }), OPENED_AT)).toBe(true)
  })

  it('shows the known list after a failed refresh', () => {
    const failed = tabState({ data: ['order'], isFetching: false, error: new Error('failed') })

    expect(isWaitingForTabData(failed, OPENED_AT)).toBe(false)
  })

  it('keeps the known list during refreshes after a failed one', () => {
    const retried = tabState({ data: ['order'], errorUpdatedAt: OPENED_AT + 1 })

    expect(isWaitingForTabData(retried, OPENED_AT)).toBe(false)
  })

  it('waits for a known list when the failed refresh is from before the page was opened', () => {
    const reopened = tabState({ data: ['order'], errorUpdatedAt: OPENED_AT - 1 })

    expect(isWaitingForTabData(reopened, OPENED_AT)).toBe(true)
  })

  it('does not wait during later refreshes of an empty list', () => {
    expect(isWaitingForTabData(tabState({ dataUpdatedAt: OPENED_AT + 1 }), OPENED_AT)).toBe(false)
  })

  it('does not present an old empty list as current after a failed refresh', () => {
    const failed = tabState({ isFetching: false, error: new Error('failed') })

    expect(isWaitingForTabData(failed, OPENED_AT)).toBe(true)
  })

  it('shows the saved list when no refresh can run', () => {
    expect(isWaitingForTabData(tabState({ isFetching: false }), OPENED_AT)).toBe(false)
  })
})
