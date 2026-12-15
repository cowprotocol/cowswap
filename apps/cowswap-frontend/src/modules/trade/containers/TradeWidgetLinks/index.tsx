import { useAtomValue, useSetAtom } from 'jotai'
import { ReactNode, useCallback, useEffect, useMemo, useState, type RefObject } from 'react'

import { Command } from '@cowprotocol/types'
import { Badge, BadgeTypes, HoverTooltip, Modal } from '@cowprotocol/ui'
import type { TradeType } from '@cowprotocol/widget-lib'

import { Trans, useLingui } from '@lingui/react/macro'
import iconCaretSrc from 'assets/icon/caret.svg'
import { useInjectedWidgetParams } from 'entities/injectedWidget'
import SVG from 'react-inlinesvg'
import { useLocation } from 'react-router'

import { IMenuItem, Routes, RoutesValues } from 'common/constants/routes'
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
import * as styledEl from './styled'
import { twapVisitedAtom } from './TwapTabMoment/twapTabMoment.atoms'
import { TwapTabMoment } from './TwapTabMoment/TwapTabMoment.container'

import { useGetTradeUrlParams } from '../../hooks/useGetTradeUrlParams'
import { useTradeRouteContext } from '../../hooks/useTradeRouteContext'
import { useGetTradeStateByRoute } from '../../hooks/useTradeState'
import { lastTwapVariantAtom } from '../../state/twapVariant.atoms'
import { getDefaultTradeRawState } from '../../types'
import { setTwapVariant } from '../../utils/twapVariant.utils'

interface MenuItemConfig {
  route: RoutesValues
  label: string
  badge?: string
  badgeImage?: string
  badgeType?: (typeof BadgeTypes)[keyof typeof BadgeTypes]
}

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
  const [isDropdownVisible, setDropdownVisible] = useState(false)
  const { enabledTradeTypes } = useInjectedWidgetParams()
  const menuItems = useMenuItems()
  const getTradeStateByType = useGetTradeStateByRoute()
  const getTradeUrlParams = useGetTradeUrlParams()

  const handleMenuItemClick = useCallback((): void => setDropdownVisible(false), [])
  const enabledItems = useMemo(() => filterTradeMenuItems(menuItems, enabledTradeTypes), [menuItems, enabledTradeTypes])
  const { showAdvancedSelector, rememberDca, canPromote } = useAdvancedOrderLinks(tradeContext.chainId, enabledItems)

  const menuItemsElements = useMemo(() => {
    return enabledItems.flatMap((item) => {
      const isItemYield = item.route === Routes.YIELD
      const chainId = tradeContext.chainId
      const isAdvanced = item.route === Routes.ADVANCED_ORDERS
      const isDisabled = isAdvanced && !isTwapSupportedChain(Number(chainId))
      if (isAdvanced && showAdvancedSelector)
        return isDropdown ? [] : <AdvancedOrderSelector key={item.label} anchor={selectorAnchor} />
      const linkToDca = isAdvanced && rememberDca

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

      return (
        <MenuItem
          key={item.label}
          routePath={linkToDca ? addDcaVariant(routePath) : routePath}
          showTwapMoment={canPromote && isAdvanced}
          item={linkToDca ? { ...item, label: 'DCA' } : item}
          isActive={isActive}
          isDisabled={isDisabled}
          onClick={handleMenuItemClick}
          isDropdownVisible={isDropdown && isDropdownVisible}
        />
      )
    })
  }, [
    canPromote,
    showAdvancedSelector,
    selectorAnchor,
    rememberDca,
    isDropdown,
    isDropdownVisible,
    enabledItems,
    tradeContext,
    location.pathname,
    handleMenuItemClick,
    getTradeStateByType,
    getTradeUrlParams,
  ])

  const { t } = useLingui()
  const links = (
    <>
      {menuItemsElements}
      <RwaMenuItem menuItems={menuItems} isDropdownVisible={isDropdown && isDropdownVisible} />
    </>
  )
  const tabs = <styledEl.Wrapper>{links}</styledEl.Wrapper>
  if (!isDropdown) return tabs
  if (showAdvancedSelector) return <AdvancedOrderSelector anchor={selectorAnchor}>{tabs}</AdvancedOrderSelector>

  const selectedMenuItem = menuItemsElements.find((item) => item.props.isActive) || menuItemsElements[0]
  return (
    <>
      <styledEl.MenuItem
        id="trading-mode-dropdown-button"
        onClick={() => menuItemsElements.length > 1 && setDropdownVisible(!isDropdownVisible)}
        isDropdownVisible={isDropdownVisible}
      >
        <styledEl.DropdownButton>
          {selectedMenuItem.props.item.label}
          {menuItemsElements.length > 1 ? <SVG src={iconCaretSrc} title={t`select`} /> : null}
        </styledEl.DropdownButton>
      </styledEl.MenuItem>

      {isDropdownVisible && (
        <styledEl.SelectMenu id="trading-mode-select-menu">
          <Modal.Header onBack={handleMenuItemClick}>
            <Trans>Trading mode</Trans>
          </Modal.Header>
          <styledEl.TradeWidgetContent>{links}</styledEl.TradeWidgetContent>
        </styledEl.SelectMenu>
      )}
    </>
  )
}

