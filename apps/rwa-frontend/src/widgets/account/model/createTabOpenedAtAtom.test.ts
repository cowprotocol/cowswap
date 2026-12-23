import { atom, createStore } from 'jotai'

import { createTabOpenedAtAtom, ordersChangedAtAtom } from './createTabOpenedAtAtom'

const START = 1_000

function openPage(): { openTab(tab: string, at: number): number; changeOrders(at: number): number } {
  const store = createStore()
  const tabAtom = atom('first')
  const openedAtAtom = createTabOpenedAtAtom(tabAtom)

  return {
    openTab: (tab, at) => {
      jest.setSystemTime(at)
      store.set(tabAtom, tab)

      return store.get(openedAtAtom)
    },
    changeOrders: (at) => {
      store.set(ordersChangedAtAtom, at)

      return store.get(openedAtAtom)
    },
  }
}

describe('createTabOpenedAtAtom', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('keeps the first opening time of each tab', () => {
    const page = openPage()

    expect(page.openTab('first', START)).toBe(START)
    expect(page.openTab('second', START + 1)).toBe(START + 1)
    expect(page.openTab('first', START + 2)).toBe(START)
    expect(page.openTab('second', START + 3)).toBe(START + 1)
  })

  it('moves to the last order change for every tab opened before it', () => {
    const page = openPage()
    page.openTab('first', START)
    page.openTab('second', START + 1)

    expect(page.changeOrders(START + 5)).toBe(START + 5)
    expect(page.openTab('first', START + 6)).toBe(START + 5)
  })

  it('ignores an order change from before the tab was opened', () => {
    const page = openPage()
    page.openTab('first', START)
    page.changeOrders(START + 5)

    expect(page.openTab('second', START + 6)).toBe(START + 6)
  })

  it('forgets the opened tabs on the next page visit', () => {
    openPage().openTab('first', START)

    expect(openPage().openTab('first', START + 1)).toBe(START + 1)
  })
})
