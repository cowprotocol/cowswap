import type { BalancesMap } from '@/shared/api'

export interface MergedBalances {
  latest: BalancesMap
  streamed: BalancesMap
  /** Balances the stream has moved on from, by token, until an RPC read returns another one */
  replaced: Partial<Record<string, string[]>>
}

const NO_BALANCES: MergedBalances = { latest: {}, streamed: {}, replaced: {} }

/** An RPC node can be behind the stream, and neither tells the block of a balance */
export function mergeReadBalances(current: MergedBalances = NO_BALANCES, read: BalancesMap): MergedBalances {
  const accepted = Object.entries(read).filter(([token, balance]) => !current.replaced[token]?.includes(balance))
  const acceptedTokens = new Set(accepted.map(([token]) => token))

  return {
    ...current,
    latest: { ...current.latest, ...Object.fromEntries(accepted) },
    replaced: Object.fromEntries(Object.entries(current.replaced).filter(([token]) => !acceptedTokens.has(token))),
  }
}

export function mergeStreamedBalances(current: MergedBalances = NO_BALANCES, update: BalancesMap): MergedBalances {
  const replaced = { ...current.replaced }

  Object.entries(update).forEach(([token, balance]) => {
    const previous = current.streamed[token]

    if (previous !== undefined && previous !== balance) replaced[token] = [...(replaced[token] ?? []), previous]
  })

  return { latest: { ...current.latest, ...update }, streamed: { ...current.streamed, ...update }, replaced }
}
