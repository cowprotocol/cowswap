import { MouseEvent, ReactNode, useEffect, useRef } from 'react'

import { t } from '@lingui/core/macro'

import * as styledEl from './PricePercentageShortcuts.styled'

import { isValidPercentageInput, PRICE_PERCENTAGE_PRESETS } from '../../utils/percentageRate.utils'

export interface PricePercentageShortcutsProps {
  isInverted: boolean
  disabled: boolean
  selectedPreset?: string
  onSelect: (percentage: string | null) => void
  getClickEvent?: (percentage: string | null) => string
  customInput?: {
    value: string
    selected: boolean
    invalid: boolean
    focus?: boolean
    onChange: (percentage: string) => void
    onBlur?: () => void
  }
}

export function PricePercentageShortcuts(props: PricePercentageShortcutsProps): ReactNode {
  const { isInverted, disabled, selectedPreset, onSelect, getClickEvent, customInput } = props

  const customInputRef = useRef<HTMLInputElement>(null)
  const didFocusCustom = useRef(false)
  const focusCustom = customInput?.focus

  useEffect(() => {
    if (!focusCustom) {
      didFocusCustom.current = false
      return
    }
    // Market rate / pair loading can disable the field after an early focus attempt.
    // Reset so we retry once the input is interactive again.
    if (disabled) {
      didFocusCustom.current = false
      return
    }
    if (didFocusCustom.current) return

    const input = customInputRef.current
    if (!input) return

    // Defer past navigation/modal teardown so focus isn't immediately stolen.
    const frameId = requestAnimationFrame(() => {
      input.focus()
      didFocusCustom.current = document.activeElement === input
    })

    return () => cancelAnimationFrame(frameId)
  }, [focusCustom, disabled])

  const sign = isInverted ? '-' : '+'
  const hasCustomValue = Boolean(customInput?.value)
  const hasCustomSign = Number(customInput?.value) > 0

  const handleCustomContainerPointer = (event: MouseEvent<HTMLDivElement>): void => {
    const input = customInputRef.current
    if (!input || event.target === input) return
    // Prevent ancestor <label htmlFor="rate-limit-amount-input"> from stealing focus
    // and avoid blurring an already-focused input when clicking pill padding or affixes.
    event.preventDefault()
    if (!disabled && document.activeElement !== input) {
      input.focus()
    }
  }

  return (
    <styledEl.Shortcuts role="group" aria-label={t`Price relative to market`}>
      {PRICE_PERCENTAGE_PRESETS.map((percentage) => (
        <styledEl.Shortcut
          key={percentage}
          type="button"
          disabled={disabled}
          aria-pressed={selectedPreset === percentage}
          title={isInverted ? t`${percentage}% below market` : t`${percentage}% above market`}
          data-click-event={getClickEvent?.(percentage)}
          onClick={() => onSelect(percentage)}
        >
          {sign}
          {percentage}%
        </styledEl.Shortcut>
      ))}
      {customInput ? (
        <styledEl.CustomPercentage
          $selected={customInput.selected}
          $invalid={customInput.invalid}
          $disabled={disabled}
          onMouseDown={handleCustomContainerPointer}
          onClick={handleCustomContainerPointer}
        >
          {hasCustomSign && <styledEl.CustomAffix aria-hidden="true">{sign}</styledEl.CustomAffix>}
          <styledEl.CustomInputSizer $hasValue={hasCustomValue} data-value={customInput.value}>
            <styledEl.CustomInput
              ref={customInputRef}
              $hasValue={hasCustomValue}
              value={customInput.value}
              onUserInput={(value) => {
                if (isValidPercentageInput(value)) customInput.onChange(value)
              }}
              onBlur={customInput.onBlur}
              disabled={disabled}
              autoFocus={focusCustom && !disabled}
              placeholder={t`Custom %`}
              aria-label={isInverted ? t`Custom percentage below market` : t`Custom percentage above market`}
              aria-invalid={customInput.invalid}
            />
          </styledEl.CustomInputSizer>
          {hasCustomValue && <styledEl.CustomAffix aria-hidden="true">%</styledEl.CustomAffix>}
        </styledEl.CustomPercentage>
      ) : (
        <styledEl.Shortcut
          type="button"
          disabled={disabled}
          data-click-event={getClickEvent?.(null)}
          onClick={() => onSelect(null)}
        >
          {t`Custom %`}
        </styledEl.Shortcut>
      )}
    </styledEl.Shortcuts>
  )
}
