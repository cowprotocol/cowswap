'use client'

import { type ReactNode, useState } from 'react'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

import styles from './Portfolio.module.css'

import type { Holding, TokenHolding } from '../lib/holdings'
import type { Portfolio } from '../model/usePortfolio'

import {
  DividendNotes,
  getAssetPath,
  getTokenKey,
  isListedAsset,
  isRwaChain,
  RWA_ASSET_TYPE_LABELS,
} from '@/entities/asset'
import { getChainLabel, getExplorerAddressUrl } from '@/shared/lib/chain'
import {
  EMPTY_VALUE,
  formatExactNumber,
  formatExactTokenAmount,
  formatWithMinimum,
  toTokenUnits,
} from '@/shared/lib/format'
import { ArrowRightIcon, ChevronDownIcon, LinkIcon } from '@/shared/ui/icons'
import { RoundedUsd, RoundedValue } from '@/shared/ui/rounded-value'
import { StatusMessage } from '@/shared/ui/status-message'
import { TokenLogo } from '@/shared/ui/token-logo'
import { RowMenu } from '@/widgets/account'

const sharesFormatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const tokenAmountFormatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 })

interface HoldingRowsProps {
  holding: Holding
  getLogoUrl: Portfolio['getLogoUrl']
  arePricesLoading: boolean
}

interface HoldingsTableProps {
  holdings: Holding[]
  getLogoUrl: Portfolio['getLogoUrl']
  /** The wallet holds no stock tokens, as opposed to none matching the filters */
  isWalletEmpty: boolean
  isFiltered: boolean
  arePricesLoading: boolean
}

interface TokenRowProps {
  holding: Holding
  tokenHolding: TokenHolding
  getLogoUrl: Portfolio['getLogoUrl']
  className: string
  arePricesLoading: boolean
}

export function HoldingsTable({
  holdings,
  getLogoUrl,
  isWalletEmpty,
  isFiltered,
  arePricesLoading,
}: HoldingsTableProps): ReactNode {
  const isEmpty = !holdings.length

  return (
    <>
      <div className={styles.scroll}>
        <table className={styles.table} aria-busy={arePricesLoading || undefined}>
          <thead>
            <tr>
              <th className={styles.assetColumn}>Asset / stock token</th>
              <th className={styles.numeric}>You hold</th>
              {isEmpty ? (
                <th className={styles.numeric}>Underlying value</th>
              ) : (
                <th className={`${styles.numeric} ${styles.sorted}`} aria-sort="descending">
                  <span aria-hidden="true">↓</span> Underlying value
                </th>
              )}
              <th className={styles.menuColumn}>
                <span className={styles.visuallyHidden}>Actions</span>
              </th>
            </tr>
          </thead>
          {holdings.map((holding) => (
            <HoldingRows
              key={holding.asset.ticker}
              holding={holding}
              getLogoUrl={getLogoUrl}
              arePricesLoading={arePricesLoading}
            />
          ))}
        </table>
      </div>
      {isEmpty ? (
        isWalletEmpty ? (
          <EmptyWallet />
        ) : (
          <StatusMessage>
            {isFiltered ? 'No positions match the filters' : 'No positions on the networks that loaded'}
          </StatusMessage>
        )
      ) : (
        <DividendNotes
          className={styles.dividendNotes}
          tokens={holdings.flatMap(({ tokens }) => tokens.map(({ token }) => token))}
        />
      )}
    </>
  )
}

function EmptyWallet(): ReactNode {
  return (
    <section className={styles.emptyWallet} aria-labelledby="portfolio-empty-title">
      <h2 id="portfolio-empty-title">No stock tokens in this wallet yet</h2>
      <p>Stock tokens you buy, from any issuer and network, show here with your open orders and activity.</p>
      <Link className={styles.exploreLink} href="/">
        Explore assets
      </Link>
    </section>
  )
}

function getWellClassName(index: number, count: number): string {
  return [styles.tokenRow, index === 0 && styles.firstTokenRow, index === count - 1 && styles.lastTokenRow]
    .filter(Boolean)
    .join(' ')
}

