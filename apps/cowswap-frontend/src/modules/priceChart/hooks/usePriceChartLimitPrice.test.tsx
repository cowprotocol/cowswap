import { useQuery } from '@tanstack/react-query'

import { Fraction, Price, Token } from '@cowprotocol/currency'

import { renderHook } from '@testing-library/react'

import { usePriceChartLimitPrice } from './usePriceChartLimitPrice'

import { getLimitPriceFromRate } from '../lib/priceChartLimitPrice.utils'

import type { ChartMetric } from '../lib/priceChart.types'

jest.mock('@tanstack/react-query', () => ({ useQuery: jest.fn() }))
jest.mock('modules/usdAmount', () => ({ useUsdPrice: () => ({ price: { toSignificant: () => '1' } }) }))

it('scales reference lines by supply without requiring price selection and waits for supply', () => {
  const inputCurrency = new Token(1, '0x0000000000000000000000000000000000000001', 18)
  const outputCurrency = new Token(1, '0x0000000000000000000000000000000000000002', 18)
  const referenceLines = [
    { id: 'limit', label: 'Limit', variant: 'trade' as const, price: new Price(inputCurrency, outputCurrency, 1, 2) },
  ]
  jest.mocked(useQuery).mockReturnValue({ data: 100 } as ReturnType<typeof useQuery>)
  const { result, rerender } = renderHook(
    ({ metric }) =>
      usePriceChartLimitPrice({
        activeCurrency: inputCurrency,
        inputCurrency,
        outputCurrency,
        metric,
        supplyVariant: 'circulating',
        referenceLines,
      }),
    { initialProps: { metric: 'marketCap' as ChartMetric } },
  )
  expect(useQuery).toHaveBeenLastCalledWith(expect.objectContaining({ enabled: true }))
  expect(result.current.referenceLines[0].price).toBe(200)
  rerender({ metric: 'price' })
  expect(result.current.referenceLines[0].price).toBe(2)
  jest.mocked(useQuery).mockReturnValue({ data: undefined } as ReturnType<typeof useQuery>)
  rerender({ metric: 'marketCap' })
  expect(result.current.referenceLines).toEqual([])
})

it.each([false, true])('picks the same order rate and projects matching overlays (inverted: %s)', (inverted) => {
  const inputCurrency = new Token(1, '0x0000000000000000000000000000000000000001', 18)
  const outputCurrency = new Token(1, '0x0000000000000000000000000000000000000002', 6)
  const otherCurrency = new Token(1, '0x0000000000000000000000000000000000000003', 18)
  const otherChain = new Token(100, inputCurrency.address, 18)
  const limit = getLimitPriceFromRate(inputCurrency, outputCurrency, new Fraction(16_000))
  const protection = getLimitPriceFromRate(inputCurrency, outputCurrency, new Fraction(12_800))
  const referenceLines = [
    { id: 'draft', label: 'Limit', variant: 'trade' as const, price: limit },
    {
      id: 'open',
      label: 'Open',
      labels: { sell: 'Buy quote', buy: 'Sell quote' },
      variant: 'open-order' as const,
      price: limit.invert(),
    },
    { id: 'twap', label: 'Protection', variant: 'worst-acceptable-price' as const, price: protection },
    {
      id: 'other-pair',
      label: 'Other pair',
      variant: 'open-order' as const,
      price: new Price(inputCurrency, otherCurrency, 1, 2),
    },
    {
      id: 'other-chain',
      label: 'Other chain',
      variant: 'open-order' as const,
      price: new Price(otherChain, outputCurrency, 1, 2),
    },
  ]
  const onSelectLimitPrice = jest.fn()
  const { result } = renderHook(() =>
    usePriceChartLimitPrice({
      activeCurrency: inverted ? outputCurrency : inputCurrency,
      quoteCurrency: inverted ? inputCurrency : outputCurrency,
      inputCurrency,
      outputCurrency,
      metric: 'price',
      supplyVariant: 'circulating',
      referenceLines,
      onSelectLimitPrice,
    }),
  )

  const chartPrice = inverted ? 0.0000625 : 16_000
  expect(result.current.referenceLines).toMatchObject([
    { id: 'draft', price: chartPrice },
    { id: 'open', price: chartPrice, label: inverted ? 'Sell quote' : 'Buy quote' },
    { id: 'twap', price: inverted ? 1 / 12_800 : 12_800 },
  ])
  result.current.onSelectPrice?.(0)
  result.current.onSelectPrice?.(Infinity)
  expect(onSelectLimitPrice).not.toHaveBeenCalled()

  result.current.onSelectPrice?.(chartPrice)
  expect(onSelectLimitPrice).toHaveBeenCalledTimes(1)
  expect(onSelectLimitPrice.mock.calls[0][0].equalTo(new Fraction(16_000))).toBe(true)
})

it.each([0.0000005, 0.0000015])('plots the full %s rate for USD and ratio charts', (rate) => {
  const inputCurrency = new Token(1, '0x0000000000000000000000000000000000000001', 18)
  const outputCurrency = new Token(1, '0x0000000000000000000000000000000000000002', 6)
  const price = getLimitPriceFromRate(
    inputCurrency,
    outputCurrency,
    new Fraction(Math.round(rate * 2_000_000), 2_000_000),
  )
  const { result, rerender } = renderHook(
    ({ quoteCurrency }: { quoteCurrency?: Token }) =>
      usePriceChartLimitPrice({
        activeCurrency: inputCurrency,
        inputCurrency,
        outputCurrency,
        quoteCurrency,
        metric: 'price',
        supplyVariant: 'circulating',
        referenceLines: [{ id: 'limit', label: 'Limit', variant: 'trade', price }],
      }),
    { initialProps: { quoteCurrency: outputCurrency } as { quoteCurrency?: Token } },
  )

  expect(result.current.referenceLines).toMatchObject([{ price: rate }])
  rerender({ quoteCurrency: undefined })
  expect(result.current.referenceLines).toMatchObject([{ price: rate }])
})
