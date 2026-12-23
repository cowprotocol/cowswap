import type { BalancesMap } from '@/shared/api'

export interface BalancesRead {
  /** Grows with every started read */
  id: number
  balances: BalancesMap
  /** Read at a block that is known to include the last trade */
  isConfirmed: boolean
}

export interface MergedBalances {
  /** `undefined` until the first balances arrive */
  latest?: BalancesMap
  streamed: BalancesMap
  /** Balances the stream has moved on from, by token, until an RPC read returns another one */
  replaced: Partial<Record<string, string[]>>
  /** Tokens the stream has updated since the start of each running read, by read id */
  updatedDuringReads: Record<number, string[]>
  lastReadId: number
}

const NO_BALANCES: MergedBalances = { streamed: {}, replaced: {}, updatedDuringReads: {}, lastReadId: 0 }

export function endBalancesRead(current: MergedBalances = NO_BALANCES, id: number): MergedBalances {
  const { [id]: _, ...updatedDuringReads } = current.updatedDuringReads

  return { ...current, updatedDuringReads }
}

/** An RPC node can be behind the stream, and neither tells the block of a balance */
export function mergeReadBalances(
  current: MergedBalances = NO_BALANCES,
  { id, balances, isConfirmed }: BalancesRead,
): MergedBalances {
  const ended = endBalancesRead(current, id)

  if (id < current.lastReadId) return ended

  const isOutdated = (token: string, balance: string): boolean =>
    isConfirmed ? !!current.updatedDuringReads[id]?.includes(token) : !!current.replaced[token]?.includes(balance)
  const read = Object.fromEntries(Object.entries(balances).filter(([token, balance]) => !isOutdated(token, balance)))

  return {
    ...ended,
    latest: { ...current.latest, ...read },
    replaced: omitTokens(current.replaced, read),
    lastReadId: id,
  }
}

export function mergeStreamedBalances(current: MergedBalances = NO_BALANCES, update: BalancesMap): MergedBalances {
  const replaced = { ...current.replaced }
  const changedTokens = Object.keys(update).filter((token) => current.streamed[token] !== update[token])

  changedTokens.forEach((token) => {
    const previous = current.streamed[token]

    if (previous !== undefined) replaced[token] = [...(replaced[token] ?? []), previous]
  })

  return {
    ...current,
    latest: { ...current.latest, ...update },
    streamed: { ...current.streamed, ...update },
    replaced,
    updatedDuringReads: Object.fromEntries(
      Object.entries(current.updatedDuringReads).map(([id, tokens]) => [id, [...tokens, ...changedTokens]]),
    ),
  }
}

export function startBalancesRead(current: MergedBalances = NO_BALANCES, id: number): MergedBalances {
  return { ...current, updatedDuringReads: { ...current.updatedDuringReads, [id]: [] } }
}

function omitTokens(replaced: MergedBalances['replaced'], tokens: BalancesMap): MergedBalances['replaced'] {
  return Object.fromEntries(Object.entries(replaced).filter(([token]) => !(token in tokens)))
}
