import { useAtomValue, useSetAtom } from 'jotai'
import { useCallback, useEffect, useId, type CSSProperties, type ReactNode, type RefObject } from 'react'

import { BasePopover, Radio, RadioGroup } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'
import { ChevronDown } from 'react-feather'
import { useSearchParams } from 'react-router'

import * as Styled from './AdvancedOrderSelector.styled'

import { twapVariantAtom, lastTwapVariantAtom } from '../../state/twapVariant.atoms'
import { getTwapVariant, setTwapVariant, TWAP_VARIANT_PARAM, type TwapVariant } from '../../utils/twapVariant.utils'

const VARIANTS = {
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
  children,
}: {
  anchor: RefObject<HTMLDivElement | null>
  children?: ReactNode
}): ReactNode {
  const [params, setParams] = useSearchParams()
  const chooserId = useId()
  const urlVariant = getTwapVariant(params)
  const variant = useAtomValue(twapVariantAtom)
  const rememberVariant = useSetAtom(lastTwapVariantAtom)

  useEffect(() => {
    if (urlVariant) rememberVariant(urlVariant)
  }, [urlVariant, rememberVariant])

  const choose = useCallback(
    (next: TwapVariant): void => {
      if (params.get(TWAP_VARIANT_PARAM) !== next) {
        const search = new URLSearchParams(params)
        setTwapVariant(search, next)
        setParams(search)
      }
    },
    [params, setParams],
  )

  return (
    <BasePopover.Root>
      <BasePopover.Trigger render={<Styled.Trigger type="button" />}>
        <Styled.TriggerLabel>
          <span key={variant}>{VARIANTS[variant].label}</span>
        </Styled.TriggerLabel>
        <ChevronDown size={16} aria-hidden="true" />
      </BasePopover.Trigger>
      <BasePopover.Portal container={anchor}>
        <Styled.Positioner anchor={anchor} sideOffset={8}>
          <Styled.Chooser aria-labelledby={chooserId + '-heading'}>
            <h2 id={chooserId + '-heading'}>
              <Trans>What do you want to do?</Trans>
            </h2>
            <RadioGroup<TwapVariant>
              render={<Styled.Choices />}
              aria-labelledby={chooserId + '-heading'}
              value={variant}
              onValueChange={choose}
            >
              {(['twap', 'dca'] as const).map((option) => (
                <VariantChoice
                  key={option}
                  variant={option}
                  onActivate={variant === option ? () => choose(option) : undefined}
                />
              ))}
            </RadioGroup>
            {children}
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

function VariantChoice({ variant, onActivate }: { variant: TwapVariant; onActivate?: () => void }): ReactNode {
  const { i18n } = useLingui()
  const { label, title, description } = VARIANTS[variant]
  return (
    <Radio.Root
      value={variant}
      nativeButton
      render={<BasePopover.Close render={<Styled.Choice type="button" />} />}
      onClick={onActivate}
    >
      <Styled.Art aria-hidden="true">
        {variant === 'twap' ? (
          <Styled.Parts>{illustrationMarks(6)}</Styled.Parts>
        ) : (
          <Styled.Calendar>{illustrationMarks(14)}</Styled.Calendar>
        )}
        <Radio.Indicator render={<Styled.Check />}>✓</Radio.Indicator>
      </Styled.Art>
      <Styled.VariantName>{label}</Styled.VariantName>
      <Styled.ChoiceTitle>{i18n._(title)}</Styled.ChoiceTitle>
      <Styled.ChoiceCopy>{i18n._(description)}</Styled.ChoiceCopy>
    </Radio.Root>
  )
}
