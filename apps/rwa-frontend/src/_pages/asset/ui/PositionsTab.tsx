'use client'

import { useAtomValue } from 'jotai'
import { type ReactNode, useEffect } from 'react'

import styles from './AccountTable.module.css'

import { getPositionValue } from '../lib/positionValue'

import { assetQueryAtomFamily, DividendNotes, type RwaAsset, type RwaToken } from '@/entities/asset'
import { getChainLabel } from '@/shared/lib/chain'
import { formatExactTokenAmount, formatTokenAmount } from '@/shared/lib/format'
import { RoundedUsd, RoundedValue } from '@/shared/ui/rounded-value'
import { StatusMessage } from '@/shared/ui/status-message'
import { type AccountBalances, AccountTableSkeleton } from '@/widgets/account'

interface PositionsTabProps {
  asset: RwaAsset
  balances: AccountBalances<RwaToken>
  isLoading: boolean
}

export function PositionsTab({ asset, balances, isLoading }: PositionsTabProps): ReactNode {
  const { positions, error, refresh } = balances
  const market = useAtomValue(assetQueryAtomFamily(asset.ticker)).data?.market

  useEffect(refresh, [refresh])

  if (isLoading || !positions) {
    return error && !isLoading ? (
      <StatusMessage>Failed to load balances: {error.message}</StatusMessage>
    ) : (
      <AccountTableSkeleton label="Loading positions" />
    )
  }

  return (
    <>
      {error && <p className={styles.warning}>Some balances are unavailable: {error.message}</p>}
      {positions.length ? (
        <div className={styles.scroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Token</th>
                <th>Network</th>
                <th className={styles.numeric}>Balance</th>
                <th className={styles.numeric}>Value</th>
              </tr>
            </thead>
            <tbody>
              {positions.map(({ token, balance }) => (
                <tr key={`${token.chainId}:${token.address}`}>
                  <td>
                    {token.symbol}
                    <span className={styles.secondary}>{token.name}</span>
                  </td>
                  <td>{getChainLabel(token.chainId)}</td>
                  <td className={styles.numeric}>
                    <RoundedValue exact={formatExactTokenAmount(balance, token.decimals)}>
                      {formatTokenAmount(balance, token.decimals)}
                    </RoundedValue>
                  </td>
                  <td className={styles.numeric}>
                    <RoundedUsd value={getPositionValue(token, balance, market)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <StatusMessage>You don&apos;t hold any {asset.ticker} tokens</StatusMessage>
      )}
      <DividendNotes className={styles.dividendNotes} tokens={positions.map(({ token }) => token)} />
    </>
  )
}
