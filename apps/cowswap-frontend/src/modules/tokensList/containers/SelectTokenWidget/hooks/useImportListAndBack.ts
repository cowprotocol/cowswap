import { useStore } from 'jotai'
import { useCallback } from 'react'

import { normalizeError } from '@cowprotocol/common-utils'
import { ListState } from '@cowprotocol/tokens'

import { useTokenAdminActions } from './useTokenAdminActions'

import { useCloseTokenSelectWidget } from '../../../hooks/useCloseTokenSelectWidget'
import { useOnTokenListAddingError } from '../../../hooks/useOnTokenListAddingError'
import { useUpdateSelectTokenWidgetState } from '../../../hooks/useUpdateSelectTokenWidgetState'
import { selectTokenWidgetAtom } from '../../../state/selectTokenWidgetAtom'

export function useImportListAndBack(): (list: ListState) => Promise<void> {
  const store = useStore()
  const closeWidget = useCloseTokenSelectWidget()
  const updateWidget = useUpdateSelectTokenWidgetState()
  const onTokenListAddingError = useOnTokenListAddingError()
  const { addCustomTokenLists } = useTokenAdminActions()

  return useCallback(
    async (list: ListState) => {
      const isCurrentImport = (): boolean => {
        const state = store.get(selectTokenWidgetAtom)
        return state.open && state.listToImport === list
      }
      try {
        await addCustomTokenLists(list)
      } catch (err: unknown) {
        const error = normalizeError(err)
        if (!isCurrentImport()) return
        updateWidget({ listToImport: undefined })
        closeWidget()
        onTokenListAddingError(error)
        return
      }
      if (isCurrentImport()) updateWidget({ listToImport: undefined })
    },
    [store, addCustomTokenLists, closeWidget, onTokenListAddingError, updateWidget],
  )
}
