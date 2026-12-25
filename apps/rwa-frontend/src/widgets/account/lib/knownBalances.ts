import { getAddressKey } from '@cowprotocol/cow-sdk'

import type { ChainBalancesResult } from './chainBalances'
import type { MergedBalances } from './mergeBalances'
import type { RwaTokenSummary } from '@/entities/asset'
import type { BalancesMap } from '@/shared/api'

export type KnownBalances = Partial<Record<number, KnownChainBalances>>

interface KnownChainBalances {
  balances: BalancesMap
  updatedAt: number
}

export function getKnownBalancesKey(owner: string, tokens: RwaTokenSummary[]): string {
  return [getAddressKey(owner), ...tokens.map(({ chainId, address }) => `${chainId}:${getAddressKey(address)}`)].join()
}

export function saveKnownBalances(
  known: KnownBalances | undefined,
  balances: Partial<Record<number, MergedBalances>>,
  updatedAt: number,
): KnownBalances {
  const latest = Object.entries(balances).flatMap(([chainId, chainBalances]) =>
    chainBalances ? [[chainId, { balances: chainBalances.latest, updatedAt }]] : [],
  )

  return { ...known, ...Object.fromEntries(latest) }
}

export function withKnownBalances(
  result: ChainBalancesResult,
  known: KnownChainBalances | undefined,
): ChainBalancesResult {
  if (!known || known.updatedAt <= result.dataUpdatedAt) return result

  return { ...result, data: { ...result.data, ...known.balances } }
}
