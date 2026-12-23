import { useSetAtom } from 'jotai'
import { useCallback } from 'react'

import { ListState } from '@cowprotocol/tokens'

import { useTokenAdminActions } from './useTokenAdminActions'

import { useOnTokenListAddingError } from '../../../hooks/useOnTokenListAddingError'
import { importListAtom } from '../../../state/listImportSessionAtom'

export function useImportListAndBack(): (list: ListState) => Promise<void> {
  const importList = useSetAtom(importListAtom)
  const onTokenListAddingError = useOnTokenListAddingError()
  const { addCustomTokenLists } = useTokenAdminActions()

  return useCallback(
    (list: ListState) => importList(list, addCustomTokenLists, onTokenListAddingError),
    [importList, addCustomTokenLists, onTokenListAddingError],
  )
}
