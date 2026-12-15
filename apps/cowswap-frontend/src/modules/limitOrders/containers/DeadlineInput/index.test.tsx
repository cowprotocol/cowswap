import { createStore, Provider } from 'jotai'
import { ReactNode } from 'react'

import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import { act, render } from '@testing-library/react'

import { limitOrdersSettingsAtom, updateLimitOrdersSettingsAtom } from '../../state/limitOrdersSettingsAtom'

import { DeadlineInput } from './index'

jest.mock('modules/injectedWidget', () => ({
  useInjectedWidgetDeadline: () => undefined,
}))

const mockDeadlineSelector = jest.fn((_props: { deadline?: { title: unknown } }): ReactNode => null)

jest.mock('modules/limitOrders/pure/DeadlineSelector', () => ({
  DeadlineSelector: (props: { deadline?: { title: unknown } }) => mockDeadlineSelector(props),
}))

// 2024-04-16T10:54:01.000Z
const NOW_TIME = 1713264841000
const NOW_SECONDS = NOW_TIME / 1000

const ONE_HOUR = 60 * 60
const ONE_DAY = 24 * ONE_HOUR

function getCustomDeadline(store: ReturnType<typeof createStore>): number | null {
  return store.get(limitOrdersSettingsAtom).customDeadlineTimestamp
}

function getDeadlineTitle(): unknown {
  const title = mockDeadlineSelector.mock.lastCall?.[0].deadline?.title

  return typeof title === 'string' ? title.replace(/\s/g, ' ') : title
}

function renderDeadlineInput(customDeadlineTimestamp: number): ReturnType<typeof createStore> {
  const store = createStore()

  store.set(updateLimitOrdersSettingsAtom, { customDeadlineTimestamp })
  renderWithStore(store)

  return store
}

function renderWithStore(store: ReturnType<typeof createStore>): void {
  render(
    <I18nProvider i18n={i18n}>
      <Provider store={store}>
        <DeadlineInput />
      </Provider>
    </I18nProvider>,
  )
}

describe('DeadlineInput', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(NOW_TIME)
  })

  afterEach(() => {
    jest.useRealTimers()
    act(() => i18n.activate('en-US'))
  })

  it('labels a non-preset deadline in the active language', () => {
    const store = createStore()

    store.set(updateLimitOrdersSettingsAtom, { deadlineMilliseconds: 8 * ONE_DAY * 1000 })
    renderWithStore(store)
    expect(getDeadlineTitle()).toBe('8 days')

    act(() => {
      i18n.load('fr-FR', {})
      i18n.activate('fr-FR')
    })
    expect(getDeadlineTitle()).toBe('8 j')
  })

  it('resets a persisted custom deadline that has already passed', () => {
    const store = renderDeadlineInput(NOW_SECONDS - ONE_HOUR)

    expect(getCustomDeadline(store)).toBe(null)
  })

  it('resets the custom deadline when it expires while the form is open', () => {
    const customDeadline = NOW_SECONDS + ONE_HOUR
    const store = renderDeadlineInput(customDeadline)

    act(() => {
      jest.advanceTimersByTime(ONE_HOUR * 1000 - 1)
    })
    expect(getCustomDeadline(store)).toBe(customDeadline)

    act(() => {
      jest.advanceTimersByTime(1)
    })
    expect(getCustomDeadline(store)).toBe(null)
  })

  it('resets a custom deadline beyond the setTimeout() range once it expires', () => {
    const customDeadline = NOW_SECONDS + 30 * ONE_DAY
    const store = renderDeadlineInput(customDeadline)

    act(() => {
      jest.advanceTimersByTime(30 * ONE_DAY * 1000 - 1)
    })
    expect(getCustomDeadline(store)).toBe(customDeadline)

    act(() => {
      jest.advanceTimersByTime(1)
    })
    expect(getCustomDeadline(store)).toBe(null)
  })
})
