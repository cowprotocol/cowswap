import { createStore, Provider } from 'jotai'
import { ReactNode } from 'react'

import { USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { OrderKind, SupportedChainId, type OrderParameters } from '@cowprotocol/cow-sdk'
import { Currency, Percent, Token } from '@cowprotocol/currency'

import { renderHook } from '@testing-library/react'

import { useDisplayedProtocolFee, useRememberedProtocolFeeBps } from './useRememberedProtocolFeeBps'

import { getReceiveAmountInfo } from '../utils/getReceiveAmountInfo'

import type { ReceiveAmountInfo } from '../types'

function renderRemembered(initial: {
  track: boolean
  bps: number | undefined
  hasQuotedFee: boolean
  sellCurrency: Currency | undefined
  buyCurrency: Currency | undefined
}): {
  result: { current: number | undefined }
  rerender: (props: typeof initial) => void
} {
  const store = createStore()
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
  const rendered = renderHook((props: typeof initial) => useRememberedProtocolFeeBps(props), {
    wrapper,
    initialProps: initial,
  })

  return { result: rendered.result, rerender: rendered.rerender }
}

describe('useRememberedProtocolFeeBps', () => {
  const quoted = {
    track: true,
    bps: 2,
    hasQuotedFee: true,
    sellCurrency: WETH_MAINNET,
    buyCurrency: USDC_MAINNET,
  }

  it('keeps the quoted rate after the on-quote drops the fee', () => {
    const { result, rerender } = renderRemembered(quoted)

    expect(result.current).toBe(2)

    rerender({ ...quoted, bps: undefined, hasQuotedFee: false })

    expect(result.current).toBe(2)
  })

  it('ignores a rate from another pair', () => {
    const { result, rerender } = renderRemembered(quoted)

    rerender({ ...quoted, sellCurrency: USDC_MAINNET, buyCurrency: WETH_MAINNET, hasQuotedFee: false, bps: undefined })

    expect(result.current).toBeUndefined()
  })
})

const SELL_TOKEN = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000001', 18, 'SELL')
const BUY_TOKEN = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000002', 6, 'BUY')

function feeQuote(protocolFeeBps: number): ReceiveAmountInfo {
  return getReceiveAmountInfo({
    orderParams: {
      kind: OrderKind.SELL,
      sellAmount: '100000000000000000000',
      buyAmount: '16000000',
      feeAmount: '0',
    } as OrderParameters,
    inputCurrency: SELL_TOKEN,
    outputCurrency: BUY_TOKEN,
    slippagePercent: new Percent(50, 10_000),
    partnerFeeBps: 0,
    protocolFeeBps,
  })
}

describe('useDisplayedProtocolFee', () => {
  it('keeps the charged rate visible while the off quote is still the on quote', () => {
    const store = createStore()
    const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
    const { result, rerender } = renderHook(
      (props: { info: ReceiveAmountInfo; waived: boolean; track: boolean }) =>
        useDisplayedProtocolFee(props.info, props.track, props.waived),
      { wrapper, initialProps: { info: feeQuote(2), waived: false, track: true } },
    )

    expect(result.current.bps).toBe(2)

    rerender({ info: feeQuote(0), waived: false, track: true })

    expect(result.current.bps).toBe(2)
    expect(result.current.amount?.greaterThan(0)).toBe(true)

    rerender({ info: feeQuote(0), waived: false, track: false })

    expect(result.current.bps).toBe(0)
  })
})
