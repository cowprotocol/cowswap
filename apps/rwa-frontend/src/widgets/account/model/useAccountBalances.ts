'use client'

import { type Atom, atom, useAtomValue } from 'jotai'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { balancesRefreshAtom, chainsBalancesQueryAtomFamily } from './balanceSnapshotAtoms'
import { watchChainBalances } from './watchChainBalances'
import { holdWatcherConnection, splitWatchedChains } from './watcherConnections'

import { type ChainBalancesResult, combineChainBalances, type Position } from '../lib/chainBalances'
import { type MergedBalances, mergeReadBalances, mergeStreamedBalances } from '../lib/mergeBalances'
import { getSupportedChainIds } from '../lib/tradeLeg'

import { type RwaTokenSummary, tokenListQueryAtom } from '@/entities/asset'
import { readTokenBalances } from '@/shared/api'

export interface AccountBalances<T extends RwaTokenSummary = RwaTokenSummary> {
  /** Non-zero balances only, `null` until every chain has sent its first snapshot or failed */
  positions: Position<T>[] | null
  error: Error | null
  /** Chains whose balances are missing from `positions` */
  failedChainIds: number[]
  /** `refresh` is running */
  isFetching: boolean
  /** Reads the balances over RPC, the stream can be late after a trade */
  refresh(): void
}

const NO_CHAIN_RESULTS: Atom<ChainBalancesResult[]> = atom([])

/**
 * Streams the owner's balances of all the RWA tokens, and returns the ones of `tokens`.
 * Chains past the connection limit are loaded once instead, see `splitWatchedChains`
 */
export function useAccountBalances<T extends RwaTokenSummary>(
  owner: string | undefined,
  tokens: T[],
): AccountBalances<T> {
  const { data: tokenList, error: tokenListError } = useAtomValue(tokenListQueryAtom)
  const chainIds = useMemo(() => getSupportedChainIds(tokens), [tokens])
  const { streamed, snapshot } = useMemo(() => splitWatchedChains(chainIds), [chainIds])
  const snapshotResults = useAtomValue(
    owner && snapshot.length ? chainsBalancesQueryAtomFamily({ owner, chainIds: snapshot }) : NO_CHAIN_RESULTS,
  )
  const [balances, setBalances] = useState<Partial<Record<number, MergedBalances>>>({})
  const [errors, setErrors] = useState<Partial<Record<number, Error>>>({})
  const [refreshesCount, setRefreshesCount] = useState(0)
  const ownerRef = useRef(owner)
  const refreshRequest = useAtomValue(balancesRefreshAtom)

  const refresh = useCallback(() => {
    if (!owner) return

    const readChain = async (chainId: number): Promise<void> => {
      const addresses = tokens.filter((token) => token.chainId === chainId).map((token) => token.address)
      const read = await readTokenBalances(chainId, owner, addresses)

      if (ownerRef.current !== owner) return

      setBalances((current) => ({ ...current, [chainId]: mergeReadBalances(current[chainId], read) }))
    }

    setRefreshesCount((count) => count + 1)
    void Promise.allSettled(chainIds.map(readChain)).then(() => setRefreshesCount((count) => count - 1))
  }, [chainIds, owner, tokens])

  useEffect(() => {
    if (refreshRequest) refresh()
  }, [refresh, refreshRequest])

  useEffect(() => {
    ownerRef.current = owner
    setBalances({})
    setErrors({})

    if (!owner || !tokenList) return

    const stops = streamed.map((chainId) =>
      holdWatcherConnection(() =>
        watchChainBalances(chainId, owner, tokenList, {
          onBalances: (update) => {
            setBalances((current) => ({ ...current, [chainId]: mergeStreamedBalances(current[chainId], update) }))
            setErrors((current) => (current[chainId] ? withoutKey(current, chainId) : current))
          },
          onError: (error) => setErrors((current) => ({ ...current, [chainId]: error })),
        }),
      ),
    )

    return () => stops.forEach((stop) => stop())
  }, [owner, tokenList, streamed])

  return useMemo((): AccountBalances<T> => {
    const streamedResults = streamed.map(
      (chainId): ChainBalancesResult => ({
        data: balances[chainId]?.latest,
        error: errors[chainId] ?? null,
        isFetching: false,
        dataUpdatedAt: 0,
      }),
    )
    const refreshedSnapshotResults = snapshotResults.map((result, index) => {
      const update = balances[snapshot[index]]?.latest

      return update ? { ...result, data: { ...result.data, ...update } } : result
    })
    const { positions, error, failedChainIds } = combineChainBalances(
      tokens,
      [...streamed, ...snapshot],
      [...streamedResults, ...refreshedSnapshotResults],
    )

    // A chain error alone doesn't fail the whole load while other chains are still loading
    return {
      positions,
      error: tokenListError ?? (positions ? error : null),
      failedChainIds,
      isFetching: refreshesCount > 0,
      refresh,
    }
  }, [balances, errors, refresh, refreshesCount, snapshot, snapshotResults, streamed, tokenListError, tokens])
}

function withoutKey<T>(record: Partial<Record<number, T>>, key: number): Partial<Record<number, T>> {
  const next = { ...record }
  delete next[key]

  return next
}
