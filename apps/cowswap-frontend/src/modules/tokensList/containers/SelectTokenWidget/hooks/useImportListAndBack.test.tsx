import { createStore, Provider } from 'jotai'
import { ReactNode } from 'react'

import { ListState } from '@cowprotocol/tokens'

import { act, renderHook } from '@testing-library/react'

import { useImportListAndBack } from './useImportListAndBack'

import { useAddListImport } from '../../../hooks/useAddListImport'
import { selectTokenWidgetAtom, updateSelectTokenWidgetAtom } from '../../../state/selectTokenWidgetAtom'

const mockAdd = jest.fn()
const mockOnError = jest.fn()
jest.mock('./useTokenAdminActions', () => ({
  useTokenAdminActions: () => ({ addCustomTokenLists: mockAdd }),
}))
jest.mock('../../../hooks/useOnTokenListAddingError', () => ({
  useOnTokenListAddingError: () => mockOnError,
}))

function listState(source: string): ListState {
  return {
    source,
    list: { name: source, timestamp: '2024-01-01T00:00:00Z', version: { major: 1, minor: 0, patch: 0 }, tokens: [] },
  }
}

describe('useImportListAndBack', () => {
  beforeEach(() => jest.clearAllMocks())

  it.each([false, true])(
    'leaves a newer import untouched when an older import completes (failure=%s)',
    async (fails) => {
      const store = createStore()
      const first = listState('https://example.com/a.json')
      store.set(updateSelectTokenWidgetAtom, { open: true, listToImport: first })
      let finish: () => void = () => undefined
      mockAdd.mockImplementationOnce(
        () =>
          new Promise<void>((resolve, reject) => {
            finish = () => (fails ? reject(new Error('failed')) : resolve())
          }),
      )
      const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
        <Provider store={store}>{children}</Provider>
      )
      const { result } = renderHook(() => ({ importList: useImportListAndBack(), selectList: useAddListImport() }), {
        wrapper,
      })
      const pending = result.current.importList(first)

      // Reopen the same source as a new import session.
      act(() => result.current.selectList(first))
      const next = store.get(selectTokenWidgetAtom).listToImport
      expect(next).toEqual(first)
      expect(next).not.toBe(first)
      if (!next) throw new Error('Expected a new import session')
      await act(async () => {
        finish()
        await pending
      })
      expect(store.get(selectTokenWidgetAtom)).toMatchObject({ open: true, listToImport: next })
      expect(mockOnError).not.toHaveBeenCalled()

      mockAdd.mockResolvedValueOnce(undefined)
      await act(async () => {
        await result.current.importList(next)
      })
      expect(store.get(selectTokenWidgetAtom).listToImport).toBeUndefined()
    },
  )
})
