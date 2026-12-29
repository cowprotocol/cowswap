import { useConnection } from 'wagmi'

import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { OnTradeParamsPayload } from '@cowprotocol/events'
import { connectSameWalletForNamespace } from '@cowprotocol/reown-utils'
import { UiOrderType } from '@cowprotocol/types'
import { TradeType } from '@cowprotocol/widget-lib'

import { useAppKitAccount } from '@reown/appkit/react'
import { ChainController } from '@reown/appkit-controllers'
import { act, renderHook } from '@testing-library/react'

import { useConnectHostWalletForWidgetChain } from './useConnectHostWalletForWidgetChain'

import { reownAppKit } from '../wagmiConfig'

import type { WidgetMode } from '../configurator.types'

jest.mock('wagmi', () => ({ useConnection: jest.fn() }))
jest.mock('@reown/appkit/react', () => ({ useAppKitAccount: jest.fn() }))
jest.mock('@cowprotocol/reown-utils', () => ({ connectSameWalletForNamespace: jest.fn() }))
jest.mock('../wagmiConfig', () => ({ reownAppKit: { open: jest.fn(), disconnect: jest.fn() } }))
jest.mock('@reown/appkit-controllers', () => ({
  ChainController: { state: { activeChain: 'eip155' }, setActiveNamespace: jest.fn() },
}))

const mockedUseConnection = jest.mocked(useConnection)
const mockedUseAppKitAccount = jest.mocked(useAppKitAccount)
const connectSameWallet = connectSameWalletForNamespace as jest.Mock
const openModal = reownAppKit.open as jest.Mock
const setActiveNamespace = ChainController.setActiveNamespace as jest.Mock
const disconnect = reownAppKit.disconnect as jest.Mock

const SOLANA_ACCOUNT = '2c1E4f6b8a9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e'

function setHostWallet({ evm, solana }: { evm: boolean; solana: boolean }): void {
  mockedUseConnection.mockReturnValue({ isConnected: evm } as unknown as ReturnType<typeof useConnection>)
  mockedUseAppKitAccount.mockReturnValue({ address: solana ? SOLANA_ACCOUNT : undefined } as unknown as ReturnType<
    typeof useAppKitAccount
  >)
}

function tradeParams(chainId: SupportedChainId, orderType = UiOrderType.SWAP): OnTradeParamsPayload {
  return { chainId, orderType } as OnTradeParamsPayload
}

