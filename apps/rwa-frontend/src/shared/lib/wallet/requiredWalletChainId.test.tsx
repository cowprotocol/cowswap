import { createStore, Provider } from 'jotai'
import type { ReactNode } from 'react'

import { useConnection } from 'wagmi'

import { renderHook } from '@testing-library/react'

import { requiredWalletChainIdAtom, useMismatchedRequiredChainId } from './requiredWalletChainId'

jest.mock('wagmi', () => ({ useConnection: jest.fn() }))

const useConnectionMock = useConnection as jest.Mock

function renderMismatch(requiredChainId: number | null): number | null {
  const store = createStore()

  store.set(requiredWalletChainIdAtom, requiredChainId)

  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>

  return renderHook(() => useMismatchedRequiredChainId(), { wrapper }).result.current
}

describe('useMismatchedRequiredChainId', () => {
  it('returns the required network while the wallet is on another one', () => {
    useConnectionMock.mockReturnValue({ isConnected: true, chainId: 4663 })

    expect(renderMismatch(1)).toBe(1)
  })

  it('returns null when the wallet is on the required network', () => {
    useConnectionMock.mockReturnValue({ isConnected: true, chainId: 1 })

    expect(renderMismatch(1)).toBeNull()
  })

  it('returns null when the page requires no network', () => {
    useConnectionMock.mockReturnValue({ isConnected: true, chainId: 4663 })

    expect(renderMismatch(null)).toBeNull()
  })

  it('returns null while the wallet is disconnected', () => {
    useConnectionMock.mockReturnValue({ isConnected: false, chainId: undefined })

    expect(renderMismatch(1)).toBeNull()
  })
})
