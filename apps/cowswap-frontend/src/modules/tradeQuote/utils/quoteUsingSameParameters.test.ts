import { QuoteBridgeRequest } from '@cowprotocol/sdk-bridging'

import { quoteUsingSameParameters } from './quoteUsingSameParameters'

import { DEFAULT_TRADE_QUOTE_STATE, TradeQuoteState } from '../state/tradeQuoteAtom'

const SELL_TOKEN = 'So11111111111111111111111111111111111111112'
const BUY_TOKEN = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
const PARTNER_FEE = { volumeBps: 50, recipient: '587C1h79Cht1q689DrUtWajBFPFLNh81azqYZCuB2GxD' }

const baseTradeParameters = {
  owner: 'owner',
  kind: 'sell',
  amount: '1000',
  validFor: 1800,
  receiver: 'owner',
  sellToken: SELL_TOKEN,
  buyToken: BUY_TOKEN,
}

function nextParams(swapSlippageBps: number | undefined): QuoteBridgeRequest {
  return {
    owner: 'owner',
    kind: 'sell',
    amount: 1000n,
    validFor: 1800,
    receiver: 'owner',
    sellTokenAddress: SELL_TOKEN,
    buyTokenAddress: BUY_TOKEN,
    swapSlippageBps,
  } as unknown as QuoteBridgeRequest
}

function quoteState(slippageBps: number | undefined, isSolana: boolean): TradeQuoteState {
  return {
    ...DEFAULT_TRADE_QUOTE_STATE,
    quote: {
      quoteResults: { tradeParameters: { ...baseTradeParameters, slippageBps } },
      ...(isSolana ? { solanaQuote: {} } : null),
    },
  } as unknown as TradeQuoteState
}

describe('quoteUsingSameParameters() slippage', () => {
  describe('Solana quote', () => {
    it('is the same when neither request passed a slippage', () => {
      expect(
        quoteUsingSameParameters(quoteState(undefined, true), nextParams(undefined), undefined, undefined, true),
      ).toBe(true)
    })

    it('ignores appData changes that leave the partner fee alone', () => {
      expect(
        quoteUsingSameParameters(
          quoteState(undefined, true),
          nextParams(undefined),
          appDataDoc('market', 10),
          appDataDoc('limit', 50),
          true,
        ),
      ).toBe(true)
    })

    it.each([
      ['a fee appears', undefined, PARTNER_FEE],
      ['the fee is removed', PARTNER_FEE, undefined],
      ['the fee bps change', PARTNER_FEE, { ...PARTNER_FEE, volumeBps: 100 }],
    ])('requotes when %s, since the signed amounts include it', (_, currentFee, nextFee) => {
      expect(
        quoteUsingSameParameters(
          quoteState(undefined, true),
          nextParams(undefined),
          withPartnerFee(appDataDoc('market', 10), currentFee),
          withPartnerFee(appDataDoc('market', 10), nextFee),
          true,
        ),
      ).toBe(false)
    })

    it('keeps the quote when the partner fee is the same', () => {
      const appData = withPartnerFee(appDataDoc('market', 10), PARTNER_FEE)

      expect(quoteUsingSameParameters(quoteState(undefined, true), nextParams(undefined), appData, appData, true)).toBe(
        true,
      )
    })

    it('requotes when the slippage switches from explicit to the quote suggestion', () => {
      expect(quoteUsingSameParameters(quoteState(50, true), nextParams(undefined), undefined, undefined, true)).toBe(
        false,
      )
    })

    it('requotes when the slippage switches from the quote suggestion to explicit', () => {
      expect(quoteUsingSameParameters(quoteState(undefined, true), nextParams(50), undefined, undefined, false)).toBe(
        false,
      )
    })

    it('requotes when the explicit slippage changes even with smart slippage', () => {
      expect(quoteUsingSameParameters(quoteState(50, true), nextParams(80), undefined, undefined, true)).toBe(false)
    })
  })

  describe('EVM quote', () => {
    it('ignores slippage changes with smart slippage', () => {
      expect(quoteUsingSameParameters(quoteState(50, false), nextParams(80), undefined, undefined, true)).toBe(true)
    })

    it('requotes when appData appears', () => {
      const appData = { appCode: 'CoW Swap', metadata: {} } as unknown as Parameters<typeof quoteUsingSameParameters>[3]

      expect(quoteUsingSameParameters(quoteState(50, false), nextParams(50), undefined, appData, false)).toBe(false)
    })

    it('ignores a missing next slippage', () => {
      expect(quoteUsingSameParameters(quoteState(50, false), nextParams(undefined), undefined, undefined, false)).toBe(
        true,
      )
    })
  })

  describe('bridge quote', () => {
    const bridgeQuoteState = (slippageBps: number): TradeQuoteState =>
      ({
        ...quoteState(slippageBps, false),
        bridgeQuote: {
          tradeParameters: {
            validFor: 1800,
            receiver: 'owner',
            sellTokenChainId: 1,
            buyTokenAddress: BUY_TOKEN,
            buyTokenChainId: 8453,
          },
        },
      }) as unknown as TradeQuoteState

    const bridgeNextParams = (swapSlippageBps: number | undefined): QuoteBridgeRequest =>
      ({ ...nextParams(swapSlippageBps), sellTokenChainId: 1, buyTokenChainId: 8453 }) as QuoteBridgeRequest

    it.each([
      ['requotes when the slippage changes from 0', 0, 2, 2, false],
      ['requotes when switching to auto raises the signed slippage', 10, undefined, 50, false],
      ['keeps the quote when the signed slippage is lower', 50, undefined, 30, true],
    ])('%s', (_, quoteBps, nextBps, signedBps, isSame) => {
      const appData = appDataDoc('market', signedBps)
      const isAuto = nextBps === undefined

      expect(
        quoteUsingSameParameters(bridgeQuoteState(quoteBps), bridgeNextParams(nextBps), appData, appData, isAuto),
      ).toBe(isSame)
    })
  })
})

