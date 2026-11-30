import { QuoteBridgeRequest } from '@cowprotocol/sdk-bridging'

import { doQuotePolling } from './doQuotePolling'

import { DEFAULT_TRADE_QUOTE_STATE, TradeQuoteState } from '../state/tradeQuoteAtom'

const SELL_TOKEN = '0x1111111111111111111111111111111111111111'
const BUY_TOKEN = '0x2222222222222222222222222222222222222222'

function appData(enableWaitForCow?: boolean): {
  appCode: string
  metadata: {
    orderClass: { orderClass: string }
    quote: { slippageBips: number }
    enableWaitForCow?: boolean
  }
} {
  return {
    appCode: 'CoW Swap',
    metadata: {
      orderClass: { orderClass: 'market' },
      quote: { slippageBips: 10 },
      ...(enableWaitForCow !== undefined ? { enableWaitForCow } : {}),
    },
  }
}

function cachedQuote(enableWaitForCow?: boolean): TradeQuoteState {
  return {
    ...DEFAULT_TRADE_QUOTE_STATE,
    quote: {
      quoteResults: {
        appDataInfo: { doc: appData(enableWaitForCow) },
        tradeParameters: {
          owner: '0xabc',
          kind: 'sell',
          amount: '1000',
          validFor: 1800,
          receiver: '0xabc',
          sellToken: SELL_TOKEN,
          buyToken: BUY_TOKEN,
          slippageBps: 50,
        },
      },
    },
  } as unknown as TradeQuoteState
}

const quoteParams = {
  owner: '0xabc',
  kind: 'sell',
  amount: 1000n,
  validFor: 1800,
  receiver: '0xabc',
  sellTokenAddress: SELL_TOKEN,
  buyTokenAddress: BUY_TOKEN,
  sellTokenChainId: 1,
  buyTokenChainId: 1,
  swapSlippageBps: 50,
} as unknown as QuoteBridgeRequest

function poll(currentFlag: boolean | undefined, nextFlag: boolean | undefined, forceUpdate: boolean): boolean {
  return doQuotePolling({
    currentQuote: cachedQuote(currentFlag),
    quoteParams,
    appData: appData(nextFlag) as never,
    fetchQuote: () => Promise.resolve(),
    hasParamsChanged: true,
    forceUpdate,
    isBrowserOnline: true,
    isConfirmOpen: false,
    fastQuote: false,
    hasSmartSlippage: false,
  })
}

describe('doQuotePolling enableWaitForCow', () => {
  it('fetches when the flag changes and skips when it does not', () => {
    expect(poll(undefined, true, false)).toBe(true)
    expect(poll(true, true, false)).toBe(false)
    expect(poll(true, true, true)).toBe(true)
  })
})
