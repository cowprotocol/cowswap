import { useSetAtom } from 'jotai'
import { useCallback } from 'react'

import { normalizeError } from '@cowprotocol/common-utils'

import { removeListAtom } from '../../state/tokenLists/tokenListsActionsAtom'

export function useRemoveList(
  callback: (source: string) => void,
  cleanup = false,
  onError?: (error: Error) => void,
): (list: { source: string; widgetAppCode?: string }) => void {
  const removeList = useSetAtom(removeListAtom)

  return useCallback(
    (list: { source: string; widgetAppCode?: string }) => {
      void removeList(list.source, list.widgetAppCode, cleanup)
        .then(() => callback(list.source))
        .catch((err: unknown) => {
          const error = normalizeError(err)
          if (onError) onError(error)
          else console.error(error)
        })
    },
    [callback, cleanup, onError, removeList],
  )
}
