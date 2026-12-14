import { SwapAdvancedSettings } from '@cowprotocol/cow-sdk'
import { CrossChainQuoteAndPost, isBridgeQuoteAndPost, QuoteBridgeRequest } from '@cowprotocol/sdk-bridging'

import { QUOTE_SETTINGS } from 'tradingSdk/tradingSdk'

import type { AppDataInfo } from 'modules/appData'

import { parseProtocolFeeBps } from '../utils/protocolFeeBpsCache'

type GetQuote = (request: QuoteBridgeRequest, settings: SwapAdvancedSettings) => Promise<CrossChainQuoteAndPost>

export async function fetchWaitAndSaveProtocolFeeBps(
  quoteParams: QuoteBridgeRequest,
  appData: AppDataInfo['doc'],
  getQuote: GetQuote,
): Promise<number | undefined> {
  const result = await getQuote(quoteParams, {
    ...QUOTE_SETTINGS,
    appData: appDataDocWithWaitForCowOff(appData),
  })

  const quoteResponse = isBridgeQuoteAndPost(result) ? result.swap.quoteResponse : result.quoteResults.quoteResponse

  return parseProtocolFeeBps(quoteResponseProtocolFeeBps(quoteResponse))
}

function appDataDocWithWaitForCowOff(doc: AppDataInfo['doc']): AppDataInfo['doc'] {
  // `enableWaitForCow` is not in the published app-data schema. An off quote has to send false.
  const metadata = { ...doc.metadata, enableWaitForCow: false } as AppDataInfo['doc']['metadata']

  return { ...doc, metadata }
}

function quoteResponseProtocolFeeBps(quoteResponse: object): unknown {
  if (!('protocolFeeBps' in quoteResponse)) return undefined

  return quoteResponse.protocolFeeBps
}
