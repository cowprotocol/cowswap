import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import { render, screen } from '@testing-library/react'

import { WAIT_AND_SAVE_DOCS_HREF } from './waitAndSaveRow.constants'
import { WaitAndSaveTooltipContent } from './WaitAndSaveTooltipContent.pure'

jest.mock('@cowprotocol/ui', () => ({
  ...jest.requireActual('@cowprotocol/ui'),
  ExternalLink: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}))

function expectExactText(text: string): void {
  expect(
    screen.getByText((_, element) => {
      if (!element || normalizeText(element.textContent) !== text) {
        return false
      }

      return Array.from(element.children).every((child) => normalizeText(child.textContent) !== text)
    }),
  ).toBeTruthy()
}

function normalizeText(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim()
}

describe('WaitAndSaveTooltipContent', () => {
  it('includes the save amount and batch interval when provided', () => {
    render(
      <I18nProvider i18n={i18n}>
        <WaitAndSaveTooltipContent saveAmount="$1.00" batchIntervalLabel="5 min" />
      </I18nProvider>,
    )

    expectExactText('What happens? Your order is grouped with others in the next batch (every 5 min).')
    expectExactText(
      'What do I save? At least $1.00, because CoW Swap doesn’t take a protocol fee on Wait & save trades. Batching may get you an even better price.',
    )
    expectExactText(
      'Any risk? The price can move while you wait, but your order won’t go through beyond your slippage limit.',
    )
    expect(screen.getByRole('link', { name: /How Wait & save works/ }).getAttribute('href')).toBe(
      WAIT_AND_SAVE_DOCS_HREF,
    )
  })

  it('omits the save amount and batch interval when not provided', () => {
    render(
      <I18nProvider i18n={i18n}>
        <WaitAndSaveTooltipContent />
      </I18nProvider>,
    )

    expectExactText('What happens? Your order is grouped with others in the next batch.')
    expect(screen.queryByText(/every/)).toBeNull()
    expectExactText(
      'What do I save? CoW Swap doesn’t take a protocol fee on Wait & save trades. Batching may get you an even better price.',
    )
    expect(screen.queryByText(/\$/)).toBeNull()
  })
})
