import { useCallback } from 'react'

import { normalizeError } from '@cowprotocol/common-utils'
import { ListState } from '@cowprotocol/tokens'

import { useTokenAdminActions } from './useTokenAdminActions'

import { useCloseTokenSelectWidget } from '../../../hooks/useCloseTokenSelectWidget'
import { useOnTokenListAddingError } from '../../../hooks/useOnTokenListAddingError'
import { useUpdateSelectTokenWidgetState } from '../../../hooks/useUpdateSelectTokenWidgetState'

export function useImportListAndBack(): (list: ListState) => Promise<void> {
  const closeWidget = useCloseTokenSelectWidget()
  const updateWidget = useUpdateSelectTokenWidgetState()
  const onTokenListAddingError = useOnTokenListAddingError()
  const { addCustomTokenLists } = useTokenAdminActions()

  return useCallback(
    async (list: ListState) => {
      try {
        await addCustomTokenLists(list)
      } catch (err: unknown) {
        const error = normalizeError(err)
        closeWidget()
        onTokenListAddingError(error)
      }
      updateWidget({ listToImport: undefined })
    },
    [addCustomTokenLists, closeWidget, onTokenListAddingError, updateWidget],
  )
}
