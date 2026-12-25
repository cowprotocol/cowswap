import { isWaitingForTabData, type TabDataState } from './isWaitingForTabData'

const OPENED_AT = 1_000

function tabState(overrides: Partial<TabDataState> = {}): TabDataState {
  return { data: [], dataUpdatedAt: OPENED_AT - 1, error: null, isFetching: true, ...overrides }
}

describe('isWaitingForTabData', () => {
  it('waits for the first load', () => {
    expect(isWaitingForTabData(tabState({ data: undefined, dataUpdatedAt: 0 }), OPENED_AT)).toBe(true)
  })

  it.each([[[]], [['order']]])('shows the list %j from before the page was opened while it is refreshed', (data) => {
    expect(isWaitingForTabData(tabState({ data }), OPENED_AT)).toBe(false)
  })

  it('shows the known list after a failed refresh', () => {
    const failed = tabState({ data: ['order'], isFetching: false, error: new Error('failed') })

    expect(isWaitingForTabData(failed, OPENED_AT)).toBe(false)
  })

  it('does not present an old empty list as current after a failed refresh', () => {
    const failed = tabState({ isFetching: false, error: new Error('failed') })

    expect(isWaitingForTabData(failed, OPENED_AT)).toBe(true)
    expect(isWaitingForTabData({ ...failed, dataUpdatedAt: OPENED_AT + 1 }, OPENED_AT)).toBe(false)
  })

  it('does not wait when nothing is loading', () => {
    expect(isWaitingForTabData(tabState({ data: undefined, isFetching: false }), OPENED_AT)).toBe(false)
  })
})
