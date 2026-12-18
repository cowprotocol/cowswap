import { ReactNode } from 'react'

import { render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerStyleSheet, ThemeProvider as StyledComponentsThemeProvider, useTheme } from 'styled-components/macro'
import { getCowswapTheme } from 'theme'

import { GRAFFITI_THEME } from 'modules/graffitiWall'

import { CustomThemeProvider } from './CustomThemeProvider.container'

import { useAppTheme } from '../../hooks/useAppTheme'

jest.mock('../../hooks/useAppTheme', () => ({
  useAppTheme: jest.fn(),
}))

const mockedUseAppTheme = useAppTheme as jest.MockedFunction<typeof useAppTheme>
const baseTheme = getCowswapTheme(true)
const lightTheme = getCowswapTheme(false)

function CurrentPrimary(): ReactNode {
  return <span data-testid="primary">{useTheme().primary}</span>
}

function overridingPrimaryVariables(theme = baseTheme): string[] {
  const sheet = new ServerStyleSheet()

  try {
    renderToStaticMarkup(
      sheet.collectStyles(
        <StyledComponentsThemeProvider theme={theme}>
          <CustomThemeProvider>
            <CurrentPrimary />
          </CustomThemeProvider>
        </StyledComponentsThemeProvider>,
      ),
    )

    const overrides = sheet.getStyleTags().matchAll(/:root:root\s*\{[^}]*--cow-color-primary:\s*([^;]+);/g)

    return Array.from(overrides).map(([, value]) => value)
  } finally {
    sheet.seal()
  }
}

function renderProvider(theme = baseTheme): void {
  render(
    <StyledComponentsThemeProvider theme={theme}>
      <CustomThemeProvider>
        <CurrentPrimary />
      </CustomThemeProvider>
    </StyledComponentsThemeProvider>,
  )
}

describe('CustomThemeProvider', () => {
  it('passes the app theme through when no custom theme is active', () => {
    mockedUseAppTheme.mockReturnValue(undefined)

    renderProvider()

    expect(screen.getByTestId('primary').textContent).toBe(baseTheme.primary)
    expect(overridingPrimaryVariables()).toEqual([])
  })

  it('names the custom theme on the theme it provides', () => {
    mockedUseAppTheme.mockReturnValue(GRAFFITI_THEME)

    function CurrentCustomTheme(): ReactNode {
      return <span data-testid="custom-theme">{useTheme().customTheme}</span>
    }

    render(
      <StyledComponentsThemeProvider theme={lightTheme}>
        <CustomThemeProvider>
          <CurrentCustomTheme />
        </CustomThemeProvider>
      </StyledComponentsThemeProvider>,
    )

    expect(screen.getByTestId('custom-theme').textContent).toBe(GRAFFITI_THEME)
  })

  it('leaves the palette to themes that have one', () => {
    mockedUseAppTheme.mockReturnValue('darkHalloween')

    renderProvider()

    expect(screen.getByTestId('primary').textContent).toBe(baseTheme.primary)
    expect(overridingPrimaryVariables()).toEqual([])
  })

  it('lays the dark theme over a light scheme under the graffiti theme', () => {
    mockedUseAppTheme.mockReturnValue(GRAFFITI_THEME)

    renderProvider(lightTheme)

    expect(screen.getByTestId('primary').textContent).toBe(baseTheme.primary)
    expect(overridingPrimaryVariables(lightTheme)).toEqual([baseTheme.primary])
  })

  it('leaves a dark scheme as it is under the graffiti theme', () => {
    mockedUseAppTheme.mockReturnValue(GRAFFITI_THEME)

    renderProvider()

    expect(screen.getByTestId('primary').textContent).toBe(baseTheme.primary)
    expect(overridingPrimaryVariables()).toEqual([])
  })
})
