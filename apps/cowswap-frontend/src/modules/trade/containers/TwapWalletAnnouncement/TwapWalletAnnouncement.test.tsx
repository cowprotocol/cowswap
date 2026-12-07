import { createStore, Provider } from 'jotai'

import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import { TwapWalletAnnouncement } from './TwapWalletAnnouncement.container'

jest.mock('../../hooks/useCanShowTwapPromotion', () => ({ useCanShowTwapPromotion: () => true }))
jest.mock('../../hooks/useGetTradeUrlParams', () => ({
  useGetTradeUrlParams: () => () => ({ chainId: '100', inputCurrencyId: 'WETH', inputCurrencyAmount: '2' }),
}))
jest.mock('common/modules/tradeNavigation', () => ({
  ...jest.requireActual('common/modules/tradeNavigation/utils/parameterizeTradeRoute'),
  ...jest.requireActual('common/modules/tradeNavigation/hooks/useTradeTypeInfoFromUrl'),
}))

beforeAll(() => {
  i18n.load('en', {})
  i18n.activate('en')
})
beforeEach(() => localStorage.clear())

function mount(path: string): ReturnType<typeof render> {
  return render(
    <I18nProvider i18n={i18n}>
      <Provider store={createStore()}>
        <MemoryRouter initialEntries={[path]}>
          <TwapWalletAnnouncement />
        </MemoryRouter>
      </Provider>
    </I18nProvider>,
  )
}

it.each(['swap', 'limit'])('opens TWAP from %s with the trade context and TWAP-specific copy', (page) => {
  mount('/100/' + page)
  expect(screen.getByText('TWAP now works with all wallets.')).toBeTruthy()
  const link = screen.getByRole('link', { name: 'Try TWAP' })
  expect(link.getAttribute('href')).toBe('/100/advanced/WETH?sellAmount=2&orderKind=sell')
  fireEvent.click(link)
  expect(screen.getByText('No Safe needed.')).toBeTruthy()
  expect(screen.queryByRole('link')).toBeNull()
})

it('remembers explicit dismissal on another route after remount', () => {
  const first = mount('/100/swap')
  fireEvent.click(screen.getByRole('button', { name: 'Dismiss TWAP announcement' }))
  expect(screen.queryByRole('complementary')).toBeNull()
  first.unmount()
  mount('/100/advanced')
  expect(screen.queryByRole('complementary')).toBeNull()
})

it.each(['/100/yield', '/100/swap/hooks'])('keeps the announcement off %s', (path) => {
  mount(path)
  expect(screen.queryByRole('complementary')).toBeNull()
})
