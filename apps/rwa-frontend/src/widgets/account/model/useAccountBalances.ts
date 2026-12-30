'use client'

import { type Atom, atom, useAtom, useAtomValue, useStore } from 'jotai'
import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { areAddressesEqual } from '@cowprotocol/cow-sdk'

import { AWAIT_ORDER_MS, AWAITED_ORDER_REFRESH_INTERVAL_MS } from './awaitedOrders'
import { chainsBalancesQueryAtomFamily, type FilledOrder, filledOrdersAtom } from './balanceSnapshotAtoms'
import { createIsAwaitingFillAtom } from './filledActivityRows'
import { knownBalancesAtom } from './knownBalancesAtom'
import { watchChainBalances } from './watchChainBalances'
import { holdWatcherConnection, splitWatchedChains } from './watcherConnections'

import { getLastTradeBlock } from '../api/tradeBlock'
import { type ChainBalancesResult, combineChainBalances, type Position } from '../lib/chainBalances'
import { getKnownBalancesKey, type KnownBalances, saveKnownBalances, withKnownBalances } from '../lib/knownBalances'
import {
  type MergedBalances,
  mergeReadBalances,
  mergeSnapshotBalances,
  mergeStreamedBalances,
} from '../lib/mergeBalances'
import { pollUntil } from '../lib/pollUntil'
import { getSupportedChainIds, hasAssetToken } from '../lib/tradeLeg'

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
  isAwaitingFill: boolean
  /** Reads the balances over RPC, the stream can be late after a trade */
  refresh(): void
}

type BalanceReads = Pick<AccountBalances, 'isFetching' | 'isAwaitingFill' | 'refresh'>
type ChainsBalances = Partial<Record<number, MergedBalances>>
type ReadChain = (chainId: number, isConfirmed?: boolean) => Promise<void>

interface RunningRead {
  readChain: ReadChain
  minBlock: bigint | undefined
  promise: Promise<void>
}

interface Session {
  owner: string | undefined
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
  const [balances, setBalances] = useState<ChainsBalances>({})
  const [errors, setErrors] = useState<Partial<Record<number, Error>>>({})
  const known = useKnownBalances(owner, tokens, balances)
  const isAwaitingFill = useAtomValue(useMemo(() => createIsAwaitingFillAtom(owner, tokens), [owner, tokens]))
  const lastReadIdRef = useRef(0)
  const reads = useBalanceReads(owner, tokens, chainIds, lastReadIdRef, setBalances)

