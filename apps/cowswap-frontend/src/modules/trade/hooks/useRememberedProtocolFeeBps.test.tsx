import { createStore, Provider } from 'jotai'
import { ReactNode } from 'react'

import { USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { Currency } from '@cowprotocol/currency'

import { renderHook } from '@testing-library/react'

import { useRememberedProtocolFeeBps } from './useRememberedProtocolFeeBps'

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
