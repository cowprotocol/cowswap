'use client'

import { atom, useAtomValue } from 'jotai'

import { useConnection } from 'wagmi'

export const requiredWalletChainIdAtom = atom<number | null>(null)

export function useMismatchedRequiredChainId(): number | null {
  const requiredChainId = useAtomValue(requiredWalletChainIdAtom)
  const { isConnected, chainId } = useConnection()

  if (!isConnected || requiredChainId === null || chainId === requiredChainId) return null

  return requiredChainId
}
