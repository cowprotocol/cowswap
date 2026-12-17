import { useAtomValue } from 'jotai'
import { type ReactNode, type RefObject, useState } from 'react'

import type { MessageDescriptor } from '@lingui/core'

import { useElementViewportTracking } from '@cowprotocol/common-hooks'
import { Badge, BaseDialog, Modal } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import iconCaretSrc from 'assets/icon/caret.svg'
import { Check, Layers, Target, TrendingUp, Zap } from 'react-feather'
import SVG from 'react-inlinesvg'
import { Link } from 'react-router'

import { type IMenuItem, Routes } from 'common/constants/routes'

import * as Styled from './styled'
import { TwapTabMoment } from './TwapTabMoment/TwapTabMoment.container'

import { twapVariantAtom } from '../../state/twapVariant.atoms'
import { addTwapVariantToRoute, type TwapVariant } from '../../utils/twapVariant.utils'

export interface TradeMenuLink {
  item: IMenuItem
  routePath: string
  isActive: boolean
  isDisabled: boolean
  variant?: 'dca'
}

const DESCRIPTIONS: Partial<Record<IMenuItem['route'], MessageDescriptor>> = {
  [Routes.SWAP]: msg`Instant market swap`,
  [Routes.LIMIT_ORDERS]: msg`Trade at your target price`,
  [Routes.ADVANCED_ORDERS]: msg`Split a large order over time`,
  [Routes.RWA]: msg`Tokenized stocks`,
}

const DCA_DESCRIPTION = msg`Buy or sell on a recurring schedule`

const ICONS: Partial<Record<IMenuItem['route'], typeof Target>> = {
  [Routes.LIMIT_ORDERS]: Target,
  [Routes.RWA]: TrendingUp,
  [Routes.HOOKS]: Zap,
  [Routes.YIELD]: Layers,
}

export function CompactTradeMenu({
  links,
  stocks,
  canSelectDca,
  anchor,
}: {
  links: TradeMenuLink[]
  stocks?: IMenuItem
  canSelectDca: boolean
  anchor: RefObject<HTMLDivElement | null>
}): ReactNode {
  const { t } = useLingui()
  const [open, setOpen] = useState(false)
  const [popup, setPopup] = useState<HTMLDivElement | null>(null)
  const { rect } = useElementViewportTracking(popup, open)
  const viewport = rect ? window.visualViewport : null
  const maxHeight = rect
    ? Math.max(0, (viewport ? viewport.height + viewport.offsetTop : document.documentElement.clientHeight) - rect.top)
    : undefined
  const variant = useAtomValue(twapVariantAtom)
  const compactLinks = canSelectDca ? withDcaLink(links, variant) : links
  const selected = compactLinks.find(({ isActive }) => isActive) ?? compactLinks[0]
  const rows = stocks
    ? [...compactLinks, { item: stocks, routePath: stocks.route, isActive: false, isDisabled: false }]
    : compactLinks
  const hasChoices = rows.length > 1

  if (!selected) return null

  return (
    <BaseDialog.Root open={open} onOpenChange={setOpen} modal="trap-focus">
      <BaseDialog.Trigger
        render={<Styled.DropdownButton id="trading-mode-dropdown-button" type="button" />}
        disabled={!hasChoices}
      >
        {selected.item.label}
        {hasChoices && <SVG src={iconCaretSrc} aria-hidden="true" />}
      </BaseDialog.Trigger>
      <BaseDialog.Portal container={anchor}>
        <Styled.SelectMenu id="trading-mode-select-menu" ref={setPopup} style={{ maxHeight }}>
          <Modal.Header title={t`Trading mode`} titleAs={BaseDialog.Title} onBack={() => setOpen(false)} />
          <Styled.TradeWidgetContent>
            {rows.map(({ item, routePath, isActive, isDisabled, variant }) => {
              const external = item.route === Routes.RWA
              return (
                <Styled.CompactMenuRow
                  as={isDisabled ? 'span' : external ? 'a' : Link}
                  key={variant ?? item.route}
                  to={routePath}
                  href={external ? routePath : undefined}
                  aria-disabled={isDisabled || undefined}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={isDisabled ? undefined : () => setOpen(false)}
                >
                  <CompactMenuItem
                    item={item}
                    isActive={isActive}
                    isDca={variant === 'dca'}
                    disabledReason={isDisabled ? t`TWAP is not available on Solana yet` : undefined}
                  />
                </Styled.CompactMenuRow>
              )
            })}
          </Styled.TradeWidgetContent>
        </Styled.SelectMenu>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

function CompactMenuItem({
  item,
  isActive,
  isDca,
  disabledReason,
}: {
  item: IMenuItem
  isActive?: boolean
  isDca?: boolean
  disabledReason?: string
}): ReactNode {
  const { i18n } = useLingui()
  const description = isDca ? DCA_DESCRIPTION : DESCRIPTIONS[item.route]
  const showTwapMoment = item.route === Routes.ADVANCED_ORDERS && !isDca && !disabledReason

  return (
    <>
      <Styled.CompactMenuIcon aria-hidden="true">
        <ModeIcon route={item.route} isDca={isDca} />
      </Styled.CompactMenuIcon>
      <span>
        <Styled.CompactMenuTitle>
          {showTwapMoment ? <TwapTabMoment label={item.label} isDropdownVisible /> : item.label}
          {(item.badge || item.badgeImage) && (
            <Badge type={item.badgeType}>{item.badgeImage ? <SVG src={item.badgeImage} /> : item.badge}</Badge>
          )}
        </Styled.CompactMenuTitle>
        <Styled.CompactMenuDescription>
          {disabledReason ?? (description ? i18n._(description) : item.description)}
        </Styled.CompactMenuDescription>
      </span>
      {isActive && <Check size={16} aria-hidden="true" />}
    </>
  )
}

function ModeIcon({ route, isDca }: { route: IMenuItem['route']; isDca?: boolean }): ReactNode {
  if (!isDca && route !== Routes.SWAP && route !== Routes.ADVANCED_ORDERS) {
    const Icon = ICONS[route] ?? Layers
    return <Icon size={20} />
  }

  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      {route === Routes.ADVANCED_ORDERS && !isDca ? (
        <>
          <circle cx="4.5" cy="10" r="2" />
          <circle cx="10" cy="10" r="2" opacity=".65" />
          <circle cx="15.5" cy="10" r="2" opacity=".35" />
        </>
      ) : (
        <path
          d={isDca ? 'M2.5 11c2-3.5 3.5-4 5-2l3 4c1.5 2 3 .5 7-5' : 'M4 7h12l-3-3m3 9H4l3 3'}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

function withDcaLink(links: TradeMenuLink[], variant: TwapVariant): TradeMenuLink[] {
  return links.flatMap((link) => {
    if (link.item.route !== Routes.ADVANCED_ORDERS) return [link]

    return [
      {
        ...link,
        routePath: addTwapVariantToRoute(link.routePath, 'twap'),
        isActive: link.isActive && variant === 'twap',
      },
      {
        ...link,
        item: { ...link.item, label: 'DCA' },
        variant: 'dca',
        routePath: addTwapVariantToRoute(link.routePath, 'dca'),
        isActive: link.isActive && variant === 'dca',
      },
    ]
  })
}
