import { SwapAdvancedSettings } from '@cowprotocol/cow-sdk'
import { CrossChainQuoteAndPost, QuoteBridgeRequest } from '@cowprotocol/sdk-bridging'

import type { AppDataInfo } from 'modules/appData'

import { fetchWaitAndSaveProtocolFeeBps } from './fetchWaitAndSaveProtocolFeeBps'

const quoteParams = { kind: 'sell', amount: 1n } as QuoteBridgeRequest
const appData = {
  metadata: { enableWaitForCow: true, orderClass: { orderClass: 'market' } },
} as AppDataInfo['doc']

describe('fetchWaitAndSaveProtocolFeeBps', () => {
  it('keeps only the rate from an off quote', async () => {
    const getQuote = jest.fn(
      async (_request: QuoteBridgeRequest, _settings: SwapAdvancedSettings): Promise<CrossChainQuoteAndPost> =>
        ({
          quoteResults: {
            quoteResponse: {
              protocolFeeBps: '2',
              quote: { sellAmount: '888', buyAmount: '999' },
            },
          },
        }) as CrossChainQuoteAndPost,
    )

    const protocolFeeBps = await fetchWaitAndSaveProtocolFeeBps(quoteParams, appData, getQuote)

    expect(protocolFeeBps).toBe(2)
    expect(getQuote).toHaveBeenCalledTimes(1)

    const settings = getQuote.mock.calls[0]?.[1]
    expect(settings?.appData).toEqual(
      expect.objectContaining({ metadata: expect.objectContaining({ enableWaitForCow: false }) }),
    )
    expect(JSON.stringify(protocolFeeBps)).not.toContain('999')
  })

  it('returns nothing when the off quote has no rate', async () => {
    const getQuote = jest.fn(
      async (): Promise<CrossChainQuoteAndPost> =>
        ({ quoteResults: { quoteResponse: { quote: { buyAmount: '999' } } } }) as CrossChainQuoteAndPost,
    )

    await expect(fetchWaitAndSaveProtocolFeeBps(quoteParams, appData, getQuote)).resolves.toBeUndefined()
  })
})