function addDcaVariant(routePath: string): string {
  const [path, search] = routePath.split('?')
  const params = new URLSearchParams(search)
  setTwapVariant(params, 'dca')
  return `${path}?${params}`
}

function filterTradeMenuItems(items: IMenuItem[], enabledTradeTypes?: readonly TradeType[]): IMenuItem[] {
  return items.filter(
    ({ route }) =>
      route !== Routes.RWA &&
      (!enabledTradeTypes?.length || enabledTradeTypes.some((type) => TRADE_TYPE_TO_ROUTE[type] === route)),
  )
}

function useAdvancedOrderLinks(
  chainId: string | undefined,
  items: IMenuItem[],
): {
  showAdvancedSelector: boolean
  rememberDca: boolean
  canPromote: boolean
} {
  const activeRoute = useTradeTypeInfoFromUrl()?.route
  const { isDcaEnabled } = useAtomValue(featureFlagsAtom)
  const canSelect = !!isDcaEnabled && isTwapSupportedChain(Number(chainId))
  const rememberDca = useAtomValue(lastTwapVariantAtom) === 'dca' && canSelect
  const setTwapVisited = useSetAtom(twapVisitedAtom)

  useEffect(() => {
    if (activeRoute === Routes.ADVANCED_ORDERS) setTwapVisited(true)
  }, [activeRoute, setTwapVisited])

  return {
    showAdvancedSelector:
      canSelect &&
      activeRoute === Routes.ADVANCED_ORDERS &&
      items.some(({ route }) => route === Routes.ADVANCED_ORDERS),
    rememberDca,
    canPromote: !rememberDca && (activeRoute === Routes.SWAP || activeRoute === Routes.LIMIT_ORDERS),
  }
}

const MenuItem = ({
  routePath,
  showTwapMoment,
  item,
  isActive,
  isDisabled,
  onClick,
  isDropdownVisible,
}: {
  isActive: boolean
  isDisabled?: boolean
  isDropdownVisible: boolean
  item: MenuItemConfig
  onClick: Command
  routePath: string
  showTwapMoment: boolean
  // TODO: Add proper return type annotation
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
}) => {
  const { t } = useLingui()

  const content = (
    <>
      {showTwapMoment && !isDisabled ? (
        <TwapTabMoment label={item.label} isDropdownVisible={isDropdownVisible} />
      ) : (
        item.label
      )}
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
      <styledEl.MenuItem isDisabled isDropdownVisible={isDropdownVisible}>
        <styledEl.DisabledLink aria-disabled="true" aria-label={`${item.label}. ${reason}`}>
          <HoverTooltip wrapInContainer placement="top" content={reason}>
            <styledEl.DisabledLabel>{content}</styledEl.DisabledLabel>
          </HoverTooltip>
        </styledEl.DisabledLink>
      </styledEl.MenuItem>
    )
  }

  return (
    <styledEl.MenuItem isActive={isActive} onClick={onClick} isDropdownVisible={isDropdownVisible}>
      <styledEl.Link to={routePath}>{content}</styledEl.Link>
    </styledEl.MenuItem>
  )
}

function RwaMenuItem({
  menuItems,
  isDropdownVisible,
}: {
  menuItems: IMenuItem[]
  isDropdownVisible: boolean
}): ReactNode {
  const item = menuItems.find(({ route }) => route === Routes.RWA)

  if (!item) return null

  return (
    <styledEl.MenuItem isDropdownVisible={isDropdownVisible}>
      <styledEl.PageLink href={item.route}>
        {item.label}
        {item.badge && <Badge {...(item.badgeType && { type: item.badgeType })}>{item.badge}</Badge>}
      </styledEl.PageLink>
    </styledEl.MenuItem>
  )
}
