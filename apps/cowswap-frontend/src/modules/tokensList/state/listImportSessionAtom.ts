import { atom } from 'jotai'

import { normalizeError } from '@cowprotocol/common-utils'
import { ListState } from '@cowprotocol/tokens'

import {
  DEFAULT_SELECT_TOKEN_WIDGET_STATE,
  selectTokenWidgetAtom,
  updateSelectTokenWidgetAtom,
} from './selectTokenWidgetAtom'

export const startListImportAtom = atom(null, (_, set, list: ListState) => {
  const session = { ...list }
  set(updateSelectTokenWidgetAtom, { listToImport: session })
  return session
})

export const settleListImportAtom = atom(null, (get, set, session: ListState, failed: boolean): boolean => {
  const state = get(selectTokenWidgetAtom)
  if (!state.open || state.listToImport !== session) return false

  set(
    updateSelectTokenWidgetAtom,
    failed && !state.forceOpen ? DEFAULT_SELECT_TOKEN_WIDGET_STATE : { listToImport: undefined },
  )
  return true
})

export const importListAtom = atom(
  null,
  async (
    _,
    set,
    list: ListState,
    add: (list: ListState) => Promise<void>,
    onError: (error: Error) => void,
  ): Promise<void> => {
    try {
      await add(list)
    } catch (err: unknown) {
      const error = normalizeError(err)
      if (set(settleListImportAtom, list, true)) onError(error)
      return
    }
    set(settleListImportAtom, list, false)
  },
)
