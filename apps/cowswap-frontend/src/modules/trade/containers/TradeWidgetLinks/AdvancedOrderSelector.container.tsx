import { useCallback, useId, type CSSProperties, type ReactNode, type RefObject } from 'react'

import { BasePopover, Radio, RadioGroup } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'
import { ChevronDown } from 'react-feather'
import { useLocation, useParams } from 'react-router'

import { Routes } from 'common/constants/routes'
import { useNavigate } from 'common/hooks/useNavigate'
import { getAdvancedOrderPath, TRADE_URL_SELL_AMOUNT_KEY } from 'common/modules/tradeNavigation'

import * as Styled from './AdvancedOrderSelector.styled'
import { TwapTabMoment } from './TwapTabMoment/TwapTabMoment.container'

import { ADVANCED_ORDER_VARIANT_KEYS, type AdvancedOrderVariant } from '../../const/common'

const ADVANCED_ORDER_VARIANTS = {
  twap: {
    label: 'TWAP',
    title: msg`Split a large trade`,
    description: msg`Smaller parts over time, so less price impact`,
  },
  dca: {
    label: 'DCA',
    title: msg`Buy or sell over time`,
    description: msg`A little at a time on a recurring schedule`,
  },
} as const

export function AdvancedOrderSelector({
  anchor,
  isDca,
  sellAmount,
}: {
  anchor: RefObject<HTMLDivElement | null>
  isDca: boolean
  sellAmount?: string
}): ReactNode {
  const params = useParams()
  const { search } = useLocation()
  const navigate = useNavigate()
  const chooserId = useId()
  const variant = isDca ? 'dca' : 'twap'

  const choose = useCallback(
    (next: AdvancedOrderVariant): void => {
      if (next === variant) return
      const route = next === 'dca' ? Routes.DCA : Routes.TWAP
      const nextSearch = new URLSearchParams(search)
      if (sellAmount) nextSearch.set(TRADE_URL_SELL_AMOUNT_KEY, sellAmount)
      navigate({ pathname: getAdvancedOrderPath(route, params), search: nextSearch.toString() })
    },
    [navigate, params, search, sellAmount, variant],
  )

  return (
    <BasePopover.Root>
      <BasePopover.Trigger render={<Styled.Trigger type="button" />}>
        <span>{ADVANCED_ORDER_VARIANTS[variant].label}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </BasePopover.Trigger>
      <BasePopover.Portal container={anchor} style={{ position: 'absolute' }}>
        <Styled.Positioner anchor={anchor} sideOffset={8}>
          <Styled.Chooser aria-labelledby={chooserId + '-heading'}>
            <h2 id={chooserId + '-heading'}>
              <Trans>What do you want to do?</Trans>
            </h2>
            <RadioGroup<AdvancedOrderVariant>
              render={<Styled.Choices />}
              aria-labelledby={chooserId + '-heading'}
              value={variant}
              onValueChange={choose}
            >
              {ADVANCED_ORDER_VARIANT_KEYS.map((option) => (
                <VariantChoice key={option} variant={option} />
              ))}
            </RadioGroup>
          </Styled.Chooser>
        </Styled.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  )
}

function illustrationMarks(count: number): ReactNode {
  return Array.from({ length: count }, (_, index) => (
    <i key={index} style={{ '--mark-index': index % 7 } as CSSProperties} />
  ))
}

function VariantChoice({ variant }: { variant: AdvancedOrderVariant }): ReactNode {
  const { i18n } = useLingui()
  const { label, title, description } = ADVANCED_ORDER_VARIANTS[variant]
  return (
    <Radio.Root value={variant} nativeButton render={<BasePopover.Close render={<Styled.Choice type="button" />} />}>
      <Styled.Art aria-hidden="true">
        {variant === 'twap' ? (
          <Styled.Parts>{illustrationMarks(6)}</Styled.Parts>
        ) : (
          <Styled.Calendar>{illustrationMarks(14)}</Styled.Calendar>
        )}
        <Radio.Indicator render={<Styled.Check />}>✓</Radio.Indicator>
      </Styled.Art>
      <Styled.VariantName>
        {variant === 'twap' ? <TwapTabMoment label={label} isDropdownVisible /> : label}
      </Styled.VariantName>
      <Styled.ChoiceTitle>{i18n._(title)}</Styled.ChoiceTitle>
      <Styled.ChoiceCopy>{i18n._(description)}</Styled.ChoiceCopy>
    </Radio.Root>
  )
}
