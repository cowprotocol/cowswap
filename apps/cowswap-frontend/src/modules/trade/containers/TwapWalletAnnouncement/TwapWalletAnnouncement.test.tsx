import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import { TwapWalletAnnouncement } from './TwapWalletAnnouncement.container'

jest.mock('../../state/canShowTwapPromotion.atoms', () => ({
  canShowTwapPromotionAtom: jest.requireActual('jotai').atom(true),
}))
jest.mock('../../hooks/useGetTradeUrlParams', () => ({
  useGetTradeUrlParams: () => () => ({ chainId: '1', inputCurrencyId: 'USDC', outputCurrencyId: 'WETH' }),
}))

describe('TWAP wallet announcement for an eligible wallet', () => {
  beforeAll(() => i18n.loadAndActivate({ locale: 'en', messages: {} }))

  it.each([
    ['/1/advanced/dca', false],
    ['/1/advanced/twap', true],
    ['/1/swap', true],
    ['/1/limit', true],
  ] as const)('checks the banner on %s', (url, visible) => {
    render(
      <I18nProvider i18n={i18n}>
        <MemoryRouter initialEntries={[url]}>
          <TwapWalletAnnouncement />
        </MemoryRouter>
      </I18nProvider>,
    )
    expect(Boolean(screen.queryByRole('complementary'))).toBe(visible)
    const link = screen.queryByRole('link')
    if (url === '/1/swap' || url === '/1/limit') {
      expect(link?.getAttribute('href')).toContain('/1/advanced/twap/USDC/WETH')
    } else {
      expect(link).toBeNull()
    }
  })
})
