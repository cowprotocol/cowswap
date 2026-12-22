import { render } from '@testing-library/react'

import { SidebarHeader, type SidebarHeaderProps } from './sidebar-header.component'

// `ProductLogo` renders its SVG through this, and jsdom hands it the transformed module rather than
// a string — the same stub the frontend's own component tests use.
jest.mock('react-inlinesvg', () => ({
  __esModule: true,
  default: () => null,
}))

const BASE_PROPS: SidebarHeaderProps = {
  themeMode: 'light',
  widgetMode: 'dapp',
  baseUrl: 'https://swap.cow.fi',
  sdkVersion: '0.13.0',
  isSolanaSelectable: true,
}

function connectButtonNamespace(props: Partial<SidebarHeaderProps>): string | null | undefined {
  const { container } = render(<SidebarHeader {...BASE_PROPS} {...props} />)

  return container.querySelector('appkit-button')?.getAttribute('namespace')
}

describe('SidebarHeader', () => {
  it('offers only EVM wallets while the widget does not take Solana', () => {
    // Connecting a Solana wallet here is a choice the host takes back a moment later: it carries the
    // wallet into the EVM namespace, because that is the only family the widget can trade on.
    expect(connectButtonNamespace({ isSolanaSelectable: false })).toBe('eip155')
  })

  it('leaves the wallet list alone once the widget takes Solana', () => {
    expect(connectButtonNamespace({ isSolanaSelectable: true })).toBeNull()
  })

  it('remounts the button when the namespace changes, so it re-subscribes to the account', () => {
    const { container, rerender } = render(<SidebarHeader {...BASE_PROPS} isSolanaSelectable={false} />)
    const before = container.querySelector('appkit-button')

    rerender(<SidebarHeader {...BASE_PROPS} isSolanaSelectable={true} />)

    // AppKit reads the namespace once, in `firstUpdated`, so the same element would go on watching
    // the family it was mounted with.
    expect(container.querySelector('appkit-button')).not.toBe(before)
  })

  it('has no wallet button at all in standalone mode, where the widget owns its own', () => {
    const { container } = render(<SidebarHeader {...BASE_PROPS} widgetMode="standalone" />)

    expect(container.querySelector('appkit-button')).toBeNull()
  })
})
