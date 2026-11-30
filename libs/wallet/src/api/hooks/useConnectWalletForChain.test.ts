import { createStore, Provider } from 'jotai'
import { createElement, ReactNode } from 'react'

import { useConnection } from 'wagmi'

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { useAppKit } from '@reown/appkit/react'
import { renderHook } from '@testing-library/react'

import { useConnectWalletForChain } from './useConnectWalletForChain'
import { useSolanaAccount } from './useSolanaAccount'

import { connectSameWalletForNamespace } from '../../reown/connectSameWalletForNamespace'
import { appWalletContextAtom } from '../../state/appWalletContext.atom'

jest.mock('wagmi', () => ({ useConnection: jest.fn() }))
jest.mock('@reown/appkit/react', () => ({ useAppKit: jest.fn() }))
jest.mock('./useSolanaAccount', () => ({ useSolanaAccount: jest.fn() }))
jest.mock('../../reown/connectSameWalletForNamespace', () => ({ connectSameWalletForNamespace: jest.fn() }))

const useConnectionMock = useConnection as jest.Mock
const useAppKitMock = useAppKit as jest.Mock
const useSolanaAccountMock = useSolanaAccount as jest.Mock
const connectSameWalletForNamespaceMock = connectSameWalletForNamespace as jest.Mock

const SOLANA_ADDRESS = '4JtDcUjdGXc93ahvvzH8tfXpyLQGeHqvdbG2wHz47s5B'

describe('useConnectWalletForChain', () => {
  let open: jest.Mock

  beforeEach(() => {
    jest.clearAllMocks()

    open = jest.fn()
    useAppKitMock.mockReturnValue({ open })
    connectSameWalletForNamespaceMock.mockResolvedValue(false)
  })

  it('asks for an EVM wallet when only a Solana one is connected', async () => {
    useConnectionMock.mockReturnValue({ isConnected: false })
    useSolanaAccountMock.mockReturnValue(SOLANA_ADDRESS)

    const { result } = renderHook(() => useConnectWalletForChain())
    await result.current(SupportedChainId.MAINNET)

    expect(open).toHaveBeenCalledWith({ view: 'Connect', namespace: 'eip155' })
  })

  it('asks for a Solana wallet when only an EVM one is connected', async () => {
    useConnectionMock.mockReturnValue({ isConnected: true })
    useSolanaAccountMock.mockReturnValue(undefined)

    const { result } = renderHook(() => useConnectWalletForChain())
    await result.current(SupportedChainId.SOLANA)

    expect(open).toHaveBeenCalledWith({ view: 'Connect', namespace: 'solana' })
  })

  it('stays quiet when the target chain already has a wallet', async () => {
    useConnectionMock.mockReturnValue({ isConnected: true })
    useSolanaAccountMock.mockReturnValue(SOLANA_ADDRESS)

    const { result } = renderHook(() => useConnectWalletForChain())
    await result.current(SupportedChainId.MAINNET)

    expect(open).not.toHaveBeenCalled()
  })

  it('stays quiet when no wallet is connected at all', async () => {
    useConnectionMock.mockReturnValue({ isConnected: false })
    useSolanaAccountMock.mockReturnValue(undefined)

    const { result } = renderHook(() => useConnectWalletForChain())
    await result.current(SupportedChainId.SOLANA)

    expect(open).not.toHaveBeenCalled()
  })

  it('connects a multi-chain wallet to the new family instead of opening the wallet list', async () => {
    useConnectionMock.mockReturnValue({ isConnected: false })
    useSolanaAccountMock.mockReturnValue(SOLANA_ADDRESS)
    connectSameWalletForNamespaceMock.mockResolvedValue(true)

    const { result } = renderHook(() => useConnectWalletForChain())
    await result.current(SupportedChainId.MAINNET)

    expect(connectSameWalletForNamespaceMock).toHaveBeenCalledWith('eip155')
    expect(open).not.toHaveBeenCalled()
  })

  it('falls back to the wallet list when connecting the current wallet fails', async () => {
    useConnectionMock.mockReturnValue({ isConnected: false })
    useSolanaAccountMock.mockReturnValue(SOLANA_ADDRESS)
    connectSameWalletForNamespaceMock.mockRejectedValue(new Error('Connector not found'))

    const { result } = renderHook(() => useConnectWalletForChain())
    await result.current(SupportedChainId.MAINNET)

    expect(open).toHaveBeenCalledWith({ view: 'Connect', namespace: 'eip155' })
  })

  it('stays quiet in the widget dapp mode, where the host owns the wallet', async () => {
    useConnectionMock.mockReturnValue({ isConnected: false })
    useSolanaAccountMock.mockReturnValue(SOLANA_ADDRESS)

    const store = createStore()
    store.set(appWalletContextAtom, { standaloneMode: false })

    const { result } = renderHook(() => useConnectWalletForChain(), {
      wrapper: ({ children }: { children: ReactNode }) => createElement(Provider, { store }, children),
    })
    await result.current(SupportedChainId.MAINNET)

    expect(connectSameWalletForNamespaceMock).not.toHaveBeenCalled()
    expect(open).not.toHaveBeenCalled()
  })

  it('does not offer the wallet list after the connect prompt was turned down', async () => {
    useConnectionMock.mockReturnValue({ isConnected: false })
    useSolanaAccountMock.mockReturnValue(SOLANA_ADDRESS)
    connectSameWalletForNamespaceMock.mockRejectedValue({ code: 4001, message: 'User rejected the request' })

    const { result } = renderHook(() => useConnectWalletForChain())
    await result.current(SupportedChainId.MAINNET)

    expect(open).not.toHaveBeenCalled()
  })
})
