import { ReactNode, useMemo } from 'react'

import { DefaultTheme, ThemeProvider as StyledComponentsThemeProvider, useTheme } from 'styled-components/macro'
import { CustomThemeColorVars, getCowswapTheme } from 'theme'
import { VICE_THEME, VICE_THEME_PALETTE } from 'theme/viceTheme.constants'

import { isGraffitiTheme } from 'modules/graffitiWall'

import { useAppTheme } from '../../hooks/useAppTheme'

interface CustomThemeProviderProps {
  children: ReactNode
}

/**
 * Lays a custom theme's palette over the app theme in the render that resolves the custom theme.
 * Its page scene is drawn from that same render, so colours and scene reach the screen in one
 * frame. Applied through the theme atom instead, the colours follow a render later and the frame
 * in between shows the scene in the wrong colours.
 */
export function CustomThemeProvider({ children }: CustomThemeProviderProps): ReactNode {
  const appTheme = useAppTheme()
  const baseTheme = useTheme()

  const theme = useMemo(() => resolveTheme(baseTheme, appTheme), [baseTheme, appTheme])
  const hasOverride = theme !== baseTheme

  return (
    <StyledComponentsThemeProvider theme={theme}>
      {hasOverride && <CustomThemeColorVars />}
      {children}
    </StyledComponentsThemeProvider>
  )
}

/**
 * The graffiti wall is dark in both colour schemes (see `WALL_BASE_COLOR` in graffitiWallTheme.styled),
 * so a light scheme takes the dark theme while it is on: light surfaces and text would sit on the
 * dark wall otherwise.
 */
function resolveTheme(baseTheme: DefaultTheme, appTheme: ReturnType<typeof useAppTheme>): DefaultTheme {
  if (appTheme === VICE_THEME) {
    return { ...baseTheme, ...VICE_THEME_PALETTE, customTheme: VICE_THEME }
  }

  if (isGraffitiTheme(appTheme) && !baseTheme.darkMode) {
    return { ...baseTheme, ...getCowswapTheme(true), customTheme: appTheme }
  }

  return baseTheme
}
