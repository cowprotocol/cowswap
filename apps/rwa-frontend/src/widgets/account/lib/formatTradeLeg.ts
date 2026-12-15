import type { TradeLeg } from './tradeLeg'

import {
  formatExactNumber,
  formatExactTokenAmount,
  formatTokenAmount,
  shortenAddress,
  toTokenUnits,
} from '@/shared/lib/format'

const priceFormatter = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 6 })

export function formatAssetAmount({ assetAmount, assetToken }: TradeLeg): string {
  return `${formatTokenAmount(assetAmount, assetToken.decimals)} ${assetToken.symbol}`
}

export function formatCounterAmount({ counterAmount, counterToken, counterTokenAddress }: TradeLeg): string {
  return `${formatTokenAmount(counterAmount, counterToken?.decimals)} ${getCounterSymbol(counterToken?.symbol, counterTokenAddress)}`
}

export function formatExactLegPrice(leg: TradeLeg): string {
  return formatLegPriceWith(leg, formatExactNumber)
}

export function formatExactPaidAmount(leg: TradeLeg): string {
  return leg.side === 'buy' ? formatExactCounterAmount(leg) : formatExactAssetAmount(leg)
}

export function formatExactReceivedAmount(leg: TradeLeg): string {
  return leg.side === 'buy' ? formatExactAssetAmount(leg) : formatExactCounterAmount(leg)
}

/** Counter token units per one asset token */
export function formatLegPrice(leg: TradeLeg): string {
  return formatLegPriceWith(leg, (price) => priceFormatter.format(price))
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

function formatLegPriceWith(leg: TradeLeg, formatPrice: (price: number) => string): string {
  const { assetAmount, assetToken, counterAmount, counterToken, counterTokenAddress } = leg
  const assetUnits = toTokenUnits(assetAmount, assetToken.decimals)

  if (!counterToken || !assetUnits) return '—'

  const price = toTokenUnits(counterAmount, counterToken.decimals) / assetUnits

  return `${formatPrice(price)} ${getCounterSymbol(counterToken.symbol, counterTokenAddress)}`
}

function getCounterSymbol(symbol: string | undefined, address: string): string {
  return symbol || shortenAddress(address)
}
