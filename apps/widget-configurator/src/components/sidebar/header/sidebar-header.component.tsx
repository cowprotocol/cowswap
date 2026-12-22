import { ReactNode } from 'react'

import { ProductLogo, ProductVariant } from '@cowprotocol/ui'

import { PaletteMode } from '@mui/material'
import Box from '@mui/material/Box'

import { WidgetMode } from '../../../configurator.types'
import { BRAND_COLOR } from '../../../theme/palettes.constants'
import { SidebarEnvBadge } from '../env-badge/SidebarEnvBadge.component'

import type { WidgetSdkVersion } from '../../../utils/widget-sdk-versions/widget-sdk-versions.constants'

export interface SidebarHeaderProps {
  themeMode: PaletteMode
  widgetMode: WidgetMode
  baseUrl: string
  sdkVersion: WidgetSdkVersion
  isSolanaSelectable: boolean
}

export function SidebarHeader({
  themeMode,
  widgetMode,
  baseUrl,
  sdkVersion,
  isSolanaSelectable,
}: SidebarHeaderProps): ReactNode {
  const brandColor = BRAND_COLOR[themeMode]

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        width: '100%',
        minHeight: '64px',
        p: '16px',
        flex: '0 0 auto',
        background: (theme) => theme.palette.background.paper,
        borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: '8px',
          width: '100%',
        }}
      >
        <Box
          component="h1"
          sx={{
            m: 0,
            display: 'flex',
            alignItems: 'center',
            flex: '0 0 auto',
          }}
        >
          <ProductLogo
            variant={ProductVariant.CowWidget}
            theme={themeMode}
            logoIconOnly={false}
            height={30}
            overrideColor={brandColor}
            overrideHoverColor={brandColor}
          />
        </Box>
        <SidebarEnvBadge baseUrl={baseUrl} configuratorOrigin={location.origin} sdkVersion={sdkVersion} />
      </Box>

      {widgetMode !== 'standalone' && (
        // Keyed by the namespace: AppKit subscribes to the account state in `firstUpdated` for
        // whichever one the element had then, and never re-subscribes, so toggling Solana on a
        // mounted header would leave the button watching the family it no longer connects.
        <Box key={isSolanaSelectable ? 'any-namespace' : 'eip155'} sx={{ mt: '16px' }}>
          {/* AppKit filters its wallet list by this and skips the "Select Chain" step. Without it a
              widget that does not offer Solana still lets the user connect a Solana wallet here, and
              the host then carries that wallet into the EVM namespace to lend it to the widget — so
              the choice is taken back a moment after it is made. */}
          {/* @ts-ignore */}
          <appkit-button namespace={isSolanaSelectable ? undefined : 'eip155'} />
        </Box>
      )}
    </Box>
  )
}
