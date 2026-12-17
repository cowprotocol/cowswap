import { ReactNode } from 'react'

import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import { USDC_MAINNET } from '@cowprotocol/common-const'
import { CurrencyAmount } from '@cowprotocol/currency'

import { render, screen } from '@testing-library/react'
import 'jest-styled-components'
import { ThemeProvider } from 'styled-components/macro'
import { getCowswapTheme } from 'theme'

import { ProtocolFeeRow } from './index'

jest.mock('@cowprotocol/ui', () => {
  const actual = jest.requireActual('@cowprotocol/ui')

  return {
    ...actual,
    InfoTooltip: ({ content }: { content?: ReactNode }) => <span data-testid="info-tooltip">{content}</span>,
  }
})

const FEE = CurrencyAmount.fromRawAmount(USDC_MAINNET, 2_500000n)
const FEE_USD = CurrencyAmount.fromRawAmount(USDC_MAINNET, 1_500000n)

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
  })
})

function renderRow(props: Partial<Parameters<typeof ProtocolFeeRow>[0]> = {}): void {
  render(
    <ProtocolFeeRow
      protocolFeeAmount={FEE}
      protocolFeeUsd={FEE_USD}
      protocolFeeBps={2}
      withTimelineDot={false}
      {...props}
    />,
    {
      wrapper: ({ children }) => (
        <I18nProvider i18n={i18n}>
          <ThemeProvider theme={getCowswapTheme(false)}>{children}</ThemeProvider>
        </I18nProvider>
      ),
    },
  )
}

describe('ProtocolFeeRow', () => {
  it('crosses out the original fee and marks it free when Wait & Save is on', () => {
    renderRow({ waived: true })

    const struck = screen.getByTestId('struck-amount')
    expect(struck).toHaveStyleRule('text-decoration', 'line-through')
    expect(struck).toHaveStyleRule('opacity', '0.5')
    expect(struck.textContent).toContain('USDC')
    expect(struck.textContent).toContain('$')
    expect(struck.textContent).not.toContain('FREE')
    expect(screen.getByText('FREE')).toBeTruthy()
    expect(screen.getByText(/Protocol fee \(0\.02%\)/)).toBeTruthy()
    const tooltip = screen.getByTestId('info-tooltip')
    expect(tooltip.querySelector('br')).toBeNull()
    expect(tooltip.querySelectorAll('p')).toHaveLength(2)
    expect(tooltip.textContent).toContain('incentivizes solvers')
    expect(tooltip.textContent).toContain('waived with Wait & Save')
  })

  it('still crosses out the token amount when there is no USD price', () => {
    renderRow({ waived: true, protocolFeeUsd: null })

    const struck = screen.getByTestId('struck-amount')
    expect(struck).toHaveStyleRule('text-decoration', 'line-through')
    expect(struck.textContent).toContain('USDC')
    expect(struck.textContent).not.toContain('$')
    expect(screen.getByText('FREE')).toBeTruthy()
  })

  it('shows a placeholder beside FREE while the waived fee is still loading', () => {
    renderRow({
      waived: true,
      loading: true,
      protocolFeeAmount: null,
      protocolFeeUsd: null,
      protocolFeeBps: undefined,
    })

    expect(screen.getByTestId('waived-fee-skeleton')).toBeTruthy()
    expect(screen.queryByTestId('struck-amount')).toBeNull()
    expect(screen.getByText('FREE')).toBeTruthy()
    expect(screen.getByText(/Protocol fee/)).toBeTruthy()
    expect(screen.getByTestId('info-tooltip').textContent).toContain('waived with Wait & Save')
  })

  it('keeps FREE without a placeholder when Wait & Save is on and there is no fee to load', () => {
    renderRow({
      waived: true,
      protocolFeeAmount: null,
      protocolFeeUsd: null,
      protocolFeeBps: undefined,
    })

    expect(screen.queryByTestId('waived-fee-skeleton')).toBeNull()
    expect(screen.queryByTestId('struck-amount')).toBeNull()
    expect(screen.getByText('FREE')).toBeTruthy()
    expect(screen.getByText(/Protocol fee/)).toBeTruthy()
  })

  it('shows the fee as charged when Wait & Save is off', () => {
    renderRow()

    expect(screen.queryByTestId('struck-amount')).toBeNull()
    expect(screen.queryByText('FREE')).toBeNull()
    expect(screen.queryByText(/\(0%\)/)).toBeNull()
    expect(screen.getByText(/USDC/)).toBeTruthy()
    expect(screen.getByTestId('info-tooltip').textContent).toContain('incentivizes solvers')
  })
})
