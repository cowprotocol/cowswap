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

export interface TradeMenuLink {
  item: IMenuItem
  routePath: string
  isActive: boolean
  isDisabled: boolean
}

const DESCRIPTIONS: Partial<Record<IMenuItem['route'], MessageDescriptor>> = {
  [Routes.SWAP]: msg`Instant market swap`,
  [Routes.LIMIT_ORDERS]: msg`Trade at your target price`,
  [Routes.TWAP]: msg`Split a large order over time`,
  [Routes.RWA]: msg`Tokenized stocks`,
}

const ICONS: Partial<Record<IMenuItem['route'], ReactNode>> = {
  [Routes.SWAP]: <PathIcon d="M4 7h12l-3-3m3 9H4l3 3" />,
  [Routes.LIMIT_ORDERS]: <Target size={20} />,
  [Routes.TWAP]: (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <circle cx="4.5" cy="10" r="2" />
      <circle cx="10" cy="10" r="2" opacity=".65" />
      <circle cx="15.5" cy="10" r="2" opacity=".35" />
    </svg>
  ),
  [Routes.DCA]: <PathIcon d="M2.5 11c2-3.5 3.5-4 5-2l3 4c1.5 2 3 .5 7-5" />,
  [Routes.RWA]: <TrendingUp size={20} />,
  [Routes.HOOKS]: <Zap size={20} />,
  [Routes.YIELD]: <Layers size={20} />,
}

export function CompactTradeMenu({
  links,
  stocks,
  anchor,
}: {
  links: TradeMenuLink[]
  stocks?: IMenuItem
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
  const selected = links.find(({ isActive }) => isActive) ?? links[0]
  const rows = stocks
    ? [...links, { item: stocks, routePath: stocks.route, isActive: false, isDisabled: false }]
    : links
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
            {rows.map(({ item, routePath, isActive, isDisabled }) => {
              const external = item.route === Routes.RWA
              return (
                <Styled.CompactMenuRow
                  as={isDisabled ? 'span' : external ? 'a' : Link}
                  key={item.route}
                  to={routePath}
                  href={external ? routePath : undefined}
                  aria-disabled={isDisabled || undefined}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={isDisabled ? undefined : () => setOpen(false)}
                >
                  <CompactMenuItem
                    item={item}
                    isActive={isActive}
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
  disabledReason,
}: {
  item: IMenuItem
  isActive?: boolean
  disabledReason?: string
}): ReactNode {
  const { i18n } = useLingui()
  const description = DESCRIPTIONS[item.route]
  const showTwapMoment = item.route === Routes.TWAP && !disabledReason

  return (
    <>
      <Styled.CompactMenuIcon aria-hidden="true">{ICONS[item.route] ?? <Layers size={20} />}</Styled.CompactMenuIcon>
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

function PathIcon({ d }: { d: string }): ReactNode {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
