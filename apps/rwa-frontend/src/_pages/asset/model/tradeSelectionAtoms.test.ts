import { createStore } from 'jotai'

import { tradeBuyTokenKeyAtom, tradeSellTokenKeyAtom, tradeSideAtom, tradeTokenKeyAtom } from './tradeSelectionAtoms'

const TOKEN_KEY = '1:0x00000000000000000000000000000000000000aa'
const SELL_TOKEN_KEY = '1:0x00000000000000000000000000000000000000cc'
const BUY_TOKEN_KEY = '1:0x00000000000000000000000000000000000000bb'

function mountedStore(): ReturnType<typeof createStore> {
  const store = createStore()
  store.sub(tradeSideAtom, () => undefined)
  store.sub(tradeTokenKeyAtom, () => undefined)
  store.sub(tradeSellTokenKeyAtom, () => undefined)
  store.sub(tradeBuyTokenKeyAtom, () => undefined)

  return store
}

afterEach(() => window.localStorage.clear())

describe('trade selection atoms', () => {
  it('start with buy and the best quote', () => {
    const store = mountedStore()

    expect(store.get(tradeSideAtom)).toBe('buy')
    expect(store.get(tradeTokenKeyAtom)).toBeNull()
    expect(store.get(tradeSellTokenKeyAtom)).toBeNull()
    expect(store.get(tradeBuyTokenKeyAtom)).toBeNull()
  })

  it('keep the picked side, token, sell token and buy token for the next page load', () => {
    const store = mountedStore()

    store.set(tradeSideAtom, 'sell')
    store.set(tradeTokenKeyAtom, TOKEN_KEY)
    store.set(tradeSellTokenKeyAtom, SELL_TOKEN_KEY)
    store.set(tradeBuyTokenKeyAtom, BUY_TOKEN_KEY)
    const reloadedStore = mountedStore()

    expect(reloadedStore.get(tradeSideAtom)).toBe('sell')
    expect(reloadedStore.get(tradeTokenKeyAtom)).toBe(TOKEN_KEY)
    expect(reloadedStore.get(tradeSellTokenKeyAtom)).toBe(SELL_TOKEN_KEY)
    expect(reloadedStore.get(tradeBuyTokenKeyAtom)).toBe(BUY_TOKEN_KEY)
  })

  it('fall back to buy and the best quote for unexpected stored values', () => {
    window.localStorage.setItem('rwaTradeSide:v1', JSON.stringify('short'))
    window.localStorage.setItem('rwaTradeTokenKey:v1', JSON.stringify(42))

    const store = mountedStore()

    expect(store.get(tradeSideAtom)).toBe('buy')
    expect(store.get(tradeTokenKeyAtom)).toBeNull()
  })

  it('do not follow a pick made in another tab', () => {
    const store = mountedStore()

    window.localStorage.setItem('rwaTradeSide:v1', JSON.stringify('sell'))
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'rwaTradeSide:v1',
        newValue: JSON.stringify('sell'),
        storageArea: window.localStorage,
      }),
    )

    expect(store.get(tradeSideAtom)).toBe('buy')
  })
})
