import { useAtomValue } from 'jotai'

import { getTokenId, Nullish } from '@cowprotocol/cow-sdk'

import { rwaConsentTokenIdsAtom } from '../../state/tokenLists/rwaTokensAtom'

export function useIsRwaToken(token: Nullish<{ chainId: number; address: string }>): boolean {
  const rwaTokenIds = useAtomValue(rwaConsentTokenIdsAtom)

  return !!token && rwaTokenIds.has(getTokenId({ chainId: token.chainId, address: token.address }))
}
