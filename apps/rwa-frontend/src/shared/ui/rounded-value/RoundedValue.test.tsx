import { fireEvent, render, screen } from '@testing-library/react'

import { RoundedPercent, RoundedUsd, RoundedValue } from './RoundedValue'

function hoverTooltip(text: string): string | null {
  fireEvent.pointerEnter(screen.getByText(text), { pointerType: 'mouse' })

  return screen.queryByRole('tooltip')?.textContent ?? null
}

describe('RoundedValue', () => {
  it('has no tooltip when the exact value is the shown one', () => {
    render(<RoundedValue exact="$600.50">$600.50</RoundedValue>)

    expect(hoverTooltip('$600.50')).toBe(null)
  })

  it('has no tooltip when the exact value differs only in trailing zeros', () => {
    render(<RoundedPercent value={1.5} />)

    expect(hoverTooltip('+1.50%')).toBe(null)
  })

  it('shows the exact value of a rounded amount', () => {
    render(<RoundedUsd value={600.123456} />)

    expect(hoverTooltip('$600.12')).toBe('$600.123456')
  })
})

describe('RoundedUsd', () => {
  it('keeps the approximate sign on the line of the amount', () => {
    const { container } = render(<RoundedUsd value={0.0042} approximate />)

    expect(container.textContent).toBe('≈ <$0.01')
  })

  it('adds no approximate sign to an empty value', () => {
    const { container } = render(<RoundedUsd value={null} approximate />)

    expect(container.textContent).toBe('—')
  })
})
