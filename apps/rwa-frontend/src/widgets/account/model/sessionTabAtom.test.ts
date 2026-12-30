import { createStore } from 'jotai'

import { sessionTabAtom } from './sessionTabAtom'

const KEY = 'testTab'
const TABS = ['first', 'second'] as const

interface OpenedPage {
  getTab(): string
  setTab(tab: 'first' | 'second'): void
  leave(): void
  comeBack(): void
}

function openPage(navigationType: 'navigate' | 'reload' = 'navigate', loadedUrl = window.location.href): OpenedPage {
  Object.defineProperty(performance, 'getEntriesByType', {
    configurable: true,
    value: () => [{ type: navigationType, name: loadedUrl }],
  })
  const store = createStore()
  const tabAtom = sessionTabAtom(KEY, TABS, 'first')
  const mount = (): (() => void) => store.sub(tabAtom, () => undefined)
  let unmount = mount()

  return {
    getTab: () => store.get(tabAtom),
    setTab: (tab) => store.set(tabAtom, tab),
    leave: () => unmount(),
    comeBack: () => {
      unmount = mount()
    },
  }
}

beforeEach(() => sessionStorage.clear())

describe('sessionTabAtom', () => {
  it('opens the default tab first', () => {
    expect(openPage().getTab()).toBe('first')
  })

  it('keeps the selected tab after a reload', () => {
    openPage().setTab('second')

    expect(openPage('reload').getTab()).toBe('second')
  })

  it('opens the default tab after the page was left', async () => {
    const page = openPage()
    page.setTab('second')

    page.leave()
    await Promise.resolve()
    page.comeBack()

    expect(page.getTab()).toBe('first')
  })

  it('forgets the tab when the site was left', () => {
    openPage().setTab('second')

    expect(openPage().getTab()).toBe('first')
    expect(openPage('reload').getTab()).toBe('first')
  })

  it('opens the default tab when another page was reloaded', () => {
    openPage().setTab('second')

    expect(openPage('reload', new URL('/other', window.location.href).href).getTab()).toBe('first')
    expect(openPage('reload').getTab()).toBe('first')
  })

  it('keeps the tab when the page is mounted again at once', async () => {
    const page = openPage()
    page.setTab('second')

    page.leave()
    page.comeBack()
    await Promise.resolve()

    expect(page.getTab()).toBe('second')
  })

  it('opens the default tab when the stored one is unknown', () => {
    sessionStorage.setItem(KEY, JSON.stringify('removed'))

    expect(openPage('reload').getTab()).toBe('first')
  })
})
