'use client'

import { type Atom, atom, useAtom, useAtomValue } from 'jotai'
import { type Dispatch, type SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { chainsBalancesQueryAtomFamily, type FilledOrder, filledOrdersAtom } from './balanceSnapshotAtoms'
import { watchChainBalances } from './watchChainBalances'
import { holdWatcherConnection, splitWatchedChains } from './watcherConnections'

import { getLastTradeBlock } from '../api/tradeBlock'
import { type ChainBalancesResult, combineChainBalances, type Position } from '../lib/chainBalances'
import {
  endBalancesRead,
  type MergedBalances,
  mergeReadBalances,
  mergeStreamedBalances,
  startBalancesRead,
} from '../lib/mergeBalances'
import { getSupportedChainIds } from '../lib/tradeLeg'

import { type RwaTokenSummary, tokenListQueryAtom } from '@/entities/asset'
import { readTokenBalances } from '@/shared/api'

export interface AccountBalances<T extends RwaTokenSummary = RwaTokenSummary> {
  /** Non-zero balances only, `null` until every chain has sent its first snapshot or failed */
  positions: Position<T>[] | null
  error: Error | null
  /** Chains whose balances are missing from `positions` */
  failedChainIds: number[]
  /** Balances are being read over RPC */
  isFetching: boolean
  /** Milliseconds, start of the last finished RPC read, `0` without one */
  readAt: number
  /** Reads the balances over RPC, the stream can be late after a trade */
  refresh(): void
}

type BalanceReads = Pick<AccountBalances, 'isFetching' | 'readAt' | 'refresh'>
type ChainsBalances = Partial<Record<number, MergedBalances>>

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
  const [balances, setBalances] = useState<ChainsBalances>({})
  const [errors, setErrors] = useState<Partial<Record<number, Error>>>({})
  const reads = useBalanceReads(owner, tokens, chainIds, setBalances)

  useEffect(() => {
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
        errorUpdatedAt: 0,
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
      ...reads,
    }
  }, [balances, errors, reads, snapshot, snapshotResults, streamed, tokenListError, tokens])
}

/** Reads the balances over RPC on `refresh` and after a filled order */
function useBalanceReads(
  owner: string | undefined,
  tokens: RwaTokenSummary[],
  chainIds: number[],
  setBalances: Dispatch<SetStateAction<ChainsBalances>>,
): BalanceReads {
  const [readsCount, setReadsCount] = useState(0)
  const [readAt, setReadAt] = useState(0)
  const ownerRef = useRef(owner)
  const lastReadIdRef = useRef(0)
  const tradeBlocksRef = useRef<Partial<Record<number, bigint>>>({})
  const [filledOrders, setFilledOrders] = useAtom(filledOrdersAtom)

  useEffect(() => {
    ownerRef.current = owner
  }, [owner])

  const readChain = useCallback(
    async (chainId: number, isConfirmed = false): Promise<void> => {
      if (!owner) return

      const id = ++lastReadIdRef.current
      const update = (merge: (current?: MergedBalances) => MergedBalances): void => {
        if (ownerRef.current === owner) setBalances((current) => ({ ...current, [chainId]: merge(current[chainId]) }))
      }
      const addresses = tokens.filter((token) => token.chainId === chainId).map((token) => token.address)

      update((current) => startBalancesRead(current, id))

      try {
        const balances = await readTokenBalances(chainId, owner, addresses, tradeBlocksRef.current[chainId])
        update((current) => mergeReadBalances(current, { id, balances, isConfirmed }))
      } catch (err: unknown) {
        update((current) => endBalancesRead(current, id))
        throw err
      }
    },
    [owner, setBalances, tokens],
  )

  const trackReads = useCallback((reads: Promise<void>[]) => {
    const startedAt = Date.now()

    setReadsCount((count) => count + 1)
    void Promise.allSettled(reads).then(() => {
      setReadsCount((count) => count - 1)
      setReadAt((current) => Math.max(current, startedAt))
    })
  }, [])

  const refresh = useCallback(
    () => trackReads(chainIds.map((chainId) => readChain(chainId))),
    [chainIds, readChain, trackReads],
  )

  useEffect(() => {
    if (!filledOrders.length) return

    const readFilledOrder = async ({ uid, chainId }: FilledOrder): Promise<void> => {
      const block = await getLastTradeBlock(chainId, uid).catch(() => undefined)
      const knownBlock = tradeBlocksRef.current[chainId]

      if (block !== undefined && (knownBlock === undefined || block > knownBlock)) {
        tradeBlocksRef.current[chainId] = block
      }

      const read = (): Promise<void> => readChain(chainId, block !== undefined)

      return read().catch(read)
    }

    setFilledOrders([])
    trackReads(filledOrders.map(readFilledOrder))
  }, [filledOrders, readChain, setFilledOrders, trackReads])

  return useMemo(() => ({ isFetching: readsCount > 0, readAt, refresh }), [readAt, readsCount, refresh])
}

function withoutKey<T>(record: Partial<Record<number, T>>, key: number): Partial<Record<number, T>> {
  const next = { ...record }
  delete next[key]

  return next
}
