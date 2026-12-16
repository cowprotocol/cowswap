import { useAtomValue, useSetAtom } from 'jotai'
import { ReactNode, useEffect, useMemo, type RefObject } from 'react'

import { Badge, HoverTooltip } from '@cowprotocol/ui'
import type { TradeType } from '@cowprotocol/widget-lib'

import { useLingui } from '@lingui/react/macro'
import { useInjectedWidgetParams } from 'entities/injectedWidget'
import SVG from 'react-inlinesvg'
import { useLocation } from 'react-router'

import { IMenuItem, Routes } from 'common/constants/routes'
import { useMenuItems } from 'common/hooks/useMenuItems'
import {
  TradeUrlParams,
  addChainIdToRoute,
  parameterizeTradeRoute,
  useTradeTypeInfoFromUrl,
} from 'common/modules/tradeNavigation'
import { featureFlagsAtom } from 'common/state/featureFlagsState'
import { isTwapSupportedChain } from 'common/utils/isTwapSupportedChain'

import { AdvancedOrderSelector } from './AdvancedOrderSelector.container'
import { CompactTradeMenu, type TradeMenuLink } from './CompactTradeMenu.container'
import * as styledEl from './styled'
import { twapVisitedAtom } from './TwapTabMoment/twapTabMoment.atoms'
import { TwapTabMoment } from './TwapTabMoment/TwapTabMoment.container'

import { useGetTradeUrlParams } from '../../hooks/useGetTradeUrlParams'
import { useTradeRouteContext } from '../../hooks/useTradeRouteContext'
import { useGetTradeStateByRoute } from '../../hooks/useTradeState'
import { lastTwapVariantAtom } from '../../state/twapVariant.atoms'
import { getDefaultTradeRawState } from '../../types'
import { addTwapVariantToRoute, getTwapVariant, type TwapVariant } from '../../utils/twapVariant.utils'

const TRADE_TYPE_TO_ROUTE: Record<TradeType, string> = {
  swap: Routes.SWAP,
  limit: Routes.LIMIT_ORDERS,
  advanced: Routes.ADVANCED_ORDERS,
  yield: Routes.YIELD,
}

interface TradeWidgetLinksProps {
  isDropdown?: boolean
  selectorAnchor: RefObject<HTMLDivElement | null>
}

export function TradeWidgetLinks({ isDropdown = false, selectorAnchor }: TradeWidgetLinksProps): ReactNode {
  const tradeContext = useTradeRouteContext()
  const location = useLocation()
  const { enabledTradeTypes } = useInjectedWidgetParams()
  const menuItems = useMenuItems()
  const getTradeStateByType = useGetTradeStateByRoute()
  const getTradeUrlParams = useGetTradeUrlParams()

  const enabledItems = useMemo(() => filterTradeMenuItems(menuItems, enabledTradeTypes), [menuItems, enabledTradeTypes])
  const urlVariant = getTwapVariant(new URLSearchParams(location.search))
  const { showAdvancedSelector, rememberDca, canPromote, canSelect } = useAdvancedOrderLinks(
    tradeContext.chainId,
    enabledItems,
    urlVariant,
  )

  const rememberVariant = useSetAtom(lastTwapVariantAtom)

  useEffect(() => {
    if (!showAdvancedSelector) return
    if (urlVariant) rememberVariant(urlVariant)
  }, [urlVariant, rememberVariant, showAdvancedSelector])

  const menuLinks = useMemo(() => {
    return enabledItems.map((item): TradeMenuLink => {
      const isItemYield = item.route === Routes.YIELD
      const chainId = tradeContext.chainId
      const isAdvanced = item.route === Routes.ADVANCED_ORDERS
      const isDisabled = isAdvanced && !isTwapSupportedChain(Number(chainId))
      const isCurrentPathYield = location.pathname.startsWith(addChainIdToRoute(Routes.YIELD, chainId))
      const itemTradeState = getTradeStateByType(item.route)
      const defaultState = chainId ? getDefaultTradeRawState(+chainId) : null

      const tradeUrlParams = isCurrentPathYield
        ? ({
            chainId,
            inputCurrencyId: itemTradeState.inputCurrencyId || defaultState?.inputCurrencyId || null,
            outputCurrencyId: itemTradeState.outputCurrencyId,
          } as TradeUrlParams)
        : getTradeUrlParams(item)

      const routePath =
        isItemYield && !isCurrentPathYield
          ? addChainIdToRoute(item.route, chainId)
          : parameterizeTradeRoute(tradeUrlParams, item.route, !isCurrentPathYield)

      const routeBasePath = addChainIdToRoute(item.route, chainId)
      const hooksBasePath = addChainIdToRoute(Routes.HOOKS, chainId)
      const isActive =
        location.pathname.startsWith(routeBasePath) &&
        (item.route === Routes.HOOKS || !location.pathname.startsWith(hooksBasePath))

      return { item, routePath, isActive, isDisabled }
    })
  }, [enabledItems, tradeContext.chainId, location.pathname, getTradeStateByType, getTradeUrlParams])

  const stocks = menuItems.find(({ route }) => route === Routes.RWA)

  if (isDropdown)
    return <CompactTradeMenu links={menuLinks} stocks={stocks} canSelectDca={canSelect} anchor={selectorAnchor} />

  return (
    <styledEl.Wrapper>
      {menuLinks.map((link) => {
        const { item } = link
        const isAdvanced = item.route === Routes.ADVANCED_ORDERS
        if (isAdvanced && showAdvancedSelector) {
          return <AdvancedOrderSelector key={item.label} anchor={selectorAnchor} />
        }

        return (
          <MenuItem
            key={item.label}
            {...link}
            item={isAdvanced && rememberDca ? { ...item, label: 'DCA' } : item}
            routePath={isAdvanced && rememberDca ? addTwapVariantToRoute(link.routePath, 'dca') : link.routePath}
            showTwapMoment={canPromote && isAdvanced}
          />
        )
      })}
      <RwaMenuItem item={stocks} />
    </styledEl.Wrapper>
  )
}

