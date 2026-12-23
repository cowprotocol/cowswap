import { useSetAtom } from 'jotai'
import { useCallback } from 'react'

import { normalizeError } from '@cowprotocol/common-utils'
import { ListState } from '@cowprotocol/tokens'

import { useTokenAdminActions } from './useTokenAdminActions'

import { useOnTokenListAddingError } from '../../../hooks/useOnTokenListAddingError'
import { settleListImportAtom } from '../../../state/listImportSessionAtom'

export function useImportListAndBack(): (list: ListState) => Promise<void> {
  const settle = useSetAtom(settleListImportAtom)
  const onTokenListAddingError = useOnTokenListAddingError()
  const { addCustomTokenLists } = useTokenAdminActions()

  return useCallback(
    async (list: ListState) => {
      try {
        await addCustomTokenLists(list)
      } catch (err: unknown) {
        const error = normalizeError(err)
        if (settle(list, true)) onTokenListAddingError(error)
        return
      }
      settle(list, false)
    },
    [settle, addCustomTokenLists, onTokenListAddingError],
  )
}
