import React from 'react'

import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { CurrencyAmount, Token } from '@cowprotocol/currency'

import { render, screen } from '@testing-library/react'
import { ThemeProvider as StyledComponentsThemeProvider } from 'styled-components/macro'
import { getCowswapTheme } from 'theme'

import { VolumeFeeTooltip } from 'modules/volumeFee'

import { TradeFees } from './index'

i18n.load('en-US', {})
i18n.activate('en-US')

beforeAll(() => {
  window.matchMedia =
    window.matchMedia ||
    (() =>
      ({
        matches: false,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
      }) as unknown as MediaQueryList)
})

const usdc = new Token(SupportedChainId.SOLANA, 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 6, 'USDC')

const volumeFeeTooltip: VolumeFeeTooltip = { content: undefined, label: 'Total fee' }

function renderFees(): void {
  render(
    <StyledComponentsThemeProvider theme={getCowswapTheme(false)}>
      <I18nProvider i18n={i18n}>
        <TradeFees
          partnerFeeAmount={CurrencyAmount.fromRawAmount(usdc, '0')}
          partnerFeeUsd={null}
          partnerFeeBps={0}
          protocolFeeAmount={CurrencyAmount.fromRawAmount(usdc, '0')}
          protocolFeeUsd={null}
          protocolFeeBps={0}
          volumeFeeTooltip={volumeFeeTooltip}
        />
      </I18nProvider>
    </StyledComponentsThemeProvider>,
  )
}

describe('TradeFees', () => {
  // The protocol charges nothing for placement on any chain, Solana included.
  it('labels a feeless placement as FREE', () => {
    renderFees()

    expect(screen.getByText('FREE')).toBeTruthy()
  })

  it('strikes only the protocol fee when Wait & Save waives it', () => {
    render(
      <StyledComponentsThemeProvider theme={getCowswapTheme(false)}>
        <I18nProvider i18n={i18n}>
          <TradeFees
            partnerFeeAmount={CurrencyAmount.fromRawAmount(usdc, '1000000')}
            partnerFeeUsd={null}
            partnerFeeBps={10}
            protocolFeeAmount={CurrencyAmount.fromRawAmount(usdc, '2500000')}
            protocolFeeUsd={null}
            protocolFeeBps={2}
            protocolFeeWaived
            volumeFeeTooltip={volumeFeeTooltip}
          />
        </I18nProvider>
      </StyledComponentsThemeProvider>,
    )

    expect(screen.getAllByTestId('struck-amount')).toHaveLength(1)
    expect(screen.getAllByText('FREE')).toHaveLength(1)
    expect(screen.getByText(/Protocol fee \(0\.02%\)/)).toBeTruthy()
  })

  it('strikes a protocol-only fee when Wait & Save waives it', () => {
    render(
      <StyledComponentsThemeProvider theme={getCowswapTheme(false)}>
        <I18nProvider i18n={i18n}>
          <TradeFees
            partnerFeeAmount={CurrencyAmount.fromRawAmount(usdc, '0')}
            partnerFeeUsd={null}
            partnerFeeBps={0}
            protocolFeeAmount={CurrencyAmount.fromRawAmount(usdc, '2500000')}
            protocolFeeUsd={null}
            protocolFeeBps={2}
            protocolFeeWaived
            volumeFeeTooltip={volumeFeeTooltip}
          />
        </I18nProvider>
      </StyledComponentsThemeProvider>,
    )

    expect(screen.getByTestId('struck-amount')).toBeTruthy()
    expect(screen.getByText('FREE')).toBeTruthy()
    expect(screen.getByText(/Protocol fee \(0\.02%\)/)).toBeTruthy()
  })

  it('keeps the Protocol fee row when Wait & Save is on and the waived fee is still loading', () => {
    render(
      <StyledComponentsThemeProvider theme={getCowswapTheme(false)}>
        <I18nProvider i18n={i18n}>
          <TradeFees
            partnerFeeAmount={CurrencyAmount.fromRawAmount(usdc, '0')}
            partnerFeeUsd={null}
            partnerFeeBps={0}
            protocolFeeAmount={CurrencyAmount.fromRawAmount(usdc, '0')}
            protocolFeeUsd={null}
            protocolFeeBps={0}
            protocolFeeWaived
            loading
            volumeFeeTooltip={volumeFeeTooltip}
          />
        </I18nProvider>
      </StyledComponentsThemeProvider>,
    )

    expect(screen.getByText(/Protocol fee/)).toBeTruthy()
    expect(screen.queryByText(/^Fee$/)).toBeNull()
    expect(screen.getByTestId('waived-fee-skeleton')).toBeTruthy()
    expect(screen.getByText('FREE')).toBeTruthy()
    expect(screen.queryByTestId('struck-amount')).toBeNull()
  })

  it('keeps the charged protocol fee label when Wait & Save is off', () => {
    render(
      <StyledComponentsThemeProvider theme={getCowswapTheme(false)}>
        <I18nProvider i18n={i18n}>
          <TradeFees
            partnerFeeAmount={CurrencyAmount.fromRawAmount(usdc, '0')}
            partnerFeeUsd={null}
            partnerFeeBps={0}
            protocolFeeAmount={CurrencyAmount.fromRawAmount(usdc, '2500000')}
            protocolFeeUsd={null}
            protocolFeeBps={2}
            volumeFeeTooltip={volumeFeeTooltip}
          />
        </I18nProvider>
      </StyledComponentsThemeProvider>,
    )

    expect(screen.queryByTestId('struck-amount')).toBeNull()
    expect(screen.queryByText('FREE')).toBeNull()
    expect(screen.getByText(/Protocol fee/)).toBeTruthy()
  })
})
