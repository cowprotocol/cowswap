import type { TradeLeg } from './tradeLeg'

import { formatExactTokenAmount, formatTokenAmount, shortenAddress, toTokenUnits } from '@/shared/lib/format'

const priceFormatter = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 6 })

export function formatAssetAmount({ assetAmount, assetToken }: TradeLeg): string {
  return `${formatTokenAmount(assetAmount, assetToken.decimals)} ${assetToken.symbol}`
}

export function formatCounterAmount({ counterAmount, counterToken, counterTokenAddress }: TradeLeg): string {
  return `${formatTokenAmount(counterAmount, counterToken?.decimals)} ${getCounterSymbol(counterToken?.symbol, counterTokenAddress)}`
}

export function formatExactPaidAmount(leg: TradeLeg): string {
  return leg.side === 'buy' ? formatExactCounterAmount(leg) : formatExactAssetAmount(leg)
}

export function formatExactReceivedAmount(leg: TradeLeg): string {
  return leg.side === 'buy' ? formatExactAssetAmount(leg) : formatExactCounterAmount(leg)
}

export function formatLegPrice(leg: TradeLeg): string {
  const { assetAmount, assetToken, counterAmount, counterToken, counterTokenAddress } = leg
  const assetUnits = toTokenUnits(assetAmount, assetToken.decimals)

  if (!counterToken || !assetUnits) return '—'

  const price = toTokenUnits(counterAmount, counterToken.decimals) / assetUnits

  return `${priceFormatter.format(price)} ${getCounterSymbol(counterToken.symbol, counterTokenAddress)}`
}

export function formatPaidAmount(leg: TradeLeg): string {
  return leg.side === 'buy' ? formatCounterAmount(leg) : formatAssetAmount(leg)
}

export function formatReceivedAmount(leg: TradeLeg): string {
  return leg.side === 'buy' ? formatAssetAmount(leg) : formatCounterAmount(leg)
}

function formatExactAssetAmount({ assetAmount, assetToken }: TradeLeg): string {
  return `${formatExactTokenAmount(assetAmount, assetToken.decimals)} ${assetToken.symbol}`
}

function formatExactCounterAmount({ counterAmount, counterToken, counterTokenAddress }: TradeLeg): string {
  return `${formatExactTokenAmount(counterAmount, counterToken?.decimals)} ${getCounterSymbol(counterToken?.symbol, counterTokenAddress)}`
}

function getCounterSymbol(symbol: string | undefined, address: string): string {
  return symbol || shortenAddress(address)
}

/** Counter token units per one asset token */
