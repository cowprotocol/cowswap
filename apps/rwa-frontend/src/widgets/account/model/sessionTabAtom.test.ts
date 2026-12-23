import { createStore } from 'jotai'

import { sessionTabAtom } from './sessionTabAtom'

const KEY = 'testTab'
const TABS = ['first', 'second'] as const

function openPage(): { getTab(): string; setTab(tab: 'first' | 'second'): void } {
  const store = createStore()
  const tabAtom = sessionTabAtom(KEY, TABS, 'first')
  store.sub(tabAtom, () => undefined)

  return { getTab: () => store.get(tabAtom), setTab: (tab) => store.set(tabAtom, tab) }
}

beforeEach(() => sessionStorage.clear())

describe('sessionTabAtom', () => {
  it('opens the default tab first', () => {
    expect(openPage().getTab()).toBe('first')
  })

  it('keeps the selected tab after a reload', () => {
    openPage().setTab('second')

    expect(openPage().getTab()).toBe('second')
  })

  it('opens the default tab when the stored one is unknown', () => {
    sessionStorage.setItem(KEY, JSON.stringify('removed'))

    expect(openPage().getTab()).toBe('first')
  })
})
