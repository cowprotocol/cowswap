import { fireEvent, render, screen } from '@testing-library/react'

import { Tooltip } from './Tooltip'

// jsdom has no PointerEvent, so `fireEvent` would drop `pointerType`
class TestPointerEvent extends MouseEvent {
  readonly pointerType: string

  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init)
    this.pointerType = init.pointerType ?? ''
  }
}

describe('Tooltip', () => {
  beforeAll(() => {
    Object.defineProperty(window, 'PointerEvent', { value: TestPointerEvent, configurable: true })
  })

  it('shows on hover and hides when the pointer leaves', () => {
    render(<Tooltip content="Price per share">Quote</Tooltip>)
    const trigger = screen.getByText('Quote')

    expect(screen.queryByRole('tooltip')).toBe(null)

    fireEvent.pointerEnter(trigger, { pointerType: 'mouse' })

    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.textContent).toBe('Price per share')
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id)

    fireEvent.pointerLeave(trigger, { pointerType: 'mouse' })

    expect(screen.queryByRole('tooltip')).toBe(null)
    expect(trigger.getAttribute('aria-describedby')).toBe(null)
  })

  it('shows while a control inside it has focus', () => {
    render(
      <Tooltip content="Light theme">
        <button type="button">Light</button>
      </Tooltip>,
    )
    const button = screen.getByRole('button', { name: 'Light' })

    fireEvent.focus(button)
    expect(screen.getByRole('tooltip').textContent).toBe('Light theme')

    fireEvent.blur(button)
    expect(screen.queryByRole('tooltip')).toBe(null)
  })

  it('stays open while focused after the pointer leaves, and while hovered after blur', () => {
    render(<Tooltip content="Hint">Label</Tooltip>)
    const trigger = screen.getByText('Label')

    fireEvent.pointerEnter(trigger, { pointerType: 'mouse' })
    fireEvent.focus(trigger)
    fireEvent.pointerLeave(trigger, { pointerType: 'mouse' })
    expect(screen.getByRole('tooltip')).toBeTruthy()

    fireEvent.pointerEnter(trigger, { pointerType: 'mouse' })
    fireEvent.blur(trigger)
    expect(screen.getByRole('tooltip')).toBeTruthy()

    fireEvent.pointerLeave(trigger, { pointerType: 'mouse' })
    expect(screen.queryByRole('tooltip')).toBe(null)
  })

  it('makes the trigger focusable unless it wraps a focusable control', () => {
    render(
      <>
        <Tooltip content="Issuers">2 issuers</Tooltip>
        <Tooltip content="Light theme">
          <button type="button">Light</button>
        </Tooltip>
      </>,
    )

    expect(screen.getByText('2 issuers').tabIndex).toBe(0)
    expect(screen.getByRole('button', { name: 'Light' }).parentElement?.hasAttribute('tabindex')).toBe(false)
  })

  it('leaves the trigger out of the tab order inside a link', () => {
    render(
      <>
        <a href="/asset/NVDA">
          NVIDIA <Tooltip content="+1.23456%">+1.23%</Tooltip>
        </a>
        <Tooltip content="$649.712">$649.71</Tooltip>
      </>,
    )

    expect(screen.getByText('+1.23%').hasAttribute('tabindex')).toBe(false)
    expect(screen.getByText('$649.71').tabIndex).toBe(0)
  })

  it('opens and describes the link when the enclosing link gets focus', () => {
    render(
      <a href="/asset/NVDA">
        NVIDIA <Tooltip content="+1.23456%">+1.23%</Tooltip>
      </a>,
    )
    const link = screen.getByRole('link')

    fireEvent.focus(link)

    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.textContent).toBe('+1.23456%')
    expect(link.getAttribute('aria-describedby')).toBe(tooltip.id)

    fireEvent.blur(link)

    expect(screen.queryByRole('tooltip')).toBe(null)
    expect(link.hasAttribute('aria-describedby')).toBe(false)
  })

  it('opens on the first tap inside a link without following it, and follows it on the next tap', () => {
    render(
      <a href="/asset/NVDA">
        NVIDIA <Tooltip content="+1.23456%">+1.23%</Tooltip>
      </a>,
    )
    const trigger = screen.getByText('+1.23%')

    fireEvent.pointerEnter(trigger, { pointerType: 'touch' })
    expect(fireEvent.click(trigger)).toBe(false)
    expect(screen.getByRole('tooltip')).toBeTruthy()

    fireEvent.pointerLeave(trigger, { pointerType: 'touch' })
    fireEvent.pointerEnter(trigger, { pointerType: 'touch' })
    expect(fireEvent.click(trigger)).toBe(true)
  })

  it('closes on Escape', () => {
    render(<Tooltip content="Hint">Label</Tooltip>)

    fireEvent.pointerEnter(screen.getByText('Label'), { pointerType: 'mouse' })
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('tooltip')).toBe(null)
  })

  it('stays open after a tap until the next tap outside', () => {
    render(<Tooltip content="Hint">Label</Tooltip>)
    const trigger = screen.getByText('Label')

    fireEvent.pointerEnter(trigger, { pointerType: 'touch' })
    fireEvent.pointerLeave(trigger, { pointerType: 'touch' })

    expect(screen.getByRole('tooltip')).toBeTruthy()

    fireEvent.pointerDown(document.body)

    expect(screen.queryByRole('tooltip')).toBe(null)
  })

  it('passes the class name to the trigger', () => {
    render(
      <Tooltip content="Hint" className="secondary">
        Label
      </Tooltip>,
    )

    expect(screen.getByText('Label').className).toContain('secondary')
  })
})
