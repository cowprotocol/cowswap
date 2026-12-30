import type { ChainBalancesResult } from './chainBalances'
import type { BalancesMap } from '@/shared/api'

export interface BalancesRead {
  /** Grows with every started read */
  id: number
  /** Milliseconds */
  startedAt: number
  balances: BalancesMap
  /** Read at a block that is known to include the last trade */
  isConfirmed: boolean
}

export interface MergedBalances {
  latest: BalancesMap
  streamed: BalancesMap
  /** Balances the stream has moved on from, by token, until an RPC read returns another one */
  replaced: Partial<Record<string, string[]>>
  /** Id of the last read that was started before the stream changed a token */
  streamedAfterRead: Partial<Record<string, number>>
  /** The newest read in `latest` */
  lastRead: Pick<BalancesRead, 'id' | 'startedAt'>
  hasConfirmedRead: boolean
}

const NO_BALANCES: MergedBalances = {
  latest: {},
  streamed: {},
  replaced: {},
  streamedAfterRead: {},
  lastRead: { id: 0, startedAt: 0 },
  hasConfirmedRead: false,
}

/** An RPC node can be behind the stream, and neither tells the block of a balance */
export function mergeReadBalances(
  current: MergedBalances = NO_BALANCES,
  { id, startedAt, balances, isConfirmed }: BalancesRead,
): MergedBalances {
  const hasConfirmedRead = current.hasConfirmedRead || isConfirmed

  if (id < current.lastRead.id) return { ...current, hasConfirmedRead }

  const isOutdated = (token: string, balance: string): boolean =>
    (current.streamedAfterRead[token] ?? 0) >= id || (!isConfirmed && !!current.replaced[token]?.includes(balance))
  const read = Object.fromEntries(Object.entries(balances).filter(([token, balance]) => !isOutdated(token, balance)))

  return {
    ...current,
    latest: { ...current.latest, ...read },
    replaced: omitTokens(current.replaced, read),
    lastRead: { id, startedAt },
    hasConfirmedRead,
  }
}

/** A snapshot loaded after the last read was started replaces its balances, unless they include a known trade */
export function mergeSnapshotBalances(
  snapshot: ChainBalancesResult,
  current: MergedBalances | undefined,
): ChainBalancesResult {
  if (!current) return snapshot

  const isSnapshotNewer = !current.hasConfirmedRead && snapshot.dataUpdatedAt >= current.lastRead.startedAt

  return {
    ...snapshot,
    data: isSnapshotNewer ? { ...current.latest, ...snapshot.data } : { ...snapshot.data, ...current.latest },
  }
}

/** `lastReadId` is the id of the last started read */
export function mergeStreamedBalances(
  current: MergedBalances = NO_BALANCES,
  update: BalancesMap,
  lastReadId: number,
): MergedBalances {
  const replaced = { ...current.replaced }
  const streamedAfterRead = { ...current.streamedAfterRead }

  Object.entries(update).forEach(([token, balance]) => {
    const previous = current.streamed[token]

    if (previous === balance) return
    if (previous !== undefined) replaced[token] = [...(replaced[token] ?? []), previous]
    streamedAfterRead[token] = lastReadId
  })

  return {
    ...current,
    latest: { ...current.latest, ...update },
    streamed: { ...current.streamed, ...update },
    replaced,
    streamedAfterRead,
  }
}

function omitTokens(replaced: MergedBalances['replaced'], tokens: BalancesMap): MergedBalances['replaced'] {
  return Object.fromEntries(Object.entries(replaced).filter(([token]) => !(token in tokens)))
}