function HoldingRows({ holding, getLogoUrl, arePricesLoading }: HoldingRowsProps): ReactNode {
  const { asset, tokens, shares, value } = holding
  const router = useRouter()
  const [isExpanded, setIsExpanded] = useState(tokens.length > 1)
  const tokensLabel = `${tokens.length} stock token${tokens.length === 1 ? '' : 's'}`
  const assetPath = isListedAsset(asset) ? getAssetPath(asset.ticker, { from: 'portfolio' }) : null

  return (
    <tbody className={styles.group}>
      <tr className={styles.assetRow}>
        <td>
          <div className={styles.holding}>
            <button
              type="button"
              className={styles.expandButton}
              aria-expanded={isExpanded}
              aria-label={`${isExpanded ? 'Hide' : 'Show'} ${asset.title} stock tokens`}
              onClick={() => setIsExpanded((expanded) => !expanded)}
            >
              <ChevronDownIcon />
            </button>
            <TokenLogo symbol={asset.ticker} logoUrl={getLogoUrl(asset)} />
            <div className={styles.holdingIdentity}>
              {assetPath ? (
                <Link className={styles.holdingTitle} href={assetPath}>
                  {asset.title}
                </Link>
              ) : (
                <span className={styles.holdingTitle}>{asset.title}</span>
              )}
              <span className={styles.secondary}>
                {asset.ticker} · {RWA_ASSET_TYPE_LABELS[asset.type]} · {tokensLabel}
              </span>
            </div>
          </div>
        </td>
        <td className={`${styles.numeric} ${styles.strong}`}>
          <Shares shares={shares} />
        </td>
        <td className={`${styles.numeric} ${styles.strong}`}>
          <Value value={value} arePricesLoading={arePricesLoading} />
        </td>
        <td className={styles.menuColumn}>
          {assetPath && (
            <RowMenu
              label={`${asset.title} actions`}
              items={[
                { label: `Open ${asset.title}`, icon: <ArrowRightIcon />, onSelect: () => router.push(assetPath) },
              ]}
            />
          )}
        </td>
      </tr>
      {isExpanded &&
        tokens.map((tokenHolding, index) => (
          <TokenRow
            key={getTokenKey(tokenHolding.token)}
            holding={holding}
            tokenHolding={tokenHolding}
            getLogoUrl={getLogoUrl}
            className={getWellClassName(index, tokens.length)}
            arePricesLoading={arePricesLoading}
          />
        ))}
    </tbody>
  )
}

function Shares({ shares }: { shares: number }): ReactNode {
  return (
    <>
      <RoundedValue exact={formatExactNumber(shares)}>{formatWithMinimum(shares, sharesFormatter)}</RoundedValue>{' '}
      equivalent {shares === 1 ? 'share' : 'shares'}
    </>
  )
}

function TokenRow({
  holding: { asset },
  tokenHolding,
  getLogoUrl,
  className,
  arePricesLoading,
}: TokenRowProps): ReactNode {
  const { token, balance, shares, value } = tokenHolding
  const router = useRouter()
  const explorerUrl = getExplorerAddressUrl(token.chainId, token.address)
  const assetPath = isRwaChain(token.chainId) ? getAssetPath(asset.ticker, { token, from: 'portfolio' }) : null
  const amount =
    token.decimals === null
      ? EMPTY_VALUE
      : formatWithMinimum(toTokenUnits(balance, token.decimals), tokenAmountFormatter)

  return (
    <tr className={className}>
      <td>
        <div className={styles.holding}>
          <TokenLogo symbol={token.symbol} logoUrl={getLogoUrl(asset, token)} chainId={token.chainId} token={token} />
          <div className={styles.holdingIdentity}>
            {assetPath ? (
              <Link className={styles.tokenTitle} href={assetPath}>
                {token.symbol} · {token.issuer}
              </Link>
            ) : (
              <span className={styles.tokenTitle}>
                {token.symbol} · {token.issuer}
              </span>
            )}
            <span className={styles.secondary}>{getChainLabel(token.chainId)}</span>
          </div>
        </div>
      </td>
      <td className={styles.numeric}>
        <RoundedValue exact={formatExactTokenAmount(balance, token.decimals)}>{amount}</RoundedValue> {token.symbol}
        <span className={`${styles.secondary} ${styles.block}`}>
          <Shares shares={shares} />
        </span>
      </td>
      <td className={styles.numeric}>
        <Value value={value} arePricesLoading={arePricesLoading} />
      </td>
      <td className={styles.menuColumn}>
        <RowMenu
          label={`${token.symbol} on ${getChainLabel(token.chainId)} actions`}
          items={[
            ...(assetPath
              ? [
                  {
                    label: `Open ${token.symbol} · ${token.issuer}`,
                    icon: <ArrowRightIcon />,
                    onSelect: () => router.push(assetPath),
                  },
                ]
              : []),
            ...(explorerUrl
              ? [
                  {
                    label: 'View token on explorer',
                    icon: <LinkIcon />,
                    onSelect: () => window.open(explorerUrl, '_blank', 'noopener,noreferrer'),
                  },
                ]
              : []),
          ]}
        />
      </td>
    </tr>
  )
}

function Value({ value, arePricesLoading }: { value: number | null; arePricesLoading: boolean }): ReactNode {
  if (arePricesLoading) {
    return <span className={styles.valueSkeleton} aria-hidden="true" />
  }

  return <RoundedUsd value={value} approximate />
}
