import { createStore, Provider } from 'jotai'

import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import { TwapWalletAnnouncement } from './TwapWalletAnnouncement.container'

import { twapAnnouncementPhaseAtom } from '../../state/twapAnnouncementPhase.atoms'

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

function mount(path: string, store = createStore()): ReturnType<typeof render> {
  return render(
    <I18nProvider i18n={i18n}>
      <Provider store={store}>
        <MemoryRouter initialEntries={[path]}>
          <TwapWalletAnnouncement />
        </MemoryRouter>
      </Provider>
    </I18nProvider>,
  )
}

it.each(['swap', 'limit'])('opens TWAP from %s with the trade context and TWAP-specific copy', (page) => {
  mount('/100/' + page)
  expect(screen.getByRole('complementary').textContent).toContain('TWAP now works with all wallets.')
  const link = screen.getByRole('link', { name: 'Try TWAP' })
  expect(link.getAttribute('href')).toBe('/100/advanced/WETH?sellAmount=2&orderKind=sell')
  fireEvent.click(link)
  expect(screen.getByRole('complementary').textContent).toContain('No Safe needed.')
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

it('shows the copy immediately and runs the wave only once after it becomes visible', async () => {
  jest.useFakeTimers()
  const original = Object.getOwnPropertyDescriptor(Element.prototype, 'getAnimations')
  let finish: (() => void) | undefined
  const finished = new Promise<void>((resolve) => {
    finish = resolve
  })
  Object.defineProperty(Element.prototype, 'getAnimations', { configurable: true, value: () => [{ finished }] })
  try {
    const store = createStore()
    const first = mount('/100/swap', store)
    const banner = screen.getByRole('complementary')
    expect(banner.textContent).toContain('TWAP now works with all wallets.')
    expect(banner.hasAttribute('data-wave')).toBe(false)
    expect(store.get(twapAnnouncementPhaseAtom)).toBe('animating')
    act(() => {
      jest.advanceTimersByTime(2000)
    })
    expect(banner.hasAttribute('data-wave')).toBe(true)
    await act(async () => {
      finish?.()
      await finished
    })
    expect(banner.hasAttribute('data-wave')).toBe(false)
    expect(store.get(twapAnnouncementPhaseAtom)).toBe('seen')
    first.unmount()
    mount('/100/limit', store)
    act(() => {
      jest.advanceTimersByTime(3000)
    })
    expect(screen.getByRole('complementary').hasAttribute('data-wave')).toBe(false)
  } finally {
    if (original) Object.defineProperty(Element.prototype, 'getAnimations', original)
    else Reflect.deleteProperty(Element.prototype, 'getAnimations')
    jest.useRealTimers()
  }
})
