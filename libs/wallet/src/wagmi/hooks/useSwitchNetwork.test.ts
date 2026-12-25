import { createStore, Provider } from 'jotai'
import { createElement, ReactNode } from 'react'

import { useConnection } from 'wagmi'

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { solana } from '@reown/appkit/networks'
import { renderHook } from '@testing-library/react'

import { useSwitchNetwork } from './useSwitchNetwork'

import { useSolanaAccount } from '../../api/hooks/useSolanaAccount'
import { whenWidgetSolanaWalletSettled } from '../../solana/connectWidgetSolanaWallet'
import { appWalletContextAtom } from '../../state/appWalletContext.atom'
import { reownAppKit } from '../config'

jest.mock('@reown/appkit/networks', () => ({
  solana: { id: '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp', chainNamespace: 'solana' },
}))

jest.mock('wagmi', () => ({
  useConnection: jest.fn(),
}))

jest.mock('../../api/hooks/useSolanaAccount', () => ({
  useSolanaAccount: jest.fn(),
}))

jest.mock('../config', () => ({
  reownAppKit: { switchNetwork: jest.fn(), getActiveChainNamespace: jest.fn(), getCaipNetwork: jest.fn() },
}))

jest.mock('../../solana/connectWidgetSolanaWallet', () => ({
  whenWidgetSolanaWalletSettled: jest.fn(),
}))

const whenWidgetSolanaWalletSettledMock = whenWidgetSolanaWalletSettled as jest.Mock

function renderInDappMode(): ReturnType<typeof renderHook<ReturnType<typeof useSwitchNetwork>, unknown>> {
  const store = createStore()
  store.set(appWalletContextAtom, { standaloneMode: false })

  return renderHook(() => useSwitchNetwork(), {
    wrapper: ({ children }: { children: ReactNode }) => createElement(Provider, { store }, children),
  })
}

const useConnectionMock = useConnection as jest.Mock
const useSolanaAccountMock = useSolanaAccount as jest.Mock
const switchNetworkMock = reownAppKit.switchNetwork as jest.Mock
const getActiveChainNamespaceMock = reownAppKit.getActiveChainNamespace as jest.Mock
const getCaipNetworkMock = reownAppKit.getCaipNetwork as jest.Mock

