import { useConnection } from 'wagmi'

import { getCurrentChainIdFromUrl } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { act, renderHook } from '@testing-library/react'

import { useAccountState } from './useAccountState'

import { reownAppKit } from '../config'
import { withNetworkSwitchInFlight } from '../networkSwitchInFlight'

jest.mock('wagmi', () => ({ useConnection: jest.fn() }))

jest.mock('@cowprotocol/common-utils', () => ({
  ...jest.requireActual('@cowprotocol/common-utils'),
  getCurrentChainIdFromUrl: jest.fn(),
}))

jest.mock('../config', () => ({
  reownAppKit: {
    getAccount: jest.fn(),
    getCaipNetwork: jest.fn(),
    subscribeAccount: jest.fn(),
    subscribeState: jest.fn(),
  },
}))

const useConnectionMock = useConnection as jest.Mock
const getCurrentChainIdFromUrlMock = getCurrentChainIdFromUrl as jest.Mock
const getAccountMock = reownAppKit.getAccount as jest.Mock
const getCaipNetworkMock = reownAppKit.getCaipNetwork as jest.Mock
const subscribeAccountMock = reownAppKit.subscribeAccount as jest.Mock
const subscribeStateMock = reownAppKit.subscribeState as jest.Mock

const EVM_ADDRESS = '0x1811be0994846b0cf6d5b4bffa5bf52cbfe52546'
const SOLANA_ADDRESS = '4JtDcUjdGXc93ahvvzH8tfXpyLQGeHqvdbG2wHz47s5B'
const SOLANA_CAIP = 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp'
const PLASMA_CAIP = 'eip155:9745'

type SolanaAccountListener = (state: { address: string | undefined; isConnected: boolean }) => void
type StateListener = (state: { selectedNetworkId?: string }) => void

describe('useAccountState', () => {
  let emitSolanaAccount: SolanaAccountListener
  let emitState: StateListener

  beforeEach(() => {
    jest.clearAllMocks()

    useConnectionMock.mockReturnValue({ address: EVM_ADDRESS, isConnected: true, status: 'connected' })
    getAccountMock.mockReturnValue(undefined)
    subscribeAccountMock.mockImplementation((listener: SolanaAccountListener) => {
      emitSolanaAccount = listener
      return () => undefined
    })
    subscribeStateMock.mockImplementation((listener: StateListener) => {
      emitState = listener
      return () => undefined
    })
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

  it('follows a network change the wallet made on its own', () => {
    getCurrentChainIdFromUrlMock.mockReturnValue(SupportedChainId.SOLANA)

    const { result } = renderHook(() => useAccountState())

    act(() => emitState({ selectedNetworkId: PLASMA_CAIP }))

    expect(result.current.chainId).toBe(SupportedChainId.PLASMA)
  })

  describe('while a switch the app started is in flight', () => {
    // The pending switch lives in module state, so a test that throws before settling its own
    // switch would leave every later test deaf to changes to that chain
    let startedSwitches: Array<() => Promise<void>>

    function startSwitch(target = PLASMA_CAIP): { settle: () => Promise<void> } {
      let resolve!: () => void
      const switching = withNetworkSwitchInFlight(target, () => new Promise<void>((res) => (resolve = res)))
      const settle = async (): Promise<void> => {
        resolve()
        await switching
      }

      startedSwitches.push(settle)

      return { settle }
    }

    beforeEach(() => {
      startedSwitches = []
      getCurrentChainIdFromUrlMock.mockReturnValue(SupportedChainId.SOLANA)
    })

    afterEach(async () => {
      await act(async () => {
        await Promise.all(startedSwitches.map((settle) => settle()))
      })
    })

    it('stays on the active chain until the wallet has answered', async () => {
      getCaipNetworkMock.mockReturnValue({ caipNetworkId: SOLANA_CAIP })
      const { result } = renderHook(() => useAccountState())

      startSwitch()

      // AppKit activates the target namespace before asking the wallet anything
      act(() => emitState({ selectedNetworkId: PLASMA_CAIP }))

      expect(result.current.chainId).toBe(SupportedChainId.SOLANA)
    })

    it('stays put when the wallet refused and AppKit reverted', async () => {
      getCaipNetworkMock.mockReturnValue({ caipNetworkId: SOLANA_CAIP })
      const { result } = renderHook(() => useAccountState())
      const { settle } = startSwitch()

      act(() => emitState({ selectedNetworkId: PLASMA_CAIP }))
      await act(settle)

      expect(result.current.chainId).toBe(SupportedChainId.SOLANA)
    })

    it('moves to the new chain once the switch went through', async () => {
      getCaipNetworkMock.mockReturnValue({ caipNetworkId: PLASMA_CAIP })
      const { result } = renderHook(() => useAccountState())
      const { settle } = startSwitch()

      act(() => emitState({ selectedNetworkId: PLASMA_CAIP }))
      await act(settle)

      expect(result.current.chainId).toBe(SupportedChainId.PLASMA)
    })

    it('still follows a change to another chain made in the wallet', () => {
      getCurrentChainIdFromUrlMock.mockReturnValue(SupportedChainId.MAINNET)
      const { result } = renderHook(() => useAccountState())

      startSwitch(SOLANA_CAIP)
      act(() => emitState({ selectedNetworkId: PLASMA_CAIP }))

      expect(result.current.chainId).toBe(SupportedChainId.PLASMA)
    })
  })
})