function filterTradeMenuItems(items: IMenuItem[], enabledTradeTypes?: readonly TradeType[]): IMenuItem[] {
  return items.filter(
    ({ route }) =>
      route !== Routes.RWA &&
      (!enabledTradeTypes?.length || enabledTradeTypes.some((type) => TRADE_TYPE_TO_ROUTE[type] === route)),
  )
}

function MenuItem({
  routePath,
  showTwapMoment,
  item,
  isActive,
  isDisabled,
}: TradeMenuLink & { showTwapMoment: boolean }): ReactNode {
  const { t } = useLingui()

  const content = (
    <>
      {showTwapMoment && !isDisabled ? <TwapTabMoment label={item.label} isDropdownVisible={false} /> : item.label}
      {(!isActive && item.badgeImage) || item.badge ? (
        <Badge {...(item.badgeType && { type: item.badgeType })}>
          {item.badgeImage ? <SVG src={item.badgeImage} /> : item.badge}
        </Badge>
      ) : null}
    </>
  )

  if (isDisabled) {
    const reason = t`TWAP is not available on Solana yet`

    return (
      <styledEl.MenuItem isDisabled>
        <styledEl.DisabledLink aria-disabled="true" aria-label={`${item.label}. ${reason}`}>
          <HoverTooltip wrapInContainer placement="top" content={reason}>
            <styledEl.DisabledLabel>{content}</styledEl.DisabledLabel>
          </HoverTooltip>
        </styledEl.DisabledLink>
      </styledEl.MenuItem>
    )
  }

  return (
    <styledEl.MenuItem isActive={isActive}>
      <styledEl.Link to={routePath}>{content}</styledEl.Link>
    </styledEl.MenuItem>
  )
}

function RwaMenuItem({ item }: { item?: IMenuItem }): ReactNode {
  if (!item) return null

  return (
    <styledEl.MenuItem>
      <styledEl.PageLink href={item.route}>
        {item.label}
        {item.badge && <Badge {...(item.badgeType && { type: item.badgeType })}>{item.badge}</Badge>}
      </styledEl.PageLink>
    </styledEl.MenuItem>
  )
}

function useAdvancedOrderLinks(
  chainId: string | undefined,
  items: IMenuItem[],
  urlVariant: TwapVariant | undefined,
): {
  showAdvancedSelector: boolean
  rememberDca: boolean
  canPromote: boolean
  canSelect: boolean
} {
  const activeRoute = useTradeTypeInfoFromUrl()?.route
  const { isDcaEnabled } = useAtomValue(featureFlagsAtom)
  const canSelect = !!isDcaEnabled && isTwapSupportedChain(Number(chainId))
  const rememberDca = useAtomValue(lastTwapVariantAtom) === 'dca' && canSelect
  const setTwapVisited = useSetAtom(twapVisitedAtom)

  const visitingTwap = activeRoute === Routes.ADVANCED_ORDERS && (urlVariant !== 'dca' || isDcaEnabled === false)
  useEffect(() => {
    if (visitingTwap) setTwapVisited(true)
  }, [setTwapVisited, visitingTwap])

  return {
    canSelect,
    showAdvancedSelector:
      canSelect &&
      activeRoute === Routes.ADVANCED_ORDERS &&
      items.some(({ route }) => route === Routes.ADVANCED_ORDERS),
    rememberDca,
    canPromote: !rememberDca && (activeRoute === Routes.SWAP || activeRoute === Routes.LIMIT_ORDERS),
  }
}
