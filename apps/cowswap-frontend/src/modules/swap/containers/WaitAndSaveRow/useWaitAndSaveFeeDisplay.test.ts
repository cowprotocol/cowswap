import { USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { renderHook } from '@testing-library/react'

import type { ReceiveAmountInfo, TradeDerivedState } from 'modules/trade'
import { TradeFormValidation, useGetTradeFormValidations } from 'modules/tradeFormValidation'

import { useWaitAndSaveFeeDisplay, WaitAndSaveFeeDisplayInput } from './useWaitAndSaveFeeDisplay'

jest.mock('modules/tradeFormValidation', () => ({
  TradeFormValidation: jest.requireActual('modules/tradeFormValidation/types').TradeFormValidation,
  useGetTradeFormValidations: jest.fn(),
}))

const mockUseGetTradeFormValidations = useGetTradeFormValidations as jest.MockedFunction<
  typeof useGetTradeFormValidations
>

const sellAmount = CurrencyAmount.fromRawAmount(WETH_MAINNET, 10n ** 18n)
const buyAmount = CurrencyAmount.fromRawAmount(USDC_MAINNET, 1_000000n)

function receiveAmountInfo(sell: Currency, buy: Currency): ReceiveAmountInfo {
  return {
    beforeAllFees: {
      sellAmount: CurrencyAmount.fromRawAmount(sell, 1),
      buyAmount: CurrencyAmount.fromRawAmount(buy, 1),
    },
  } as ReceiveAmountInfo
}

function renderFeeDisplay(props: WaitAndSaveFeeDisplayInput): ReturnType<typeof useWaitAndSaveFeeDisplay> {
  return renderHook(() => useWaitAndSaveFeeDisplay(props)).result.current
}

function tradeState(
  overrides: Partial<
    Pick<TradeDerivedState, 'inputCurrency' | 'outputCurrency' | 'inputCurrencyAmount' | 'outputCurrencyAmount'>
  > = {},
): TradeDerivedState {
  return {
    inputCurrency: WETH_MAINNET,
    outputCurrency: USDC_MAINNET,
    inputCurrencyAmount: sellAmount,
    outputCurrencyAmount: buyAmount,
    ...overrides,
  } as TradeDerivedState
}

describe('useWaitAndSaveFeeDisplay', () => {
  beforeEach(() => {
    mockUseGetTradeFormValidations.mockReturnValue(null)
  })

  it('drops the placeholder and a stale amount after a quote error settles', () => {
    expect(
      renderFeeDisplay({
        trade: tradeState({ outputCurrencyAmount: null }),
        receiveAmountInfo: null,
        quoteInFlight: true,
        hasQuoteError: true,
        saveAmount: '$1.00',
        hasSettledQuoteError: true,
      }),
    ).toEqual({ isFeeLoading: false, saveAmount: undefined })
  })

  it('shows the placeholder again while a quote retries after an error', () => {
    expect(
      renderFeeDisplay({
        trade: tradeState({ outputCurrencyAmount: null }),
        receiveAmountInfo: null,
        quoteInFlight: true,
        hasQuoteError: true,
        saveAmount: '$1.00',
        hasSettledQuoteError: false,
      }),
    ).toEqual({ isFeeLoading: true, saveAmount: undefined })
  })

  it('drops the placeholder when the trade is blocked before a quote matches', () => {
    mockUseGetTradeFormValidations.mockReturnValue([TradeFormValidation.QuoteErrors])

    expect(
      renderFeeDisplay({
        trade: tradeState(),
        receiveAmountInfo: null,
        quoteInFlight: true,
        hasQuoteError: false,
        saveAmount: '$1.00',
        hasSettledQuoteError: false,
      }),
    ).toEqual({ isFeeLoading: false, saveAmount: undefined })
  })

  it('keeps a settled save amount when the placeholder is blocked but the quote matches', () => {
    mockUseGetTradeFormValidations.mockReturnValue([TradeFormValidation.RestrictedForCountry])

    expect(
      renderFeeDisplay({
        trade: tradeState(),
        receiveAmountInfo: receiveAmountInfo(WETH_MAINNET, USDC_MAINNET),
        quoteInFlight: false,
        hasQuoteError: false,
        saveAmount: '$1.00',
        hasSettledQuoteError: false,
      }),
    ).toEqual({ isFeeLoading: false, saveAmount: '$1.00' })
  })
})
