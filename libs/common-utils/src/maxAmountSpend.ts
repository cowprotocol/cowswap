import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { getIsNativeToken } from './getIsNativeToken'

// Amount of native currency to leave for gas when selling the max amount.
// Values were derived from researched live gas costs per chain (see PR discussion).
// Avoid BigInt literals / ** — Webpack/Babel can rewrite them to Math.pow/Number and crash.
const MIN_NATIVE_CURRENCY_FOR_GAS_MAINNET = BigInt('10000000000000000') // 0.01 native (Mainnet, Sepolia)
const MIN_NATIVE_CURRENCY_FOR_GAS_POLYGON = BigInt('100000000000000000') // 0.1 POL (Polygon: high gas price relative to POL's USD value)
const MIN_NATIVE_CURRENCY_FOR_GAS_MID = BigInt('3000000000000000') // 0.003 native (BNB Chain, Linea)
const MIN_NATIVE_CURRENCY_FOR_GAS_LOW = BigInt('1000000000000000') // 0.001 native (Gnosis Chain, Arbitrum One, Base, Avalanche, Ink, Plasma)
// SOL has 9 decimals, unlike the 18-decimal tiers above, so it needs its own value rather than the
// LOW fallback. A trade transaction funds the wrapped-SOL account, the buy-token account and the order
// PDA on top of the fees (~5_000 lamports plus the priority fee of the bundle's own compute budget,
// which `resolveSolanaComputeBudget` keeps under 5_000 lamports), and the wallet itself must stay
// rent-exempt: ~6_623_480 lamports at the rent rate of 2026-09. Only a fallback for the first
// render — callers pass the live figure from `useSolanaTradeOverhead` as
// `nativeReserve` once it is known (just the wallet's rent-exempt reserve on a sponsored trade).
const MIN_NATIVE_CURRENCY_FOR_GAS_SOLANA = BigInt('10000000') // 0.01 SOL

// Per-chain native currency reserve for gas. Chains not listed fall back to the LOW tier.
const MIN_NATIVE_CURRENCY_FOR_GAS: Partial<Record<SupportedChainId, bigint>> = {
  [SupportedChainId.MAINNET]: MIN_NATIVE_CURRENCY_FOR_GAS_MAINNET,
  [SupportedChainId.SEPOLIA]: MIN_NATIVE_CURRENCY_FOR_GAS_MAINNET,
  [SupportedChainId.POLYGON]: MIN_NATIVE_CURRENCY_FOR_GAS_POLYGON,
  [SupportedChainId.BNB]: MIN_NATIVE_CURRENCY_FOR_GAS_MID,
  [SupportedChainId.LINEA]: MIN_NATIVE_CURRENCY_FOR_GAS_MID,
  [SupportedChainId.GNOSIS_CHAIN]: MIN_NATIVE_CURRENCY_FOR_GAS_LOW,
  [SupportedChainId.ARBITRUM_ONE]: MIN_NATIVE_CURRENCY_FOR_GAS_LOW,
  [SupportedChainId.BASE]: MIN_NATIVE_CURRENCY_FOR_GAS_LOW,
  [SupportedChainId.AVALANCHE]: MIN_NATIVE_CURRENCY_FOR_GAS_LOW,
  [SupportedChainId.INK]: MIN_NATIVE_CURRENCY_FOR_GAS_LOW,
  [SupportedChainId.PLASMA]: MIN_NATIVE_CURRENCY_FOR_GAS_LOW,
  [SupportedChainId.SOLANA]: MIN_NATIVE_CURRENCY_FOR_GAS_SOLANA,
}

/**
 * Given some token amount, return the max that can be spent of it
 * @param currencyAmount to return max of
 * @param canUseAllNative whether or not the use can use all the native currency, if native
 * @param nativeReserve exact amount (in raw units) the pending transaction needs on top of the sell
 *   amount — overrides the static per-chain constant when the caller knows the live figure
 */
export function maxAmountSpend(
  currencyAmount?: CurrencyAmount<Currency>,
  canUseAllNative?: boolean,
  nativeReserve?: bigint,
): CurrencyAmount<Currency> | undefined {
  if (!currencyAmount) return undefined
  if (getIsNativeToken(currencyAmount.currency) && !canUseAllNative) {
    const minNativeCurrencyForGas = nativeReserve ?? getMinNativeCurrencyForGas(currencyAmount.currency.chainId)
    if (currencyAmount.quotient > minNativeCurrencyForGas) {
      return CurrencyAmount.fromRawAmount(currencyAmount.currency, currencyAmount.quotient - minNativeCurrencyForGas)
    } else {
      return CurrencyAmount.fromRawAmount(currencyAmount.currency, BigInt(0))
    }
  }
  return currencyAmount
}

function getMinNativeCurrencyForGas(chainId: number): bigint {
  return MIN_NATIVE_CURRENCY_FOR_GAS[chainId as SupportedChainId] ?? MIN_NATIVE_CURRENCY_FOR_GAS_LOW
}
