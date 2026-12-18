import { useAtom, useSetAtom } from 'jotai'
import { ReactNode, useEffect, useMemo, type RefObject } from 'react'

import { Badge, HoverTooltip } from '@cowprotocol/ui'
import type { TradeType } from '@cowprotocol/widget-lib'

import { useLingui } from '@lingui/react/macro'
import { useInjectedWidgetParams } from 'entities/injectedWidget'
import SVG from 'react-inlinesvg'

import { IMenuItem, Routes } from 'common/constants/routes'
import { useMenuItems } from 'common/hooks/useMenuItems'
import {
  TradeUrlParams,
  addChainIdToRoute,
  parameterizeTradeRoute,
  useTradeTypeInfoFromUrl,
} from 'common/modules/tradeNavigation'
import { isTwapSupportedChain } from 'common/utils/isTwapSupportedChain'

import { AdvancedOrderSelector } from './AdvancedOrderSelector.container'
import { CompactTradeMenu, type TradeMenuLink } from './CompactTradeMenu.container'
import * as styledEl from './styled'
import { twapVisitedAtom } from './TwapTabMoment/twapTabMoment.atoms'
import { TwapTabMoment } from './TwapTabMoment/TwapTabMoment.container'

import { useGetTradeUrlParams } from '../../hooks/useGetTradeUrlParams'
import { useTradeRouteContext } from '../../hooks/useTradeRouteContext'
import { useGetTradeStateByRoute } from '../../hooks/useTradeState'
import { lastAdvancedOrderVariantAtom } from '../../state/advancedOrderVariant.atoms'
import { getDefaultTradeRawState } from '../../types'

const WIDGET_TRADE_ROUTES: Record<TradeType, IMenuItem['route'][]> = {
  swap: [Routes.SWAP],
  limit: [Routes.LIMIT_ORDERS],
  advanced: [Routes.TWAP, Routes.DCA],
  yield: [Routes.YIELD],
}

interface TradeWidgetLinksProps {
  isDropdown?: boolean
  selectorAnchor: RefObject<HTMLDivElement | null>
}

export function TradeWidgetLinks({ isDropdown = false, selectorAnchor }: TradeWidgetLinksProps): ReactNode {
  const tradeContext = useTradeRouteContext()
  const { enabledTradeTypes } = useInjectedWidgetParams()
  const menuItems = useMenuItems(tradeContext.chainId)
  const getTradeStateByType = useGetTradeStateByRoute()
  const getTradeUrlParams = useGetTradeUrlParams()

  const enabledItems = useMemo(() => filterTradeMenuItems(menuItems, enabledTradeTypes), [menuItems, enabledTradeTypes])
  const activeRoute = useTradeTypeInfoFromUrl()?.route
  const [lastVariant, rememberVariant] = useAtom(lastAdvancedOrderVariantAtom)
  const setTwapVisited = useSetAtom(twapVisitedAtom)
  const canChoose = enabledItems.some(({ route }) => route === Routes.DCA)
  const activeAdvancedRoute = activeRoute === Routes.TWAP || activeRoute === Routes.DCA ? activeRoute : undefined

  useEffect(() => {
    if (activeRoute === Routes.TWAP) setTwapVisited(true)
    if (canChoose && activeAdvancedRoute) {
      rememberVariant(activeAdvancedRoute === Routes.DCA ? 'dca' : 'twap')
    }
  }, [activeRoute, activeAdvancedRoute, canChoose, rememberVariant, setTwapVisited])

  const menuLinks = useMemo(() => {
    return enabledItems.map((item): TradeMenuLink => {
      const isItemYield = item.route === Routes.YIELD
      const chainId = tradeContext.chainId
      const isDisabled = item.route === Routes.TWAP && !isTwapSupportedChain(Number(chainId))
      const isCurrentPathYield = activeRoute === Routes.YIELD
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

      return { item, routePath, isActive: item.route === activeRoute, isDisabled }
    })
  }, [enabledItems, tradeContext.chainId, activeRoute, getTradeStateByType, getTradeUrlParams])

  const stocks = menuItems.find(({ route }) => route === Routes.RWA)

  if (isDropdown) return <CompactTradeMenu links={menuLinks} stocks={stocks} anchor={selectorAnchor} />

  const selectedAdvancedRoute = activeAdvancedRoute ?? (lastVariant === 'dca' ? Routes.DCA : Routes.TWAP)
  const hiddenAdvancedRoute = selectedAdvancedRoute === Routes.DCA ? Routes.TWAP : Routes.DCA
  const showTwapMoment = activeRoute === Routes.SWAP || activeRoute === Routes.LIMIT_ORDERS

  return (
    <styledEl.Wrapper>
      {menuLinks.map((link) => {
        const { route, label } = link.item
        if (canChoose && route === hiddenAdvancedRoute) return null
        if (canChoose && route === activeAdvancedRoute) {
          return (
            <AdvancedOrderSelector
              key="advanced"
              anchor={selectorAnchor}
              isDca={route === Routes.DCA}
              sellAmount={tradeContext.inputCurrencyAmount}
            />
          )
        }

        return <MenuItem key={label} {...link} showTwapMoment={showTwapMoment && route === Routes.TWAP} />
      })}
      <RwaMenuItem item={stocks} />
    </styledEl.Wrapper>
  )
}

function filterTradeMenuItems(items: IMenuItem[], enabledTradeTypes?: readonly TradeType[]): IMenuItem[] {
  return items.filter(
    ({ route }) =>
      route !== Routes.RWA &&
      (!enabledTradeTypes?.length || enabledTradeTypes.some((type) => WIDGET_TRADE_ROUTES[type]?.includes(route))),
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
