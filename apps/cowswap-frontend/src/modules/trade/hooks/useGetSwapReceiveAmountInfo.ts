import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { useFeatureFlags } from '@cowprotocol/common-hooks'
import {
  getAddressKey,
  type OrderParameters,
  type OrderQuoteResponse,
  type SolanaQuoteResponse,
} from '@cowprotocol/cow-sdk'
import { Currency } from '@cowprotocol/currency'
import { useTokenByAddress } from '@cowprotocol/tokens'
import { Nullish } from '@cowprotocol/types'
import { isEoaAtom, useWalletInfo } from '@cowprotocol/wallet'

import { useAppData } from 'modules/appData'
import {
  applyUnpricedHookGasToOrderParams,
  getEoaTwapQuotePreHooks,
  isSolanaQuoteAndPost,
  type TradeQuoteState,
  useTradeQuote,
  useTradeQuoteProtocolFee,
} from 'modules/tradeQuote'
import { useVolumeFee } from 'modules/volumeFee'

import { useDerivedTradeState } from './useDerivedTradeState'

import { ReceiveAmountInfo } from '../types'
import { getReceiveAmountInfo } from '../utils/getReceiveAmountInfo'
import { ReceiveAmountInfoParams } from '../utils/types'

interface ReceiveAmountCurrencies {
  inputCurrency: Nullish<Currency>
  outputCurrency: Nullish<Currency>
}

export function useGetSwapReceiveAmountInfo(): ReceiveAmountInfo | null {
  const params = useSwapReceiveAmountInfoParams()

  return useMemo(() => (params ? getReceiveAmountInfo(params) : null), [params])
}

export function useSwapReceiveAmountInfoParams(): ReceiveAmountInfoParams | null {
  const derivedTradeState = useDerivedTradeState()
  const tradeQuote = useTradeQuote()
  const volumeFeeBps = useVolumeFee()?.volumeBps
  const orderKind = derivedTradeState?.orderKind
  const derivedSlippage = derivedTradeState?.slippage

  const quoteResults = tradeQuote?.quote?.quoteResults
  const quoteResponse = quoteResults?.quoteResponse
  const quotedOrderParams = quoteResponse?.quote
  const orderParams = useOrderParamsWithEoaTwapHookGas(quoteResponse)
  const protocolFeeBps = useTradeQuoteProtocolFee()
  const solanaQuoteResponse = useMemo(() => getSolanaQuoteResponse(tradeQuote?.quote), [tradeQuote?.quote])

  const { inputCurrency, outputCurrency } = useQuoteCurrencies()

  return useMemo(() => {
    // Avoid states mismatch
    if (orderKind !== orderParams?.kind || orderKind !== quotedOrderParams?.kind) return null
    if (!orderParams || !quotedOrderParams || !inputCurrency || !outputCurrency || !derivedSlippage) return null

    return {
      orderParams,
      quotedOrderParams,
      inputCurrency,
      outputCurrency,
      slippagePercent: derivedSlippage,
      partnerFeeBps: volumeFeeBps,
      protocolFeeBps,
      solanaQuoteResponse,
    }
  }, [
    orderKind,
    orderParams,
    quotedOrderParams,
    volumeFeeBps,
    inputCurrency,
    outputCurrency,
    protocolFeeBps,
    derivedSlippage,
    solanaQuoteResponse,
  ])
}

function getSolanaQuoteResponse(quote: TradeQuoteState['quote']): SolanaQuoteResponse | undefined {
  if (!isSolanaQuoteAndPost(quote)) return undefined

  const { quoteResponse } = quote.quoteResults

  // The SDK types `quoteResults` as the EVM `QuoteResults`, dropping `quote.costs` that is there at runtime
  return { ...quoteResponse, quote: { ...quoteResponse.quote, costs: quote.solanaQuote.costs } }
}

function useOrderParamsWithEoaTwapHookGas(quoteResponse: OrderQuoteResponse | undefined): OrderParameters | undefined {
  const { isTwapEoaEnabled } = useFeatureFlags()
  const isEoa = useAtomValue(isEoaAtom)
  const { chainId } = useWalletInfo()
  const appData = useAppData()

  return useMemo(() => {
    const additionalPreHooks = getEoaTwapQuotePreHooks({
      orderClass: appData?.doc?.metadata?.orderClass?.orderClass,
      isTwapEoaEnabled: !!isTwapEoaEnabled,
      isEoa,
      chainId,
    })

    return quoteResponse
      ? applyUnpricedHookGasToOrderParams(quoteResponse.quote, additionalPreHooks, quoteResponse.verified)
      : undefined
  }, [quoteResponse, appData?.doc?.metadata?.orderClass?.orderClass, isTwapEoaEnabled, isEoa, chainId])
}

function useQuoteCurrencies(): ReceiveAmountCurrencies {
  const tradeQuote = useTradeQuote().quote
  const quoteResults = tradeQuote?.quoteResults
  const quote = quoteResults?.quoteResponse?.quote

  // A native-SOL buy is quoted against WSOL (`toSplMint` in `@cowprotocol/sdk-trading-solana`), so the
  // response echoes the wrapped mint while settlement credits lamports. `tradeParameters` keeps the mint
  // the user asked for, which is the one every amount has to be labelled with.
  const buyToken = isSolanaQuoteAndPost(tradeQuote) ? quoteResults?.tradeParameters.buyToken : quote?.buyToken

  const inputCurrency = useTokenByAddress(quote?.sellToken && getAddressKey(quote.sellToken))
  const outputCurrency = useTokenByAddress(buyToken && getAddressKey(buyToken))

  return { inputCurrency, outputCurrency }
}
