import { useSetAtom } from 'jotai'

import { ListState } from '@cowprotocol/tokens'

import { startListImportAtom } from '../state/listImportSessionAtom'

/**
 * Callback to set a list for import.
 * The actual consent/restriction logic is handled by the token selector's customFlows.
 */
export function useAddListImport(): (listToImport: ListState) => void {
  return useSetAtom(startListImportAtom)
}
