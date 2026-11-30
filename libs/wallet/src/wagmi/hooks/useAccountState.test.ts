import { useConnection } from 'wagmi'

import { getCurrentChainIdFromUrl } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { act, renderHook } from '@testing-library/react'

import { useAccountState } from './useAccountState'

import { reownAppKit } from '../config'

jest.mock('wagmi', () => ({ useConnection: jest.fn() }))

jest.mock('@cowprotocol/common-utils', () => ({
  ...jest.requireActual('@cowprotocol/common-utils'),
  getCurrentChainIdFromUrl: jest.fn(),
}))

jest.mock('../config', () => ({
  reownAppKit: { getAccount: jest.fn(), subscribeAccount: jest.fn(), subscribeState: jest.fn() },
}))

const useConnectionMock = useConnection as jest.Mock
const getCurrentChainIdFromUrlMock = getCurrentChainIdFromUrl as jest.Mock
const getAccountMock = reownAppKit.getAccount as jest.Mock
const subscribeAccountMock = reownAppKit.subscribeAccount as jest.Mock
const subscribeStateMock = reownAppKit.subscribeState as jest.Mock

const EVM_ADDRESS = '0x1811be0994846b0cf6d5b4bffa5bf52cbfe52546'
const SOLANA_ADDRESS = '4JtDcUjdGXc93ahvvzH8tfXpyLQGeHqvdbG2wHz47s5B'

type SolanaAccountListener = (state: { address: string | undefined; isConnected: boolean }) => void

describe('useAccountState', () => {
  let emitSolanaAccount: SolanaAccountListener

  beforeEach(() => {
    jest.clearAllMocks()

    useConnectionMock.mockReturnValue({ address: EVM_ADDRESS, isConnected: true, status: 'connected' })
    getAccountMock.mockReturnValue(undefined)
    subscribeAccountMock.mockImplementation((listener: SolanaAccountListener) => {
      emitSolanaAccount = listener
      return () => undefined
    })
    subscribeStateMock.mockReturnValue(() => undefined)
  })

  it('reports the EVM account while an EVM chain is active', () => {
    getCurrentChainIdFromUrlMock.mockReturnValue(SupportedChainId.MAINNET)

    const { result } = renderHook(() => useAccountState())

    expect(result.current.address).toBe(EVM_ADDRESS)
    expect(result.current.isConnected).toBe(true)
  })

  it('does not report a connected EVM wallet as an account on Solana', () => {
    getCurrentChainIdFromUrlMock.mockReturnValue(SupportedChainId.SOLANA)

    const { result } = renderHook(() => useAccountState())

    expect(result.current.address).toBeUndefined()
    expect(result.current.isConnected).toBe(false)
  })

  it('reports the Solana account once its wallet is connected', () => {
    getCurrentChainIdFromUrlMock.mockReturnValue(SupportedChainId.SOLANA)

    const { result } = renderHook(() => useAccountState())

    act(() => emitSolanaAccount({ address: SOLANA_ADDRESS, isConnected: true }))

    expect(result.current.address).toBe(SOLANA_ADDRESS)
    expect(result.current.isConnected).toBe(true)
  })

  it('reports a Solana wallet that connected before this hook mounted', () => {
    getCurrentChainIdFromUrlMock.mockReturnValue(SupportedChainId.SOLANA)
    getAccountMock.mockReturnValue({ address: SOLANA_ADDRESS, isConnected: true })

    const { result } = renderHook(() => useAccountState())

    expect(result.current.address).toBe(SOLANA_ADDRESS)
    expect(result.current.isConnected).toBe(true)
  })
})