describe('useConnectHostWalletForWidgetChain', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    connectSameWallet.mockResolvedValue(true)
    disconnect.mockResolvedValue(undefined)
    setHostWallet({ evm: false, solana: true })
  })

  it('carries a Solana-connected wallet into the EVM namespace the widget moved to', async () => {
    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))
    await Promise.resolve()

    expect(connectSameWallet).toHaveBeenCalledWith('eip155')
    expect(openModal).not.toHaveBeenCalled()
  })

  describe('right after the widget is (re)built', () => {
    it('ignores every report from a chain the host left until the widget catches up', () => {
      setHostWallet({ evm: true, solana: true })
      const { result, rerender } = renderHook(
        ({ hostChainId }: { hostChainId: SupportedChainId }) => useConnectHostWalletForWidgetChain('dapp', hostChainId),
        { initialProps: { hostChainId: SupportedChainId.SOLANA } },
      )

      // The user's pick, then the wallet's own chain once EVM connects.
      rerender({ hostChainId: SupportedChainId.MAINNET })
      act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))
      rerender({ hostChainId: SupportedChainId.ARBITRUM_ONE })
      act(() => result.current.onIframeReady())
      setActiveNamespace.mockClear()

      act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))
      act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))

      expect(result.current.widgetTradeState?.chainId).toBe(SupportedChainId.MAINNET)
      expect(setActiveNamespace).not.toHaveBeenCalled()
    })

    it('follows a move to a third chain while still holding back the chain the host just left', () => {
      const { result, rerender } = renderHook(
        ({ hostChainId }: { hostChainId: SupportedChainId }) => useConnectHostWalletForWidgetChain('dapp', hostChainId),
        { initialProps: { hostChainId: SupportedChainId.SOLANA } },
      )

      rerender({ hostChainId: SupportedChainId.MAINNET })
      act(() => result.current.onIframeReady())

      act(() => result.current.onTradeParams(tradeParams(SupportedChainId.GNOSIS_CHAIN)))
      expect(result.current.widgetTradeState?.chainId).toBe(SupportedChainId.GNOSIS_CHAIN)

      act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))
      expect(result.current.widgetTradeState?.chainId).toBe(SupportedChainId.GNOSIS_CHAIN)
    })
  })

  it('disconnects a Solana-only wallet when the widget moves to an EVM chain', async () => {
    connectSameWallet.mockResolvedValue(false)

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    // Where the widget was before the move — a drop answers a move, never a standing report.
    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))

    await act(async () => {
      result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET))
    })

    expect(disconnect).toHaveBeenCalled()
    // No wallet list from here: the host owns its own connect UI, and leaving the picker to it is
    // what keeps the integrator's side of this to a single rule.
    expect(openModal).not.toHaveBeenCalled()
  })

  it('disconnects an EVM-only wallet when the widget moves to Solana', async () => {
    connectSameWallet.mockResolvedValue(false)
    setHostWallet({ evm: true, solana: false })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))

    await act(async () => {
      result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA))
    })

    expect(disconnect).toHaveBeenCalled()
    expect(openModal).not.toHaveBeenCalled()
  })

  it('leaves the wallet alone when the widget moved back before the attempt settled', async () => {
    setHostWallet({ evm: true, solana: false })

    let settleAttempt: (carried: boolean) => void = () => void 0
    connectSameWallet.mockReturnValue(
      new Promise<boolean>((resolve) => {
        settleAttempt = resolve
      }),
    )

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))
    // Back on an EVM chain while the wallet is still thinking about the Solana prompt.
    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))

    await act(async () => {
      settleAttempt(false)
    })

    expect(disconnect).not.toHaveBeenCalled()
    expect(openModal).not.toHaveBeenCalled()
  })

  it('offers the family again to a wallet connected after the previous one was dropped', async () => {
    connectSameWallet.mockResolvedValue(false)
    setHostWallet({ evm: true, solana: false })

    const { result, rerender } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    // WDG-04: the EVM-only wallet cannot follow the widget to Solana, so it goes.
    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))
    await act(async () => {
      result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA))
    })

    expect(disconnect).toHaveBeenCalled()
    connectSameWallet.mockClear()

    // The drop lands, then a different wallet turns up on EVM while the widget stays on Solana.
    setHostWallet({ evm: false, solana: false })
    rerender()
    setHostWallet({ evm: true, solana: false })
    rerender()

    await act(async () => {
      result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA))
    })

    // "Already asked" belonged to the wallet that was dropped; this one has not been asked at all.
    expect(connectSameWallet).toHaveBeenCalledWith('solana')
  })

  it('leaves the wallet alone when the host drops out of dapp mode mid-attempt', async () => {
    setHostWallet({ evm: true, solana: false })

    let settleAttempt: (carried: boolean) => void = () => void 0
    connectSameWallet.mockReturnValue(
      new Promise<boolean>((resolve) => {
        settleAttempt = resolve
      }),
    )

    const { result, rerender } = renderHook(
      ({ mode }: { mode: WidgetMode }) => useConnectHostWalletForWidgetChain(mode),
      { initialProps: { mode: 'dapp' as WidgetMode } },
    )

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))
    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))

    // Standalone means the widget owns its own wallet, so the host has nothing left to drop.
    rerender({ mode: 'standalone' })

    await act(async () => {
      settleAttempt(false)
    })

    expect(disconnect).not.toHaveBeenCalled()
  })

  it('treats the first report after a return from standalone as an opening, not a move', async () => {
    connectSameWallet.mockResolvedValue(false)
    setHostWallet({ evm: true, solana: false })

    const { result, rerender } = renderHook(
      ({ mode }: { mode: WidgetMode }) => useConnectHostWalletForWidgetChain(mode),
      { initialProps: { mode: 'dapp' as WidgetMode } },
    )

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))

    rerender({ mode: 'standalone' })
    rerender({ mode: 'dapp' })

    // Nothing moved while the widget owned its own wallet, so the first report back is where it
    // came up — dropping the host's wallet for it would answer a move the user never made.
    await act(async () => {
      result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA))
    })

    expect(disconnect).not.toHaveBeenCalled()
  })

  it('does not prompt twice when the widget returns to a family a pending attempt was for', async () => {
    setHostWallet({ evm: true, solana: false })

    const settlers: ((carried: boolean) => void)[] = []
    connectSameWallet.mockImplementation(
      () =>
        new Promise<boolean>((resolve) => {
          settlers.push(resolve)
        }),
    )

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))
    // Back on a family the host can sign for, which clears the "already asked" marker.
    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))
    // And off to Solana again: a second attempt starts while the first is still pending.
    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))

    await act(async () => {
      settlers.forEach((settle) => settle(false))
    })

    // Both attempts are for the same namespace, so a name check would let both through and the
    // host would disconnect twice over.
    expect(disconnect).toHaveBeenCalledTimes(1)
  })

  it('keeps the wallet the host just connected while the widget is still on the other family', async () => {
    connectSameWallet.mockResolvedValue(false)
    // The widget came up on an EVM chain with nothing connected, which is where it still is.
    setHostWallet({ evm: false, solana: false })

    const { result, rerender } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))

    // The user connects a Solana-only wallet from the host's own button. The widget has not moved;
    // its next report is the same EVM chain, carried over from before the wallet existed.
    setHostWallet({ evm: false, solana: true })
    rerender()

    await act(async () => {
      result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET))
    })

    expect(disconnect).not.toHaveBeenCalled()
  })

  it('keeps a wallet that covers both families connected', async () => {
    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    await act(async () => {
      result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET))
    })

    expect(disconnect).not.toHaveBeenCalled()
  })

  it('keeps the wallet connected when the user turns the connect prompt down', async () => {
    connectSameWallet.mockRejectedValue({ code: 4001, message: 'User rejected the request' })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    await act(async () => {
      result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET))
    })

    expect(disconnect).not.toHaveBeenCalled()
  })

  it('leaves a rejected prompt alone instead of offering the wallet list', async () => {
    connectSameWallet.mockRejectedValue({ code: 4001, message: 'User rejected the request' })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))
    await Promise.resolve()

    expect(openModal).not.toHaveBeenCalled()
  })

  it('asks once per namespace however often the widget re-emits its params', async () => {
    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => {
      result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET))
      result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET))
    })
    await Promise.resolve()

    expect(connectSameWallet).toHaveBeenCalledTimes(1)
  })

  it('stays out of the way when the host already has an account for that family', () => {
    setHostWallet({ evm: true, solana: true })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))

    expect(connectSameWallet).not.toHaveBeenCalled()
  })

  it('stays out of the way when the host holds no wallet at all', () => {
    setHostWallet({ evm: false, solana: false })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))

    expect(connectSameWallet).not.toHaveBeenCalled()
    expect(openModal).not.toHaveBeenCalled()
  })

  it('stays out of the way in standalone mode, where the widget owns its own wallet', () => {
    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('standalone'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))

    expect(connectSameWallet).not.toHaveBeenCalled()
  })

  it('works the other way round, asking for Solana when only the EVM wallet is connected', async () => {
    setHostWallet({ evm: true, solana: false })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))
    await Promise.resolve()

    expect(connectSameWallet).toHaveBeenCalledWith('solana')
  })

  it('reports the tab the widget is on, so the host does not send its own back', () => {
    setHostWallet({ evm: true, solana: true })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET, UiOrderType.LIMIT)))

    expect(result.current.widgetTradeState?.tradeType).toBe(TradeType.LIMIT)
  })

  it('keeps a buy token on another chain, which is a bridge destination', () => {
    setHostWallet({ evm: true, solana: true })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() =>
      result.current.onTradeParams({
        chainId: SupportedChainId.ARBITRUM_ONE,
        orderType: UiOrderType.SWAP,
        sellToken: { chainId: SupportedChainId.ARBITRUM_ONE, address: '0xweth-arb' },
        buyToken: { chainId: SupportedChainId.MAINNET, address: '0xusdc' },
      } as OnTradeParamsPayload),
    )

    expect(result.current.widgetTradeState).toMatchObject({
      buyToken: '0xusdc',
      buyTokenChainId: SupportedChainId.MAINNET,
    })
  })

  it('drops a buy token from another chain when selling on Solana, which bridges to nothing', () => {
    setHostWallet({ evm: true, solana: true })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    // Only a report taken mid-move between families can look like this.
    act(() =>
      result.current.onTradeParams({
        chainId: SupportedChainId.SOLANA,
        orderType: UiOrderType.SWAP,
        sellToken: { chainId: SupportedChainId.SOLANA, address: 'So11111111111111111111111111111111111111112' },
        buyToken: { chainId: SupportedChainId.MAINNET, address: '0xusdc' },
      } as OnTradeParamsPayload),
    )

    expect(result.current.widgetTradeState?.buyToken).toBeUndefined()
    expect(result.current.widgetTradeState?.buyTokenChainId).toBeUndefined()
  })

  it('maps the widget TWAP tab to the only name the widget params have for it', () => {
    setHostWallet({ evm: true, solana: true })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET, UiOrderType.TWAP)))

    expect(result.current.widgetTradeState?.tradeType).toBe(TradeType.ADVANCED)
  })

  it('names no tab for the hooks store, which the widget params cannot ask for', () => {
    setHostWallet({ evm: true, solana: true })

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET, UiOrderType.HOOKS)))

    // Leaving it unset is what keeps the host's own tab where the user put it.
    expect(result.current.widgetTradeState?.tradeType).toBeUndefined()
  })

  it('makes the widget chain family the active namespace when both are connected', () => {
    setHostWallet({ evm: true, solana: true })
    ChainController.state.activeChain = 'eip155'

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))

    expect(setActiveNamespace).toHaveBeenCalledWith('solana')
    expect(connectSameWallet).not.toHaveBeenCalled()
  })

  it('makes the EVM namespace active when the widget moves back to an EVM chain', () => {
    setHostWallet({ evm: true, solana: true })
    ChainController.state.activeChain = 'solana'

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))

    expect(setActiveNamespace).toHaveBeenCalledWith('eip155')
  })

  it('leaves the active namespace alone when it already matches the widget', () => {
    setHostWallet({ evm: true, solana: true })
    ChainController.state.activeChain = 'eip155'

    const { result } = renderHook(() => useConnectHostWalletForWidgetChain('dapp'))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))

    expect(setActiveNamespace).not.toHaveBeenCalled()
  })
})

describe('useConnectHostWalletForWidgetChain after an iframe reload', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    connectSameWallet.mockResolvedValue(true)
    setHostWallet({ evm: false, solana: true })
  })

  it('ignores the chain the host left when the iframe reloads long after the first boot', () => {
    const { result, rerender } = renderHook(
      ({ hostChainId }: { hostChainId: SupportedChainId }) => useConnectHostWalletForWidgetChain('dapp', hostChainId),
      { initialProps: { hostChainId: SupportedChainId.SOLANA } },
    )
    act(() => result.current.onIframeReady())
    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))

    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.MAINNET)))
    rerender({ hostChainId: SupportedChainId.MAINNET })
    act(() => result.current.onIframeReady())
    act(() => result.current.onTradeParams(tradeParams(SupportedChainId.SOLANA)))

    expect(result.current.widgetTradeState?.chainId).toBe(SupportedChainId.MAINNET)
  })
})
