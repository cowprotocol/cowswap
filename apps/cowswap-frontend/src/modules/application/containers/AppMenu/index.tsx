import { useAtom } from 'jotai'
import { PropsWithChildren, ReactNode, useMemo } from 'react'

import { SUPPORTED_LOCALES } from '@cowprotocol/common-const'
import { useFeatureFlags, useMediaQuery } from '@cowprotocol/common-hooks'
import { isInjectedWidget } from '@cowprotocol/common-utils'
import { Command } from '@cowprotocol/types'
import { Color, MenuBar, type CowSwapTheme } from '@cowprotocol/ui'
import { useWalletInfo } from '@cowprotocol/wallet'

import { useLingui } from '@lingui/react/macro'
import { alphaNetworksEnabledAtom, ARE_ALPHA_NETWORKS_OFFERED } from 'entities/alphaNetworks'
import SVG from 'react-inlinesvg'
import { NavLink, useSearchParams } from 'react-router'

import { useDarkModeManager, useUserLocaleManager } from 'legacy/state/user/hooks'

import {
  GRAFFITI_MENU_BLUR,
  graffitiThemeEnabledAtom,
  isGraffitiTheme,
  useIsGraffitiThemeOffered,
  useIsGraffitiWallEnabled,
} from 'modules/graffitiWall'
import { addTwapVariantToRoute, getTwapVariant, useGetTradeUrlParams, useTradeRouteContext } from 'modules/trade'

import { APP_HEADER_ELEMENT_ID } from 'common/constants/common'
import { Routes } from 'common/constants/routes'
import { useIsInternationalizationEnabled } from 'common/hooks/featureFlags/useIsInternationalizationEnabled'
import { useMenuItems } from 'common/hooks/useMenuItems'
import { addChainIdToRoute, parameterizeTradeRoute } from 'common/modules/tradeNavigation'
import { isTwapSupportedChain } from 'common/utils/isTwapSupportedChain'

import { HideMobile, isMobileQuery } from './styled'

import { useAppTheme } from '../../hooks/useAppTheme'
import { NAV_ITEMS, PRODUCT_VARIANT } from '../App/menuConsts'

const LinkComponent = ({ href, children }: PropsWithChildren<{ href: string }>): ReactNode => {
  const [search] = useSearchParams()
  const variant = getTwapVariant(new URLSearchParams(href.split('?')[1]))
  const matchesVariant = !variant || variant === (getTwapVariant(search) ?? 'twap')
  const external = href.startsWith('http')

  // The RWA app is served by a separate deployment, so it needs a full page load instead of a hash route
  if (href === Routes.RWA) {
    return <a href={href}>{children}</a>
  }

  return (
    <NavLink
      to={href}
      className={({ isActive }) => (isActive && matchesVariant ? 'active' : '')}
      aria-current={matchesVariant ? 'page' : false}
      target={external ? '_blank' : '_self'}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      {children}
    </NavLink>
  )
}

interface AppMenuProps {
  children: ReactNode
  customTheme?: CowSwapTheme
}

interface SettingsNavItem {
  label: string
  onClick: Command
}

