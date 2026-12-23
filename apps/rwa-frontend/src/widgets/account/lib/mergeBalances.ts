import type { BalancesMap } from '@/shared/api'

export interface MergedBalances {
  latest: BalancesMap
  streamed: BalancesMap
  /** Balances the stream has moved on from, by token, until an RPC read returns another one */
  replaced: Partial<Record<string, string[]>>
}

const NO_BALANCES: MergedBalances = { latest: {}, streamed: {}, replaced: {} }

/** Balances read at a block that is known to include the last trade */
export function mergeConfirmedBalances(current: MergedBalances = NO_BALANCES, read: BalancesMap): MergedBalances {
  return { ...current, latest: { ...current.latest, ...read }, replaced: omitTokens(current.replaced, read) }
}

/** An RPC node can be behind the stream, and neither tells the block of a balance */
export function mergeReadBalances(current: MergedBalances = NO_BALANCES, read: BalancesMap): MergedBalances {
  return mergeConfirmedBalances(
    current,
    Object.fromEntries(Object.entries(read).filter(([token, balance]) => !current.replaced[token]?.includes(balance))),
  )
}

export function mergeStreamedBalances(current: MergedBalances = NO_BALANCES, update: BalancesMap): MergedBalances {
  const replaced = { ...current.replaced }

  Object.entries(update).forEach(([token, balance]) => {
    const previous = current.streamed[token]

    if (previous !== undefined && previous !== balance) replaced[token] = [...(replaced[token] ?? []), previous]
  })

  return { latest: { ...current.latest, ...update }, streamed: { ...current.streamed, ...update }, replaced }
}

function omitTokens(replaced: MergedBalances['replaced'], tokens: BalancesMap): MergedBalances['replaced'] {
  return Object.fromEntries(Object.entries(replaced).filter(([token]) => !(token in tokens)))
}
