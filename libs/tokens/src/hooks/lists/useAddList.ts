import { useAtomValue, useSetAtom } from 'jotai'
import { useCallback } from 'react'

import { addListAtom } from '../../state/tokenLists/tokenListsActionsAtom'
import { listsStatesByChainAtom } from '../../state/tokenLists/tokenListsStateAtom'
import { ListState } from '../../types'

export function useAddList(
  onAddList: (source: string) => void,
  restoreDeleted = true,
): (state: ListState) => Promise<void> {
  // Mount the storage atom so a new store reloads persisted preferences, including removal markers.
  // Validation itself runs against the latest state in the serialized write queue.
  useAtomValue(listsStatesByChainAtom)
  const addList = useSetAtom(addListAtom)

  return useCallback(
    async (state: ListState) => {
      if (await addList(state, restoreDeleted)) onAddList(state.source)
    },
    [addList, onAddList, restoreDeleted],
  )
}
