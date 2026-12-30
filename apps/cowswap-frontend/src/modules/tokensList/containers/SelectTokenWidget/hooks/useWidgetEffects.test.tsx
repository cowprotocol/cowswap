import { createStore, Provider } from 'jotai'
import { ReactNode } from 'react'

import { act, renderHook } from '@testing-library/react'

import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'

import { useWidgetEffects } from './useWidgetEffects'

import { selectTokenWidgetAtom, updateSelectTokenWidgetAtom } from '../../../state/selectTokenWidgetAtom'

jest.mock('common/hooks/useIsProviderNetworkUnsupported', () => ({
  useIsProviderNetworkUnsupported: jest.fn(),
}))

const mockIsProviderNetworkUnsupported = useIsProviderNetworkUnsupported as jest.MockedFunction<
  typeof useIsProviderNetworkUnsupported
>

function renderEffects(store: ReturnType<typeof createStore>, isOpen: boolean): ReturnType<typeof renderHook> {
  function TestWrapper({ children }: { children: ReactNode }): ReactNode {
    return <Provider store={store}>{children}</Provider>
  }

  return renderHook(() => useWidgetEffects(isOpen), { wrapper: TestWrapper })
}

describe('useWidgetEffects', () => {
  beforeEach(() => {
    mockIsProviderNetworkUnsupported.mockReturnValue(false)
  })

  it('closes a pinned selector when the wallet is on a chain the widget will not trade', () => {
    const store = createStore()

    act(() => {
      store.set(updateSelectTokenWidgetAtom, {
        open: true,
        forceOpen: true,
        onSelectToken: () => undefined,
      })
    })

    const { rerender } = renderEffects(store, true)

    expect(store.get(selectTokenWidgetAtom).open).toBe(true)
    expect(store.get(selectTokenWidgetAtom).forceOpen).toBe(true)

    mockIsProviderNetworkUnsupported.mockReturnValue(true)
    rerender()

    expect(store.get(selectTokenWidgetAtom).open).toBe(false)
    expect(store.get(selectTokenWidgetAtom).forceOpen).toBe(false)
  })

  it('leaves the selector open while the wallet chain is one the widget will trade', () => {
    const store = createStore()

    act(() => {
      store.set(updateSelectTokenWidgetAtom, {
        open: true,
        forceOpen: true,
        onSelectToken: () => undefined,
      })
    })

    renderEffects(store, true)

    expect(store.get(selectTokenWidgetAtom).open).toBe(true)
    expect(store.get(selectTokenWidgetAtom).forceOpen).toBe(true)
  })
})
