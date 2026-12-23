import { createStore } from 'jotai'

import { ListState } from '@cowprotocol/tokens'

import { importListAtom, startListImportAtom, settleListImportAtom } from './listImportSessionAtom'
import { selectTokenWidgetAtom, updateSelectTokenWidgetAtom } from './selectTokenWidgetAtom'

const list: ListState = {
  source: 'https://example.com/a.json',
  list: { name: 'Test', timestamp: '2024-01-01T00:00:00Z', version: { major: 1, minor: 0, patch: 0 }, tokens: [] },
}

describe('List import session transitions', () => {
  it.each([false, true])('leaves a newer import untouched when the older import settles (failure=%s)', (failed) => {
    const store = createStore()
    store.set(updateSelectTokenWidgetAtom, { open: true })
    const first = store.set(startListImportAtom, list)
    const next = store.set(startListImportAtom, list)
    expect(next).toEqual(list)
    expect(next).not.toBe(first)
    expect(store.get(selectTokenWidgetAtom).listToImport).toBe(next)

    expect(store.set(settleListImportAtom, first, failed)).toBe(false)
    expect(store.get(selectTokenWidgetAtom)).toMatchObject({ open: true, listToImport: next })

    expect(store.set(settleListImportAtom, next, false)).toBe(true)
    expect(store.get(selectTokenWidgetAtom)).toMatchObject({ open: true, listToImport: undefined })
  })

  it.each([false, true])('settles a current failure respecting forceOpen=%s', (forceOpen) => {
    const store = createStore()
    store.set(updateSelectTokenWidgetAtom, { open: true, forceOpen })
    const session = store.set(startListImportAtom, list)
    expect(store.set(settleListImportAtom, session, true)).toBe(true)
    expect(store.get(selectTokenWidgetAtom)).toMatchObject({ open: forceOpen, listToImport: undefined })
  })

  it('ignores completion when the dialog has been closed', () => {
    const store = createStore()
    store.set(updateSelectTokenWidgetAtom, { open: true })
    const session = store.set(startListImportAtom, list)
    store.set(updateSelectTokenWidgetAtom, { open: false, listToImport: undefined })
    expect(store.set(settleListImportAtom, session, true)).toBe(false)
    expect(store.get(selectTokenWidgetAtom)).toMatchObject({ open: false, listToImport: undefined })
  })
})

describe('importListAtom', () => {
  it.each([false, true])('awaits persistence and leaves a newer session intact (failure=%s)', async (failed) => {
    const store = createStore()
    store.set(updateSelectTokenWidgetAtom, { open: true })
    const first = store.set(startListImportAtom, list)
    let finish: () => void = () => {
      throw new Error('Import not started')
    }
    const add = jest.fn(
      () =>
        new Promise<void>((resolve, reject) => {
          finish = () => (failed ? reject(new Error('failed')) : resolve())
        }),
    )
    const onError = jest.fn()
    const pending = store.set(importListAtom, first, add, onError)
    expect(add).toHaveBeenCalledWith(first)
    expect(store.get(selectTokenWidgetAtom).listToImport).toBe(first)
    const next = store.set(startListImportAtom, list)
    expect(next).toEqual(list)
    expect(next).not.toBe(first)
    finish()
    await pending
    expect(store.get(selectTokenWidgetAtom)).toMatchObject({ open: true, listToImport: next })
    expect(onError).not.toHaveBeenCalled()

    const addNext = jest.fn().mockResolvedValue(undefined)
    await store.set(importListAtom, next, addNext, onError)
    expect(addNext).toHaveBeenCalledWith(next)
    expect(store.get(selectTokenWidgetAtom).listToImport).toBeUndefined()
  })

  it.each([false, true])('reports current import errors and respects forceOpen=%s', async (forceOpen) => {
    const store = createStore()
    store.set(updateSelectTokenWidgetAtom, { open: true, forceOpen })
    const session = store.set(startListImportAtom, list)
    const failure = new Error('persist failed')
    const onError = jest.fn()
    await store.set(importListAtom, session, jest.fn().mockRejectedValue(failure), onError)
    expect(onError).toHaveBeenCalledWith(failure)
    expect(store.get(selectTokenWidgetAtom)).toMatchObject({ open: forceOpen, listToImport: undefined })
  })
})
