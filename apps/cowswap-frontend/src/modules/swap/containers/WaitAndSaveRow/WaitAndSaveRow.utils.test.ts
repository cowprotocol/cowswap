import { USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { CurrencyAmount } from '@cowprotocol/currency'

import { isWaitAndSaveFeeLoading, WaitAndSaveFeeLoadingParams } from './WaitAndSaveRow.utils'

const sellAmount = CurrencyAmount.fromRawAmount(WETH_MAINNET, 10n ** 18n)
const buyAmount = CurrencyAmount.fromRawAmount(USDC_MAINNET, 1_000000n)

const settledQuote: WaitAndSaveFeeLoadingParams = {
  inputCurrencyAmount: sellAmount,
  outputCurrencyAmount: buyAmount,
  inputCurrency: WETH_MAINNET,
  outputCurrency: USDC_MAINNET,
  quoteSellCurrency: WETH_MAINNET,
  quoteBuyCurrency: USDC_MAINNET,
  quoteInFlight: false,
  hasQuoteError: false,
}

describe('isWaitAndSaveFeeLoading', () => {
  it('does not show a skeleton when neither amount is set', () => {
    expect(
      isWaitAndSaveFeeLoading({
        ...settledQuote,
        inputCurrencyAmount: null,
        outputCurrencyAmount: null,
        quoteSellCurrency: undefined,
        quoteBuyCurrency: undefined,
        quoteInFlight: true,
      }),
    ).toBe(false)

    expect(
      isWaitAndSaveFeeLoading({
        ...settledQuote,
        inputCurrencyAmount: CurrencyAmount.fromRawAmount(WETH_MAINNET, 0),
        outputCurrencyAmount: CurrencyAmount.fromRawAmount(USDC_MAINNET, 0),
        quoteSellCurrency: undefined,
        quoteBuyCurrency: undefined,
        quoteInFlight: true,
      }),
    ).toBe(false)
  })

  it('does not show a skeleton when no buy token is selected', () => {
    expect(
      isWaitAndSaveFeeLoading({
        ...settledQuote,
        outputCurrency: null,
        quoteSellCurrency: undefined,
        quoteBuyCurrency: undefined,
        quoteInFlight: true,
      }),
    ).toBe(false)
  })

  it('shows a skeleton while the first exact-sell quote loads with an empty buy amount', () => {
    expect(
      isWaitAndSaveFeeLoading({
        ...settledQuote,
        outputCurrencyAmount: null,
        quoteSellCurrency: undefined,
        quoteBuyCurrency: undefined,
        quoteInFlight: true,
      }),
    ).toBe(true)
  })

  it('shows a skeleton while the first exact-buy quote loads with an empty sell amount', () => {
    expect(
      isWaitAndSaveFeeLoading({
        ...settledQuote,
        inputCurrencyAmount: null,
        quoteSellCurrency: undefined,
        quoteBuyCurrency: undefined,
        quoteInFlight: true,
      }),
    ).toBe(true)
  })

  it('does not treat an empty derived amount after a failed quote as loading', () => {
    expect(
      isWaitAndSaveFeeLoading({
        ...settledQuote,
        outputCurrencyAmount: null,
        quoteSellCurrency: undefined,
        quoteBuyCurrency: undefined,
        hasQuoteError: true,
      }),
    ).toBe(false)

    expect(
      isWaitAndSaveFeeLoading({
        ...settledQuote,
        inputCurrencyAmount: null,
        quoteSellCurrency: undefined,
        quoteBuyCurrency: undefined,
        hasQuoteError: true,
      }),
    ).toBe(false)
  })

  it('shows a skeleton again when a quote retries after an error', () => {
    expect(
      isWaitAndSaveFeeLoading({
        ...settledQuote,
        outputCurrencyAmount: null,
        quoteSellCurrency: undefined,
        quoteBuyCurrency: undefined,
        quoteInFlight: true,
        hasQuoteError: true,
      }),
    ).toBe(true)
  })

  it('keeps a matching settled quote visible', () => {
    expect(isWaitAndSaveFeeLoading(settledQuote)).toBe(false)
  })

  it('shows a skeleton while the quote is in flight', () => {
    expect(isWaitAndSaveFeeLoading({ ...settledQuote, quoteInFlight: true })).toBe(true)
  })

  it('shows a skeleton when a token change clears the quote', () => {
    expect(
      isWaitAndSaveFeeLoading({
        ...settledQuote,
        quoteSellCurrency: undefined,
        quoteBuyCurrency: undefined,
      }),
    ).toBe(true)
  })
})
