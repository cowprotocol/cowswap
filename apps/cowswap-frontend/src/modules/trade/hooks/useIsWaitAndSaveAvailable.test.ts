import { createStore, getDefaultStore, Provider } from 'jotai'
import { ReactNode, createElement } from 'react'

import { isSafeAppAtom, isSafeViaWcAtom, isSafeWalletAtom, useWalletDetails, useWalletInfo } from '@cowprotocol/wallet'

import { act, renderHook } from '@testing-library/react'

import { useIsProviderNetworkDeprecated } from 'common/hooks/useIsProviderNetworkDeprecated'

import { useIsCurrentTradeBridging } from './useIsCurrentTradeBridging'
import { useIsWaitAndSaveAvailable } from './useIsWaitAndSaveAvailable'

import { isWaitAndSaveAvailableAtom, waitAndSaveEnabledAtom } from '../state/waitAndSaveEnabledAtom'

jest.mock('@cowprotocol/common-hooks', () => ({ useFeatureFlags: () => ({ isWaitForCowsEnabled: true }) }))
jest.mock('@cowprotocol/wallet', () => {
  const { atom } = jest.requireActual('jotai')
  const isSafeWalletAtom = atom(false)
  const isSafeAppAtom = atom(false)
  const isSafeViaWcAtom = atom(false)
  const isAnySafeAtom = atom(
    (get) => get(isSafeWalletAtom) || get(isSafeAppAtom) === true || get(isSafeViaWcAtom) === true,
  )

  return {
    useWalletInfo: jest.fn(() => ({ chainId: 1 })),
    useWalletDetails: jest.fn(() => ({ allowsOffchainSigning: false, isSafeApp: false })),
    isSafeWalletAtom,
    isSafeAppAtom,
    isSafeViaWcAtom,
    isAnySafeAtom,
  }
})
jest.mock('entities/injectedWidget', () => ({ useInjectedWidgetParams: () => ({}) }))
jest.mock('common/hooks/useIsProviderNetworkDeprecated', () => ({ useIsProviderNetworkDeprecated: jest.fn() }))
jest.mock('./useIsCurrentTradeBridging', () => ({ useIsCurrentTradeBridging: jest.fn() }))

const mockUseWalletInfo = useWalletInfo as jest.MockedFunction<typeof useWalletInfo>
const mockUseWalletDetails = useWalletDetails as jest.MockedFunction<typeof useWalletDetails>
const mockUseIsProviderNetworkDeprecated = useIsProviderNetworkDeprecated as jest.MockedFunction<
  typeof useIsProviderNetworkDeprecated
>
const mockUseIsCurrentTradeBridging = useIsCurrentTradeBridging as jest.MockedFunction<typeof useIsCurrentTradeBridging>

function resetSafeAtoms(): void {
  const store = getDefaultStore()
  store.set(isSafeWalletAtom, false)
  store.set(isSafeAppAtom, false)
  store.set(isSafeViaWcAtom, false)
}

describe('useIsWaitAndSaveAvailable', () => {
  beforeEach(() => {
    resetSafeAtoms()
    mockUseWalletInfo.mockReturnValue({ chainId: 1 })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: false,
      isSafeApp: false,
    } as ReturnType<typeof useWalletDetails>)
    mockUseIsCurrentTradeBridging.mockReturnValue(false)
    mockUseIsProviderNetworkDeprecated.mockReturnValue(false)
  })

  it('is available on an active network', () => {
    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(true)
  })

  it('is not available on a deprecated network', () => {
    mockUseIsProviderNetworkDeprecated.mockReturnValue(true)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(false)
  })

  it('is not available for a bridge order', () => {
    mockUseIsCurrentTradeBridging.mockReturnValue(true)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(false)
  })

  it('stays available before a wallet connects, even though off-chain signing defaults to false', () => {
    mockUseWalletInfo.mockReturnValue({ chainId: 1 })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: false,
      isSafeApp: false,
    } as ReturnType<typeof useWalletDetails>)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(true)
  })

  it('is available for a connected wallet that can sign off-chain', () => {
    mockUseWalletInfo.mockReturnValue({ chainId: 1, account: '0xabc' })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: true,
      isSafeApp: false,
    } as ReturnType<typeof useWalletDetails>)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(true)
  })

  it('is not available for a connected wallet that will presign', () => {
    mockUseWalletInfo.mockReturnValue({ chainId: 1, account: '0xabc' })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: false,
      isSmartContractWallet: false,
      isSafeApp: false,
    } as ReturnType<typeof useWalletDetails>)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(false)
  })

  it('is not available for a connected wallet whose account type lookup failed', () => {
    mockUseWalletInfo.mockReturnValue({ chainId: 1, account: '0xabc' })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: false,
      isSmartContractWallet: undefined,
      isSafeApp: false,
    } as ReturnType<typeof useWalletDetails>)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(false)
  })

  it('is available for a connected MetaMask-style smart account that signs off-chain', () => {
    mockUseWalletInfo.mockReturnValue({ chainId: 1, account: '0xabc' })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: true,
      isSmartContractWallet: true,
      isSafeApp: false,
    } as ReturnType<typeof useWalletDetails>)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(true)
  })

  it('is not available for a connected smart account that presigns', () => {
    mockUseWalletInfo.mockReturnValue({ chainId: 1, account: '0xabc' })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: false,
      isSmartContractWallet: true,
      isSafeApp: false,
    } as ReturnType<typeof useWalletDetails>)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(false)
  })

  it('is not available for a Safe wallet', () => {
    mockUseWalletInfo.mockReturnValue({ chainId: 1, account: '0xabc' })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: true,
      isSmartContractWallet: true,
      isSafeApp: false,
    } as ReturnType<typeof useWalletDetails>)
    getDefaultStore().set(isSafeWalletAtom, true)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(false)
  })

  it('is not available for a Safe app', () => {
    mockUseWalletInfo.mockReturnValue({ chainId: 1, account: '0xabc' })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: false,
      isSmartContractWallet: true,
      isSafeApp: true,
    } as ReturnType<typeof useWalletDetails>)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(false)
  })

  it('is not available for a Safe connected over WalletConnect', () => {
    mockUseWalletInfo.mockReturnValue({ chainId: 1, account: '0xabc' })
    mockUseWalletDetails.mockReturnValue({
      allowsOffchainSigning: false,
      isSmartContractWallet: true,
      isSafeApp: false,
    } as ReturnType<typeof useWalletDetails>)
    getDefaultStore().set(isSafeViaWcAtom, true)

    expect(renderHook(() => useIsWaitAndSaveAvailable()).result.current).toBe(false)
  })

  it('publishes availability and clears a sticky enabled toggle when becoming unavailable', () => {
    const store = createStore()
    store.set(waitAndSaveEnabledAtom, true)

    const wrapper = ({ children }: { children: ReactNode }): ReactNode => createElement(Provider, { store }, children)

    const { rerender, result } = renderHook(() => useIsWaitAndSaveAvailable(), { wrapper })

    expect(result.current).toBe(true)
    expect(store.get(isWaitAndSaveAvailableAtom)).toBe(true)
    expect(store.get(waitAndSaveEnabledAtom)).toBe(true)

    mockUseIsCurrentTradeBridging.mockReturnValue(true)

    act(() => {
      rerender()
    })

    expect(result.current).toBe(false)
    expect(store.get(isWaitAndSaveAvailableAtom)).toBe(false)
    expect(store.get(waitAndSaveEnabledAtom)).toBe(false)
  })
})