export function AppMenu({ children, customTheme: overriddenCustomTheme }: AppMenuProps): ReactNode {
  const { chainId } = useWalletInfo()
  const isInjectedWidgetMode = isInjectedWidget()
  const menuItems = useMenuItems()
  const { isDcaEnabled, isSolversEnabled, isRwaEnabled } = useFeatureFlags()
  const [darkMode, toggleDarkMode] = useDarkModeManager()
  const { setLocale } = useUserLocaleManager()
  const isMobile = useMediaQuery(isMobileQuery(false))
  const resolvedCustomTheme = useAppTheme()
  const customTheme = overriddenCustomTheme ?? resolvedCustomTheme ?? (darkMode ? 'dark' : 'light')
  const getTradeUrlParams = useGetTradeUrlParams()
  const { t } = useLingui()
  const isInternationalizationEnabled = useIsInternationalizationEnabled()
  const isGraffitiWallEnabled = useIsGraffitiWallEnabled()

  const settingsNavItems = useSettingsNavItems(darkMode, toggleDarkMode, isGraffitiTheme(customTheme))

  const languageNavItems = {
    label: t`Languages`,
    children: SUPPORTED_LOCALES.map((item) => ({
      label: item,
      onClick: () => setLocale(item),
    })),
  }

  const { chainId: tradeChainId } = useTradeRouteContext()
  const tradeMenuItems = useMemo(
    () =>
      menuItems.filter((item) => item.route !== Routes.ADVANCED_ORDERS || isTwapSupportedChain(Number(tradeChainId))),
    [menuItems, tradeChainId],
  )
  const logoHref = useMemo(() => addChainIdToRoute(Routes.SWAP, tradeChainId), [tradeChainId])

  const navItems = useMemo(() => {
    return [
      {
        label: t`Trade`,
        children: tradeMenuItems.flatMap((item) => {
          const href =
            item.route === Routes.RWA ? item.route : parameterizeTradeRoute(getTradeUrlParams(item), item.route, true)

          const link = {
            href,
            label: item.label,
            description: item.description,
            badge: item.badgeImage ? (
              <SVG src={item.badgeImage} width={10} height={10} />
            ) : item.badge ? (
              item.badge
            ) : undefined,
            badgeType: item.badgeType,
          }

          if (!isDcaEnabled || item.route !== Routes.ADVANCED_ORDERS) return [link]

          return [
            { ...link, href: addTwapVariantToRoute(href, 'twap') },
            {
              label: 'DCA',
              description: t`Buy or sell on a recurring schedule`,
              href: addTwapVariantToRoute(href, 'dca'),
            },
          ]
        }),
      },
      ...NAV_ITEMS(chainId, { isSolversEnabled: !!isSolversEnabled, isGraffitiWallEnabled }),
    ]
  }, [t, tradeMenuItems, chainId, getTradeUrlParams, isDcaEnabled, isSolversEnabled, isGraffitiWallEnabled])

  if (isInjectedWidgetMode) return null

  // TODO: Move hard-coded colors to theme
  return (
    <MenuBar
      LinkComponent={LinkComponent}
      activeBackgroundDark="#282854"
      activeFillDark="#DEE3E6"
      additionalContent={null} // On desktop renders inside the menu bar, on mobile renders inside the mobile menu
      bgColorDark={'rgb(222 227 230 / 7%)'}
      bgDropdownColorDark={Color.neutral0}
      bgDropdownColorLight={Color.neutral100}
      blur={isGraffitiTheme(customTheme) ? GRAFFITI_MENU_BLUR : undefined}
      colorDark={'#DEE3E6'}
      customTheme={customTheme}
      defaultFillDark="rgba(222, 227, 230, 0.4)"
      hoverBackgroundDark={'#18193B'}
      id={APP_HEADER_ELEMENT_ID}
      languageNavItems={languageNavItems}
      logoHref={logoHref}
      navItems={navItems}
      persistentAdditionalContent={isMobile ? null : <HideMobile>{children}</HideMobile>} // This will stay at its original location
      productVariant={PRODUCT_VARIANT}
      settingsNavItems={settingsNavItems}
      showGlobalSettings
      isInternationalizationEnabled={isInternationalizationEnabled}
      isRwaEnabled={!!isRwaEnabled}
    />
  )
}

function useSettingsNavItems(
  darkMode: boolean,
  toggleDarkMode: Command,
  isColorSchemeLocked: boolean,
): SettingsNavItem[] {
  const [areAlphaNetworksEnabled, setAlphaNetworksEnabled] = useAtom(alphaNetworksEnabledAtom)
  const [graffitiThemeEnabled, setGraffitiThemeEnabled] = useAtom(graffitiThemeEnabledAtom)
  const graffitiThemeOffered = useIsGraffitiThemeOffered()
  const { t } = useLingui()

  return useMemo(
    () => [
      ...(isColorSchemeLocked
        ? []
        : [
            {
              label: darkMode ? t`Light Mode` : t`Dark Mode`,
              onClick: toggleDarkMode,
            },
          ]),
      ...(graffitiThemeOffered
        ? [
            {
              label: graffitiThemeEnabled ? t`Disable Graffiti Theme` : t`Enable Graffiti Theme`,
              onClick: () => setGraffitiThemeEnabled(!graffitiThemeEnabled),
            },
          ]
        : []),
      ...(ARE_ALPHA_NETWORKS_OFFERED
        ? [
            {
              label: areAlphaNetworksEnabled ? t`Disable Alpha Networks` : t`Enable Alpha Networks`,
              onClick: () => setAlphaNetworksEnabled(!areAlphaNetworksEnabled),
            },
          ]
        : []),
    ],
    [
      darkMode,
      toggleDarkMode,
      isColorSchemeLocked,
      graffitiThemeOffered,
      graffitiThemeEnabled,
      setGraffitiThemeEnabled,
      areAlphaNetworksEnabled,
      setAlphaNetworksEnabled,
      t,
    ],
  )
}