type AppDataDoc = Parameters<typeof quoteUsingSameParameters>[3]

function appDataDoc(orderClass: string, slippageBips: number, enableWaitForCow?: boolean): AppDataDoc {
  return {
    appCode: 'CoW Swap',
    metadata: {
      orderClass: { orderClass },
      quote: { slippageBips },
      ...(enableWaitForCow !== undefined ? { enableWaitForCow } : {}),
    },
  } as unknown as AppDataDoc
}

function evmNextParams(partiallyFillable: boolean): QuoteBridgeRequest {
  return { ...nextParams(10), partiallyFillable } as QuoteBridgeRequest
}

function evmQuoteState(partiallyFillable: boolean): TradeQuoteState {
  return {
    ...DEFAULT_TRADE_QUOTE_STATE,
    quote: {
      quoteResults: { tradeParameters: { ...baseTradeParameters, slippageBps: 0, partiallyFillable } },
    },
  } as unknown as TradeQuoteState
}

function withPartnerFee(doc: AppDataDoc, partnerFee: typeof PARTNER_FEE | undefined): AppDataDoc {
  if (!doc || !partnerFee) return doc

  return { ...doc, metadata: { ...doc.metadata, partnerFee } } as AppDataDoc
}

describe('quoteUsingSameParameters() order type', () => {
  it('requotes a Limit quote for a Swap form with the same pair and amount', () => {
    expect(
      quoteUsingSameParameters(
        evmQuoteState(false),
        evmNextParams(false),
        appDataDoc('limit', 0),
        appDataDoc('market', 10),
        false,
      ),
    ).toBe(false)
  })

  it('requotes when partiallyFillable changes', () => {
    expect(
      quoteUsingSameParameters(
        evmQuoteState(true),
        evmNextParams(false),
        appDataDoc('market', 10),
        appDataDoc('market', 10),
        false,
      ),
    ).toBe(false)
  })

  it('keeps the quote when only the quote slippage metadata changes', () => {
    expect(
      quoteUsingSameParameters(
        evmQuoteState(false),
        evmNextParams(false),
        appDataDoc('market', 10),
        appDataDoc('market', 50),
        true,
      ),
    ).toBe(true)
  })
})

describe('quoteUsingSameParameters() enableWaitForCow', () => {
  it.each([
    ['requotes when enableWaitForCow changes from true to missing', true, undefined, false],
    ['requotes when enableWaitForCow changes from true to false', true, false, false],
    ['requotes when enableWaitForCow changes from missing to false', undefined, false, false],
    ['keeps the quote when enableWaitForCow stays true', true, true, true],
    ['keeps the quote when enableWaitForCow stays false', false, false, true],
  ])('%s', (_, currentFlag, nextFlag, isSame) => {
    expect(
      quoteUsingSameParameters(
        evmQuoteState(false),
        evmNextParams(false),
        appDataDoc('market', 10, currentFlag),
        appDataDoc('market', 10, nextFlag),
        false,
      ),
    ).toBe(isSame)
  })
})