  useEffect(() => {
    setBalances({})
    setErrors({})

    if (!owner || !tokenList) return

    const stops = streamed.map((chainId) =>
      holdWatcherConnection(() =>
        watchChainBalances(chainId, owner, tokenList, {
          onBalances: (update) => {
            const lastReadId = lastReadIdRef.current

            setBalances((current) => ({
              ...current,
              [chainId]: mergeStreamedBalances(current[chainId], update, lastReadId),
            }))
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
        data: balances[chainId]?.latest ?? known?.[chainId]?.balances,
        error: errors[chainId] ?? null,
        isFetching: false,
        dataUpdatedAt: 0,
      }),
    )
    const refreshedSnapshotResults = snapshotResults.map((result, index) =>
      mergeSnapshotBalances(withKnownBalances(result, known?.[snapshot[index]]), balances[snapshot[index]]),
    )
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
      isAwaitingFill: reads.isAwaitingFill || isAwaitingFill,
    }
  }, [balances, errors, isAwaitingFill, known, reads, snapshot, snapshotResults, streamed, tokenListError, tokens])
}

/** Reads the balances over RPC on `refresh` and after a filled order */
function useBalanceReads(
  owner: string | undefined,
  tokens: RwaTokenSummary[],
  chainIds: number[],
  lastReadIdRef: RefObject<number>,
  setBalances: Dispatch<SetStateAction<ChainsBalances>>,
): BalanceReads {
  const [readsCount, setReadsCount] = useState(0)
  const session = useMemo(() => ({ owner }), [owner])
  const sessionRef = useRef<Session | null>(session)
  const runningReadsRef = useRef<Partial<Record<number, RunningRead>>>({})
  const tradeBlocksRef = useRef<Partial<Record<number, bigint>>>({})

  useEffect(() => {
    sessionRef.current = session

    return () => {
      sessionRef.current = null
    }
  }, [session])

  const readChain = useCallback<ReadChain>(
    async (chainId, isConfirmed = false) => {
      const { owner } = session

      if (!owner) return

      const id = ++lastReadIdRef.current
      const startedAt = Date.now()
      const addresses = tokens.filter((token) => token.chainId === chainId).map((token) => token.address)
      const balances = await readTokenBalances(chainId, owner, addresses, tradeBlocksRef.current[chainId])

      if (sessionRef.current !== session) return

      setBalances((current) => ({
        ...current,
        [chainId]: mergeReadBalances(current[chainId], { id, startedAt, balances, isConfirmed }),
      }))
    },
    [lastReadIdRef, session, setBalances, tokens],
  )

  const refreshChain = useCallback(
    (chainId: number): Promise<void> => {
      const running = runningReadsRef.current[chainId]
      const minBlock = tradeBlocksRef.current[chainId]

      if (running?.readChain === readChain && running.minBlock === minBlock) return running.promise

      const promise = readChain(chainId).finally(() => {
        if (runningReadsRef.current[chainId]?.promise === promise) delete runningReadsRef.current[chainId]
      })
      runningReadsRef.current[chainId] = { readChain, minBlock, promise }

      return promise
    },
    [readChain],
  )

  const trackReads = useCallback((reads: Promise<void>[]) => {
    setReadsCount((count) => count + 1)
    void Promise.allSettled(reads).then(() => setReadsCount((count) => count - 1))
  }, [])

  const refresh = useCallback(() => trackReads(chainIds.map(refreshChain)), [chainIds, refreshChain, trackReads])

  const isAwaitingFill = useFilledOrderReads(session, tokens, sessionRef, tradeBlocksRef, readChain, trackReads)

  return useMemo(() => ({ isFetching: readsCount > 0, isAwaitingFill, refresh }), [isAwaitingFill, readsCount, refresh])
}

function useFilledOrderReads(
  session: Session,
  tokens: RwaTokenSummary[],
  sessionRef: RefObject<Session | null>,
  tradeBlocksRef: RefObject<Partial<Record<number, bigint>>>,
  readChain: ReadChain,
  trackReads: (reads: Promise<void>[]) => void,
): boolean {
  const [awaitedReads, setAwaitedReads] = useState<{ session: Session }[]>([])
  const [filledOrders, setFilledOrders] = useAtom(filledOrdersAtom)

  useEffect(() => {
    if (!filledOrders.length) return

    const readFilledOrder = async ({ uid, chainId, executedBuyAmount }: FilledOrder): Promise<void> => {
      const isActive = (): boolean => sessionRef.current === session
      const isRead = await pollUntil(
        async () => {
          const block = await getLastTradeBlock(chainId, uid, executedBuyAmount)
          const knownBlock = tradeBlocksRef.current[chainId]

          if (knownBlock === undefined || block > knownBlock) tradeBlocksRef.current[chainId] = block

          await readChain(chainId, true).catch(() => readChain(chainId, true))

          return true
        },
        { intervalMs: AWAITED_ORDER_REFRESH_INTERVAL_MS, until: Date.now() + AWAIT_ORDER_MS, isActive },
      )

      if (!isRead && isActive()) await readChain(chainId)
    }

    const { owner } = session
    const ownOrders = filledOrders.filter(
      (order) => !!owner && areAddressesEqual(order.owner, owner) && hasAssetToken(tokens, order.chainId, order),
    )
    if (!ownOrders.length) return

    setFilledOrders((orders) => orders.filter((order) => !ownOrders.includes(order)))

    const recentOrders = ownOrders.filter(({ until }) => until > Date.now())
    const awaited = recentOrders.map(() => ({ session }))
    const reads = recentOrders.map(readFilledOrder)
    setAwaitedReads((items) => [...items, ...awaited])
    void Promise.allSettled(reads).then(() =>
      setAwaitedReads((items) => items.filter((item) => !awaited.includes(item))),
    )
    trackReads(reads)
  }, [filledOrders, readChain, session, sessionRef, setFilledOrders, tokens, trackReads, tradeBlocksRef])

  return awaitedReads.some((read) => read.session === session)
}

function useKnownBalances(
  owner: string | undefined,
  tokens: RwaTokenSummary[],
  balances: ChainsBalances,
): KnownBalances | undefined {
  const store = useStore()
  const balancesRef = useRef(balances)

  useEffect(() => {
    balancesRef.current = balances
  }, [balances])

  useEffect(() => {
    if (!owner) return

    const key = getKnownBalancesKey(owner, tokens)

    return () =>
      store.set(knownBalancesAtom, (known) => ({
        ...known,
        [key]: saveKnownBalances(known[key], balancesRef.current),
      }))
  }, [owner, store, tokens])

  return useMemo(
    () => (owner ? store.get(knownBalancesAtom)[getKnownBalancesKey(owner, tokens)] : undefined),
    [owner, store, tokens],
  )
}

function withoutKey<T>(record: Partial<Record<number, T>>, key: number): Partial<Record<number, T>> {
  const next = { ...record }
  delete next[key]

  return next
}
