import { atom } from 'jotai'

import { getCurrencyAddress } from '@cowprotocol/common-utils'
import { getAddressKey, mapAddressToSupportedNetworks } from '@cowprotocol/cow-sdk'
import { walletInfoAtom } from '@cowprotocol/wallet'
import { resolveFlexibleConfig } from '@cowprotocol/widget-lib'

import { correlatedTokensAtom } from 'entities/correlatedTokens'
import { injectedWidgetPartnerFeeAtom } from 'entities/injectedWidget'

import { derivedTradeStateAtom, tradeTypeAtom } from 'modules/trade'
import { tradeQuotesAtom } from 'modules/tradeQuote'

import { TradeTypeToWidgetTradeTypeMap } from 'common/modules/tradeNavigation'
import { getAddressValidationStrategy } from 'common/utils/addressValidation/addressValidationStrategy'
import { getBridgeIntermediateTokenAddress } from 'common/utils/getBridgeIntermediateTokenAddress'

import { isCorrelatedTrade } from './isCorrelatedTrade'
import { safeAppFeeAtom } from './safeAppFeeAtom'

import { VolumeFee } from '../types'

const DEFAULT_FEE_RECIPIENT_PER_NETWORK = mapAddressToSupportedNetworks('0xF0d92d7166d72388812B5f4e696082b321C2c466')
const DEFAULT_FEE_BPS = 1

export const volumeFeeAtom = atom<VolumeFee | undefined>((get) => {
  const widgetPartnerFee = get(widgetPartnerFeeAtom)
  const safeAppFee = get(safeAppFeeAtom)
  const shouldSkipFee = get(shouldSkipFeeAtom)
  const { chainId } = get(walletInfoAtom)

  if (!widgetPartnerFee && shouldSkipFee) {
    return undefined
  }

  // CoW Swap Fee won't be enabled when in Widget mode, thus it takes precedence here
  const existingFee = safeAppFee || widgetPartnerFee
  if (existingFee) return existingFee

  // Deliberately conservative default for the non-widget, non-Safe path.
  const recipient = DEFAULT_FEE_RECIPIENT_PER_NETWORK[chainId]

  // Solana can't pay an EVM recipient, and the order book rejects the order.
  if (!getAddressValidationStrategy(chainId).isValidAddress(recipient)) {
    return undefined
  }

  return { volumeBps: DEFAULT_FEE_BPS, recipient }
})

const shouldSkipFeeAtom = atom<boolean>((get) => {
  const { chainId } = get(walletInfoAtom)
  const { inputCurrency, outputCurrency } = get(derivedTradeStateAtom) || {}
  const correlatedTokens = get(correlatedTokensAtom)[chainId]

  if (!inputCurrency || !outputCurrency || !correlatedTokens) return false

  const inputCurrencyAddress = getAddressKey(getCurrencyAddress(inputCurrency))

  let outputCurrencyAddress = getAddressKey(getCurrencyAddress(outputCurrency))

  if (inputCurrency.chainId !== outputCurrency.chainId) {
    const tradeQuotes = get(tradeQuotesAtom)
    const bridgeQuote = tradeQuotes[inputCurrencyAddress]?.bridgeQuote ?? null

    const bridgeOutputAddr = getBridgeIntermediateTokenAddress(bridgeQuote)
    outputCurrencyAddress = bridgeOutputAddr ? getAddressKey(bridgeOutputAddr) : ''
  }

  return isCorrelatedTrade(inputCurrencyAddress, outputCurrencyAddress, correlatedTokens)
})

const widgetPartnerFeeAtom = atom<VolumeFee | undefined>((get) => {
  const { chainId } = get(walletInfoAtom)
  const partnerFee = get(injectedWidgetPartnerFeeAtom)
  const tradeType = get(tradeTypeAtom)?.tradeType

  if (!tradeType || !partnerFee) {
    return undefined
  }

  const bps = resolveFlexibleConfig(partnerFee.bps, chainId, TradeTypeToWidgetTradeTypeMap[tradeType])
  const recipient = resolveFlexibleConfig(partnerFee.recipient, chainId, TradeTypeToWidgetTradeTypeMap[tradeType])

  if (!bps || !recipient) return undefined

  // A recipient from the other address family can't be paid, and the Solana order book rejects it.
  if (!getAddressValidationStrategy(chainId).isValidAddress(recipient)) return undefined

  return {
    volumeBps: bps,
    recipient,
  }
})
