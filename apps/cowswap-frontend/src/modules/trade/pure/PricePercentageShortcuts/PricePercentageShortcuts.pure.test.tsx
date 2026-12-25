import { ReactNode, useState } from 'react'

import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import { PricePercentageShortcuts } from './PricePercentageShortcuts.pure'

i18n.load('en-US', {})
i18n.activate('en-US')

function ControlledHarness({
  isInverted,
  disabled = false,
  focus,
  onBlur,
}: {
  isInverted: boolean
  disabled?: boolean
  focus?: boolean
  onBlur?: () => void
}): ReactNode {
  const [selectedPreset, setSelectedPreset] = useState<string | undefined>('5')
  const [customValue, setCustomValue] = useState('')

  return (
    <PricePercentageShortcuts
      isInverted={isInverted}
      disabled={disabled}
      selectedPreset={selectedPreset}
      onSelect={(percentage) => {
        setSelectedPreset(percentage ?? undefined)
        setCustomValue(percentage ? '' : customValue || '')
      }}
      customInput={{
        value: customValue,
        selected: !selectedPreset && !!customValue,
        invalid: false,
        focus,
        onChange: (value) => {
          setSelectedPreset(undefined)
          setCustomValue(value)
        },
        onBlur,
      }}
    />
  )
}

function getCustomAffixes(input: HTMLInputElement): string[] {
  const container = input.parentElement?.parentElement
  if (!container) return []

  return Array.from(container.children)
    .filter((child) => child.getAttribute('aria-hidden') === 'true')
    .map((child) => child.textContent ?? '')
}

function getCustomInput(isInverted: boolean): HTMLInputElement {
  return screen.getByLabelText(
    isInverted ? 'Custom percentage below market' : 'Custom percentage above market',
  ) as HTMLInputElement
}

function renderShortcuts(
  isInverted: boolean,
  focus?: boolean,
  onBlur?: () => void,
  disabled?: boolean,
): ReturnType<typeof render> {
  return render(
    <I18nProvider i18n={i18n}>
      <ControlledHarness isInverted={isInverted} disabled={disabled} focus={focus} onBlur={onBlur} />
    </I18nProvider>,
  )
}

describe('PricePercentageShortcuts', () => {
  it('selects a preset percentage', () => {
    renderShortcuts(false)

    const preset = screen.getByRole('button', { name: /10/ })
    fireEvent.click(preset)

    expect(preset.getAttribute('aria-pressed')).toBe('true')
  })

  it('updates the custom percentage through the controlled input', () => {
    renderShortcuts(false)

    fireEvent.change(getCustomInput(false), { target: { value: '7' } })
    expect(getCustomInput(false).value).toBe('7')
  })

  it('shows no sign or percent affixes while the custom input is empty', () => {
    renderShortcuts(true)

    expect(getCustomAffixes(getCustomInput(true))).toEqual([])
  })

  it.each([
    [false, '0'],
    [true, '0'],
    [false, '0.0'],
    [true, '0.'],
    [true, '.'],
  ])('omits the sign prefix for zero or non-positive values (isInverted=%s, value=%s)', (isInverted, value) => {
    renderShortcuts(isInverted)

    const input = getCustomInput(isInverted)
    fireEvent.change(input, { target: { value } })

    expect(input.value).toBe(value)
    expect(getCustomAffixes(input)).toEqual(['%'])
  })

  it('shows a minus sign before and percent after the custom input when inverted', () => {
    renderShortcuts(true)

    const input = getCustomInput(true)
    fireEvent.change(input, { target: { value: '0.5' } })

    expect(input.value).toBe('0.5')
    expect(getCustomAffixes(input)).toEqual(['-', '%'])
  })

  it('shows a plus sign before and percent after the custom input when not inverted', () => {
    renderShortcuts(false)

    const input = getCustomInput(false)
    fireEvent.change(input, { target: { value: '7' } })

    expect(input.value).toBe('7')
    expect(getCustomAffixes(input)).toEqual(['+', '%'])
  })

  it('updates the custom sign prefix when switching price direction', () => {
    const view = renderShortcuts(false)

    fireEvent.change(getCustomInput(false), { target: { value: '7' } })
    expect(getCustomAffixes(getCustomInput(false))).toEqual(['+', '%'])

    view.rerender(
      <I18nProvider i18n={i18n}>
        <ControlledHarness isInverted={true} />
      </I18nProvider>,
    )
    expect(getCustomAffixes(getCustomInput(true))).toEqual(['-', '%'])
  })

  it('focuses the custom input without letting an ancestor label steal focus when clicking the wrapper', () => {
    render(
      <I18nProvider i18n={i18n}>
        <label htmlFor="rate-limit-amount-input">
          <input id="rate-limit-amount-input" />
          <ControlledHarness isInverted={true} />
        </label>
      </I18nProvider>,
    )

    const customInput = getCustomInput(true)
    fireEvent.change(customInput, { target: { value: '0.5' } })

    const container = customInput.parentElement?.parentElement as HTMLElement
    const mouseDownEvent = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true })

    container.dispatchEvent(mouseDownEvent)
    container.dispatchEvent(clickEvent)

    expect(mouseDownEvent.defaultPrevented).toBe(true)
    expect(clickEvent.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(customInput)
  })

  it('does not focus a disabled custom input when clicking the wrapper', () => {
    renderShortcuts(true, undefined, undefined, true)

    const customInput = getCustomInput(true)
    const container = customInput.parentElement?.parentElement as HTMLElement
    fireEvent.click(container)

    expect(document.activeElement).not.toBe(customInput)
  })

  it('rejects invalid custom percentage characters', () => {
    renderShortcuts(true)

    fireEvent.change(getCustomInput(true), { target: { value: '1.234' } })
    expect(getCustomInput(true).value).toBe('')
  })

  it('autofocuses the custom percentage input when focus is requested', async () => {
    renderShortcuts(false, true)

    await waitFor(() => {
      expect(document.activeElement).toBe(getCustomInput(false))
    })
  })

  it('notifies on blur of the custom percentage input', () => {
    const onBlur = jest.fn()
    renderShortcuts(false, undefined, onBlur)

    fireEvent.blur(getCustomInput(false))
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
})