describe('useSwitchNetwork', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useConnectionMock.mockReturnValue({ isConnected: true })
    useSolanaAccountMock.mockReturnValue(undefined)
    getActiveChainNamespaceMock.mockReturnValue('eip155')
    whenWidgetSolanaWalletSettledMock.mockResolvedValue(undefined)
  })

  it('waits for the host wallet before making Solana active in dapp mode', async () => {
    let hostAnswered = false
    whenWidgetSolanaWalletSettledMock.mockReturnValue(
      new Promise<void>((resolve) =>
        setTimeout(() => {
          hostAnswered = true
          resolve()
        }, 0),
      ),
    )
    const { result } = renderInDappMode()

    await result.current(SupportedChainId.SOLANA)

    expect(hostAnswered).toBe(true)
    expect(switchNetworkMock).toHaveBeenCalledWith(solana, { throwOnFailure: true })
  })

  it('switches anyway when the host never answers, having been given no Solana wallet', async () => {
    jest.useFakeTimers()
    whenWidgetSolanaWalletSettledMock.mockReturnValue(new Promise(() => void 0))
    const { result } = renderInDappMode()

    const switching = result.current(SupportedChainId.SOLANA)
    await jest.advanceTimersByTimeAsync(3000)
    await switching

    expect(switchNetworkMock).toHaveBeenCalledWith(solana, { throwOnFailure: true })
    jest.useRealTimers()
  })

  it('does not wait on the Solana wallet when switching to an EVM network', async () => {
    const { result } = renderInDappMode()

    await result.current(SupportedChainId.GNOSIS_CHAIN)

    expect(whenWidgetSolanaWalletSettledMock).not.toHaveBeenCalled()
  })

  it('does not wait on the host outside dapp mode', async () => {
    const { result } = renderHook(() => useSwitchNetwork())

    await result.current(SupportedChainId.SOLANA)

    expect(whenWidgetSolanaWalletSettledMock).not.toHaveBeenCalled()
    expect(switchNetworkMock).toHaveBeenCalledWith(solana, { throwOnFailure: true })
  })

  it('switches through AppKit when only a Solana wallet is connected', async () => {
    useConnectionMock.mockReturnValue({ isConnected: false })
    useSolanaAccountMock.mockReturnValue('4JtDcUjdGXc93ahvvzH8tfXpyLQGeHqvdbG2wHz47s5B')
    const { result } = renderHook(() => useSwitchNetwork())

    await result.current(SupportedChainId.SOLANA)

    expect(switchNetworkMock).toHaveBeenCalledWith(solana, { throwOnFailure: true })
  })

  it('only records the chain when no wallet is connected', async () => {
    useConnectionMock.mockReturnValue({ isConnected: false })
    const { result } = renderHook(() => useSwitchNetwork())

    await result.current(SupportedChainId.SOLANA)

    expect(switchNetworkMock).not.toHaveBeenCalled()
  })

  it('reports a switch the wallet accepted', async () => {
    const { result } = renderHook(() => useSwitchNetwork())

    await expect(result.current(SupportedChainId.GNOSIS_CHAIN)).resolves.toBe(true)
  })

  it('reports the chain it recorded for a disconnected wallet as switched', async () => {
    useConnectionMock.mockReturnValue({ isConnected: false })
    const { result } = renderHook(() => useSwitchNetwork())

    await expect(result.current(SupportedChainId.GNOSIS_CHAIN)).resolves.toBe(true)
  })

  it('switches to Solana when wagmi is connected through a multi-namespace WalletConnect session', async () => {
    const { result } = renderHook(() => useSwitchNetwork())

    await result.current(SupportedChainId.SOLANA)

    expect(switchNetworkMock).toHaveBeenCalledWith(solana, { throwOnFailure: true })
  })

  it('does not ask the wallet to switch its chain when activating the solana namespace', async () => {
    const { result } = renderHook(() => useSwitchNetwork())

    await result.current(SupportedChainId.SOLANA)

    expect(switchNetworkMock).toHaveBeenCalledTimes(1)
  })

  it('switches to an EVM network', async () => {
    const { result } = renderHook(() => useSwitchNetwork())

    await result.current(SupportedChainId.GNOSIS_CHAIN)

    expect(switchNetworkMock).toHaveBeenCalledWith(expect.objectContaining({ id: SupportedChainId.GNOSIS_CHAIN }), {
      throwOnFailure: true,
    })
  })

  it('asks the wallet to switch its EVM chain after activating the eip155 namespace from Solana', async () => {
    getActiveChainNamespaceMock.mockReturnValue('solana')
    const { result } = renderHook(() => useSwitchNetwork())

    await result.current(SupportedChainId.GNOSIS_CHAIN)

    expect(switchNetworkMock).toHaveBeenCalledTimes(2)
    expect(switchNetworkMock).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ id: SupportedChainId.GNOSIS_CHAIN }),
      {
        throwOnFailure: true,
      },
    )
  })

  it('switches only once within the same namespace', async () => {
    const { result } = renderHook(() => useSwitchNetwork())

    await result.current(SupportedChainId.GNOSIS_CHAIN)

    expect(switchNetworkMock).toHaveBeenCalledTimes(1)
  })

  it('switches AppKit back to the previous network when the wallet rejects the EVM chain switch', async () => {
    const rejection = new Error('User rejected the request')
    getActiveChainNamespaceMock.mockReturnValue('solana')
    getCaipNetworkMock.mockReturnValue(solana)
    switchNetworkMock.mockResolvedValueOnce(undefined).mockRejectedValueOnce(rejection)
    const { result } = renderHook(() => useSwitchNetwork())

    await expect(result.current(SupportedChainId.GNOSIS_CHAIN)).rejects.toBe(rejection)

    expect(switchNetworkMock).toHaveBeenCalledTimes(3)
    expect(switchNetworkMock).toHaveBeenLastCalledWith(solana)
  })
})
