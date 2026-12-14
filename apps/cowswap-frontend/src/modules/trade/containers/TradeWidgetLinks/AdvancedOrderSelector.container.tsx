import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { useOnClickOutside } from '@cowprotocol/common-hooks'

import { msg } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'
import { ChevronDown } from 'react-feather'
import { useSearchParams } from 'react-router'

import * as Styled from './AdvancedOrderSelector.styled'

import { getTwapVariant, setTwapVariant, TWAP_VARIANT_PARAM, type TwapVariant } from '../../utils/twapVariant.utils'

const MODES = {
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

export function AdvancedOrderSelector(): ReactNode {
  const [params, setParams] = useSearchParams()
  const [expanded, setExpanded] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const chooser = useRef<HTMLElement>(null)
  const disclosure = useMemo(() => [trigger, chooser], [])
  const chooserId = useId()
  const mode = getTwapVariant(params) ?? 'twap'

  const close = useCallback((): void => {
    setExpanded(false)
    trigger.current?.focus()
  }, [])

  useOnClickOutside(disclosure, expanded ? close : undefined)

  useEffect(() => {
    if (expanded) chooser.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus()
  }, [expanded])

  const choose = useCallback(
    (next: TwapVariant): void => {
      if (params.get(TWAP_VARIANT_PARAM) !== next) {
        const search = new URLSearchParams(params)
        setTwapVariant(search, next)
        setParams(search)
      }
      close()
    },
    [close, params, setParams],
  )

  const handleEscape = useCallback(
    (event: KeyboardEvent<HTMLElement>): void => {
      if (event.key !== 'Escape' || !expanded) return
      event.preventDefault()
      close()
    },
    [close, expanded],
  )

  return (
    <>
      <Styled.Trigger
        ref={trigger}
        type="button"
        aria-expanded={expanded}
        aria-controls={chooserId}
        onClick={() => setExpanded(!expanded)}
        onKeyDown={handleEscape}
      >
        <Styled.TriggerLabel>
          <span key={mode}>{MODES[mode].label}</span>
        </Styled.TriggerLabel>
        <ChevronDown size={16} aria-hidden="true" />
      </Styled.Trigger>
      <Styled.Chooser
        id={chooserId}
        ref={chooser}
        data-open={expanded}
        inert={!expanded}
        aria-labelledby={chooserId + '-heading'}
        onKeyDown={(event) => {
          handleEscape(event)
          moveChoiceFocus(event)
        }}
      >
        <h2 id={chooserId + '-heading'}>
          <Trans>What do you want to do?</Trans>
        </h2>
        <Styled.Choices>
          {(['twap', 'dca'] as const).map((option) => (
            <ModeChoice key={option} mode={option} selected={mode === option} choose={choose} />
          ))}
        </Styled.Choices>
      </Styled.Chooser>
    </>
  )
}

function illustrationMarks(count: number): ReactNode {
  return Array.from({ length: count }, (_, index) => (
    <i key={index} style={{ '--mark-index': index % 7 } as CSSProperties} />
  ))
}

function ModeChoice({
  mode,
  selected,
  choose,
}: {
  mode: TwapVariant
  selected: boolean
  choose(mode: TwapVariant): void
}): ReactNode {
  const { i18n } = useLingui()
  const { label, title, description } = MODES[mode]
  return (
    <Styled.Choice type="button" aria-pressed={selected} onClick={() => choose(mode)}>
      <Styled.Art aria-hidden="true">
        {mode === 'twap' ? (
          <Styled.Parts>{illustrationMarks(6)}</Styled.Parts>
        ) : (
          <Styled.Calendar>{illustrationMarks(14)}</Styled.Calendar>
        )}
        {selected && <Styled.Check>✓</Styled.Check>}
      </Styled.Art>
      <Styled.ModeName>{label}</Styled.ModeName>
      <Styled.ChoiceTitle>{i18n._(title)}</Styled.ChoiceTitle>
      <Styled.ChoiceCopy>{i18n._(description)}</Styled.ChoiceCopy>
    </Styled.Choice>
  )
}

function moveChoiceFocus(event: KeyboardEvent<HTMLElement>): void {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return

  const options = Array.from(event.currentTarget.querySelectorAll('button'))
  const next = options.find((option) => option !== event.target)
  if (!next) return

  event.preventDefault()
  next.focus()
}
