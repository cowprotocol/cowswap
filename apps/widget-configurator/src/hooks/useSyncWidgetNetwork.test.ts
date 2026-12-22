import { useConnection, useSwitchChain } from 'wagmi'

import { useAvailableChains } from '@cowprotocol/common-hooks'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { canSameWalletCoverNamespace } from '@cowprotocol/reown-utils'

import { renderHook } from '@testing-library/react'

import { useSyncWidgetNetwork } from './useSyncWidgetNetwork'

import type { WidgetTradeState } from './useConnectHostWalletForWidgetChain'

jest.mock('wagmi', () => ({
  useConnection: jest.fn(),
  useSwitchChain: jest.fn(),
}))

jest.mock('@cowprotocol/common-hooks', () => ({
  useAvailableChains: jest.fn(),
}))

jest.mock('@cowprotocol/reown-utils', () => ({
  canSameWalletCoverNamespace: jest.fn(() => false),
}))

const mockedUseConnection = jest.mocked(useConnection)
const mockedUseSwitchChain = jest.mocked(useSwitchChain)
const mockedUseAvailableChains = jest.mocked(useAvailableChains)
const mockedCanSameWalletCoverNamespace = jest.mocked(canSameWalletCoverNamespace)

const UNSUPPORTED_WALLET_CHAIN_ID = 999

/** The hook takes what the widget reported; these specs only vary its chain. */
function asWidgetState(chainId: SupportedChainId | undefined): { chainId: SupportedChainId } | undefined {
  return chainId === undefined ? undefined : { chainId }
}

describe('useSyncWidgetNetwork', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    mockedUseSwitchChain.mockReturnValue({ mutate: jest.fn() } as unknown as ReturnType<typeof useSwitchChain>)
    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.GNOSIS_CHAIN])
    mockedCanSameWalletCoverNamespace.mockReturnValue(false)
  })

  it('does not mutate configurator chainId when wallet is on an unsupported chain', () => {
    const setNetworkControlState = jest.fn()

    mockedUseConnection.mockReturnValue({
      chainId: UNSUPPORTED_WALLET_CHAIN_ID,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    renderHook(() => useSyncWidgetNetwork(SupportedChainId.MAINNET, setNetworkControlState, 'dapp', false))

    expect(setNetworkControlState).not.toHaveBeenCalled()
  })

  it('syncs configurator chainId when wallet is on a supported chain', () => {
    const setNetworkControlState = jest.fn()

    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.GNOSIS_CHAIN,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    renderHook(() => useSyncWidgetNetwork(SupportedChainId.MAINNET, setNetworkControlState, 'dapp', false))

    expect(setNetworkControlState).toHaveBeenCalledWith(SupportedChainId.GNOSIS_CHAIN)
  })
  it('does not sync configurator chainId to the wallet chain in standalone mode', () => {
    const setNetworkControlState = jest.fn()

    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.GNOSIS_CHAIN,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    renderHook(() => useSyncWidgetNetwork(SupportedChainId.MAINNET, setNetworkControlState, 'standalone', false))

    expect(setNetworkControlState).not.toHaveBeenCalled()
  })
  it('falls back to Mainnet when Solana is selected in standalone mode, ignoring the wallet chain', () => {
    const setNetworkControlState = jest.fn()

    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.GNOSIS_CHAIN,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    renderHook(() => useSyncWidgetNetwork(SupportedChainId.SOLANA, setNetworkControlState, 'standalone', false))

    expect(setNetworkControlState).toHaveBeenLastCalledWith(SupportedChainId.MAINNET)
  })

  it('falls back to Mainnet when Solana is selected in dapp mode without a wallet', () => {
    const setNetworkControlState = jest.fn()

    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    renderHook(() => useSyncWidgetNetwork(SupportedChainId.SOLANA, setNetworkControlState, 'dapp', false))

    expect(setNetworkControlState).toHaveBeenLastCalledWith(SupportedChainId.MAINNET)
  })

  it('falls back to the wallet chain and does not request a switch when Solana is selected in dapp mode', () => {
    const setNetworkControlState = jest.fn()
    const switchChain = jest.fn()

    mockedUseSwitchChain.mockReturnValue({ mutate: switchChain } as unknown as ReturnType<typeof useSwitchChain>)
    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.GNOSIS_CHAIN,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    renderHook(() => useSyncWidgetNetwork(SupportedChainId.SOLANA, setNetworkControlState, 'dapp', false))

    expect(setNetworkControlState).toHaveBeenLastCalledWith(SupportedChainId.GNOSIS_CHAIN)
    expect(switchChain).not.toHaveBeenCalled()
  })

  it('selects Solana when the host connects a Solana wallet in dapp mode', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const { rerender } = renderHook(
      ({ solanaAddress }: { solanaAddress: string | null }) =>
        useSyncWidgetNetwork(SupportedChainId.MAINNET, setNetworkControlState, 'dapp', true, solanaAddress),
      { initialProps: { solanaAddress: null } },
    )

    expect(setNetworkControlState).not.toHaveBeenCalled()

    rerender({ solanaAddress: 'So1anaAddress' })

    expect(setNetworkControlState).toHaveBeenCalledWith(SupportedChainId.SOLANA)
  })

  it('does not select Solana for a connected host wallet in standalone mode', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const { rerender } = renderHook(
      ({ solanaAddress }: { solanaAddress: string | null }) =>
        useSyncWidgetNetwork(SupportedChainId.MAINNET, setNetworkControlState, 'standalone', true, solanaAddress),
      { initialProps: { solanaAddress: null } },
    )

    rerender({ solanaAddress: 'So1anaAddress' })

    expect(setNetworkControlState).not.toHaveBeenCalled()
  })

  it('does not pull the selection back to Solana while the host wallet stays connected', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const { rerender } = renderHook(
      ({ chainId }: { chainId: SupportedChainId }) =>
        useSyncWidgetNetwork(chainId, setNetworkControlState, 'dapp', true, 'So1anaAddress'),
      { initialProps: { chainId: SupportedChainId.SOLANA } },
    )

    setNetworkControlState.mockClear()

    rerender({ chainId: SupportedChainId.MAINNET })

    expect(setNetworkControlState).not.toHaveBeenCalled()
  })

  it('moves off Solana when the host takes its Solana wallet back', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([
      SupportedChainId.MAINNET,
      SupportedChainId.GNOSIS_CHAIN,
      SupportedChainId.SOLANA,
    ])
    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.GNOSIS_CHAIN,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    const { rerender } = renderHook(
      ({ solanaAddress }: { solanaAddress: string | null }) =>
        useSyncWidgetNetwork(SupportedChainId.SOLANA, setNetworkControlState, 'dapp', true, solanaAddress),
      { initialProps: { solanaAddress: 'So1anaAddress' } },
    )

    setNetworkControlState.mockClear()

    rerender({ solanaAddress: null })

    expect(setNetworkControlState).toHaveBeenCalledWith(SupportedChainId.GNOSIS_CHAIN)
  })

  it('keeps Solana selected in standalone mode once the partner enabled it', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([
      SupportedChainId.MAINNET,
      SupportedChainId.GNOSIS_CHAIN,
      SupportedChainId.SOLANA,
    ])
    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.GNOSIS_CHAIN,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    renderHook(() => useSyncWidgetNetwork(SupportedChainId.SOLANA, setNetworkControlState, 'standalone', true))

    expect(setNetworkControlState).not.toHaveBeenCalled()
  })

  it('does not re-assert the widget chain when the host moves the network itself', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const { rerender } = renderHook(
      ({ chainId, widgetChainId }: { chainId: SupportedChainId; widgetChainId?: SupportedChainId }) =>
        useSyncWidgetNetwork(
          chainId,
          setNetworkControlState,
          'dapp',
          true,
          'So1anaAddress',
          asWidgetState(widgetChainId),
        ),
      { initialProps: { chainId: SupportedChainId.MAINNET, widgetChainId: undefined } },
    )

    rerender({ chainId: SupportedChainId.MAINNET, widgetChainId: SupportedChainId.MAINNET })

    setNetworkControlState.mockClear()

    rerender({ chainId: SupportedChainId.SOLANA, widgetChainId: SupportedChainId.MAINNET })

    expect(setNetworkControlState).not.toHaveBeenCalled()
  })

  it('follows the widget when it moves itself to another chain', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const { rerender } = renderHook(
      ({ widgetChainId }: { widgetChainId?: SupportedChainId }) =>
        useSyncWidgetNetwork(
          SupportedChainId.SOLANA,
          setNetworkControlState,
          'dapp',
          true,
          'So1anaAddress',
          asWidgetState(widgetChainId),
        ),
      { initialProps: { widgetChainId: SupportedChainId.SOLANA as SupportedChainId | undefined } },
    )

    setNetworkControlState.mockClear()

    rerender({ widgetChainId: SupportedChainId.MAINNET })

    expect(setNetworkControlState).toHaveBeenCalledWith(SupportedChainId.MAINNET, expect.anything())
  })

  it('mirrors a token the widget picked without leaving the chain, but not its opening report', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const opened = { chainId: SupportedChainId.MAINNET, sellToken: '0xWETH', buyToken: '0xUSDC' }
    const picked = { chainId: SupportedChainId.MAINNET, sellToken: '0xCOW', buyToken: '0xUSDC' }

    const { rerender } = renderHook(
      ({ widgetTradeState }: { widgetTradeState: typeof opened }) =>
        useSyncWidgetNetwork(SupportedChainId.MAINNET, setNetworkControlState, 'dapp', true, undefined, {
          ...widgetTradeState,
        }),
      { initialProps: { widgetTradeState: opened } },
    )

    // The widget's first report is not a pick: adopting it would let its defaults overwrite the
    // pair the configurator was already set up with.
    expect(setNetworkControlState).not.toHaveBeenCalled()

    rerender({ widgetTradeState: picked })

    expect(setNetworkControlState).toHaveBeenCalledWith(SupportedChainId.MAINNET, picked)
  })

  it('stays on Solana when the widget moves there and the host has no Solana wallet yet', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.MAINNET,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    const { rerender } = renderHook(
      ({ chainId, widgetChainId }: { chainId: SupportedChainId; widgetChainId?: SupportedChainId }) =>
        useSyncWidgetNetwork(chainId, setNetworkControlState, 'dapp', true, null, asWidgetState(widgetChainId)),
      { initialProps: { chainId: SupportedChainId.MAINNET, widgetChainId: SupportedChainId.MAINNET } },
    )

    setNetworkControlState.mockClear()

    rerender({ chainId: SupportedChainId.MAINNET, widgetChainId: SupportedChainId.SOLANA })
    rerender({ chainId: SupportedChainId.SOLANA, widgetChainId: SupportedChainId.SOLANA })

    expect(setNetworkControlState).not.toHaveBeenCalledWith(SupportedChainId.MAINNET)
  })

  it('leaves a Solana pick the user just made alone, even before the widget reports it', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.MAINNET,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    const { rerender } = renderHook(
      ({ chainId }: { chainId: SupportedChainId }) =>
        useSyncWidgetNetwork(chainId, setNetworkControlState, 'dapp', true, null, {
          // The widget's report lags a pick made in the network control, so it still names the
          // chain the user just left. That lag is not a reason to take the pick back.
          chainId: SupportedChainId.MAINNET,
        }),
      { initialProps: { chainId: SupportedChainId.MAINNET } },
    )

    setNetworkControlState.mockClear()

    rerender({ chainId: SupportedChainId.SOLANA })

    expect(setNetworkControlState).not.toHaveBeenCalled()
  })

  it('still follows a chain the widget named before the chain list had it', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const { rerender } = renderHook(
      ({ widgetChainId }: { widgetChainId?: SupportedChainId }) =>
        useSyncWidgetNetwork(
          SupportedChainId.MAINNET,
          setNetworkControlState,
          'dapp',
          true,
          'So1anaAddress',
          asWidgetState(widgetChainId),
        ),
      { initialProps: { widgetChainId: undefined as SupportedChainId | undefined } },
    )

    // Where the widget came up, which is the chain the host sent it.
    rerender({ widgetChainId: SupportedChainId.MAINNET })
    rerender({ widgetChainId: SupportedChainId.SOLANA })

    expect(setNetworkControlState).not.toHaveBeenCalled()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    rerender({ widgetChainId: SupportedChainId.SOLANA })

    expect(setNetworkControlState).toHaveBeenCalledWith(SupportedChainId.SOLANA, expect.anything())
  })

  it('hands over the tokens the widget reported, not the new chain defaults', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const widgetState = {
      chainId: SupportedChainId.MAINNET,
      sellToken: '0xDEf1CA1fb7FBcDC777520aa7f396b4E015F497aB',
      buyToken: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    }

    const { rerender } = renderHook(
      ({ widget }: { widget?: typeof widgetState }) =>
        useSyncWidgetNetwork(SupportedChainId.SOLANA, setNetworkControlState, 'dapp', true, 'So1anaAddress', widget),
      { initialProps: { widget: undefined as typeof widgetState | undefined } },
    )

    // The widget comes up on the chain the host sent it, then the user picks a token on another one.
    rerender({ widget: { ...widgetState, chainId: SupportedChainId.SOLANA } })
    rerender({ widget: widgetState })

    expect(setNetworkControlState).toHaveBeenCalledWith(
      SupportedChainId.MAINNET,
      expect.objectContaining({ sellToken: widgetState.sellToken, buyToken: widgetState.buyToken }),
    )
  })
})

describe('useSyncWidgetNetwork, while the host is moving the widget itself', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    mockedUseSwitchChain.mockReturnValue({ mutate: jest.fn() } as unknown as ReturnType<typeof useSwitchChain>)
  })

  it('does not write the opening snapshot back when only the chain list changes', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    // One object for as long as the widget keeps reporting the same thing, which is what the real
    // hook hands over.
    const widget = { chainId: SupportedChainId.MAINNET, sellToken: '0xsell', buyToken: '0xbuy' }

    const { rerender } = renderHook(
      () => useSyncWidgetNetwork(SupportedChainId.MAINNET, setNetworkControlState, 'dapp', true, null, widget),
      {},
    )

    // Something the widget had no part in: the user turns Solana on, so the chain list changes and
    // the effect runs again over the report the widget came up with.
    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    rerender()

    mockedUseAvailableChains.mockReturnValue([
      SupportedChainId.MAINNET,
      SupportedChainId.SOLANA,
      SupportedChainId.ARBITRUM_ONE,
    ])
    rerender()

    // The widget has said nothing new, so there is nothing to adopt — and writing it back would
    // overwrite whatever the host has edited meanwhile.
    expect(setNetworkControlState).not.toHaveBeenCalled()
  })

  it('ignores a Solana address that arrives from a carry the widget has already left', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    // The EVM wallet the carry was started from.
    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.MAINNET,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    const { rerender } = renderHook(
      ({ solanaAddress }: { solanaAddress: string | null }) =>
        useSyncWidgetNetwork(
          SupportedChainId.MAINNET,
          setNetworkControlState,
          'dapp',
          true,
          solanaAddress,
          asWidgetState(SupportedChainId.MAINNET),
        ),
      { initialProps: { solanaAddress: null as string | null } },
    )

    // The carry finishes after the widget is back on Mainnet.
    rerender({ solanaAddress: 'So1anaAddress' })

    expect(setNetworkControlState).not.toHaveBeenCalledWith(SupportedChainId.SOLANA)
  })

  it('still follows a wallet the user connects through the host while the widget shows an EVM chain', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    // Nothing in the other family, so no carry could have produced this address.
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const { rerender } = renderHook(
      ({ solanaAddress }: { solanaAddress: string | null }) =>
        useSyncWidgetNetwork(
          SupportedChainId.MAINNET,
          setNetworkControlState,
          'dapp',
          true,
          solanaAddress,
          asWidgetState(SupportedChainId.MAINNET),
        ),
      { initialProps: { solanaAddress: null as string | null } },
    )

    rerender({ solanaAddress: 'So1anaAddress' })

    expect(setNetworkControlState).toHaveBeenCalledWith(SupportedChainId.SOLANA)
  })

  it('deliberately stays put when the user connects a second, Solana wallet next to a connected EVM one', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({
      chainId: SupportedChainId.MAINNET,
      isConnected: true,
    } as unknown as ReturnType<typeof useConnection>)

    const { rerender } = renderHook(
      ({ solanaAddress }: { solanaAddress: string | null }) =>
        useSyncWidgetNetwork(
          SupportedChainId.MAINNET,
          setNetworkControlState,
          'dapp',
          true,
          solanaAddress,
          asWidgetState(SupportedChainId.MAINNET),
        ),
      { initialProps: { solanaAddress: null as string | null } },
    )

    // The hook cannot tell this from a stale carry, so the user picks Solana themselves.
    rerender({ solanaAddress: 'So1anaAddress' })

    expect(setNetworkControlState).not.toHaveBeenCalledWith(SupportedChainId.SOLANA)
  })

  it('adopts a bridge destination picked on the buy side, chain and all', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.ARBITRUM_ONE])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    // The widget reports the sell chain, so a buy token on another one is a bridge destination.
    const opening: WidgetTradeState = { chainId: SupportedChainId.MAINNET, sellToken: '0xweth', buyToken: '0xusdc' }
    const bridging: WidgetTradeState = {
      chainId: SupportedChainId.MAINNET,
      sellToken: '0xweth',
      buyToken: '0xusdc-arb',
      buyTokenChainId: SupportedChainId.ARBITRUM_ONE,
    }

    const { rerender } = renderHook(
      ({ widget }: { widget: WidgetTradeState }) =>
        useSyncWidgetNetwork(SupportedChainId.MAINNET, setNetworkControlState, 'dapp', true, null, widget),
      { initialProps: { widget: opening } },
    )

    rerender({ widget: bridging })

    expect(setNetworkControlState).toHaveBeenLastCalledWith(SupportedChainId.MAINNET, bridging)
  })

  it('keeps the bridge destination when the user moves only the sell side to another chain', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.ARBITRUM_ONE])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    const opening: WidgetTradeState = { chainId: SupportedChainId.MAINNET, sellToken: '0xweth', buyToken: '0xusdc' }
    // The widget keeps Ethereum USDC on the buy side, which turns the pair into a bridge from Arbitrum.
    const sellMoved: WidgetTradeState = {
      chainId: SupportedChainId.ARBITRUM_ONE,
      sellToken: '0xweth-arb',
      buyToken: '0xusdc',
      buyTokenChainId: SupportedChainId.MAINNET,
    }

    const { rerender } = renderHook(
      ({ widget }: { widget: WidgetTradeState }) =>
        useSyncWidgetNetwork(SupportedChainId.MAINNET, setNetworkControlState, 'dapp', true, null, widget),
      { initialProps: { widget: opening } },
    )

    rerender({ widget: sellMoved })

    // Handed over whole: a pair without its destination chain is read entirely on Arbitrum.
    expect(setNetworkControlState).toHaveBeenLastCalledWith(SupportedChainId.ARBITRUM_ONE, sellMoved)
  })

  it('leaves a chain the host has just chosen alone when the widget is still reporting the old one', () => {
    const setNetworkControlState = jest.fn()

    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)

    // The host has moved itself to Solana — a wallet connecting is what does this — while the widget
    // is still booting on the chain it was handed before that.
    const { rerender } = renderHook(
      ({ widgetChainId }: { widgetChainId?: SupportedChainId }) =>
        useSyncWidgetNetwork(
          SupportedChainId.SOLANA,
          setNetworkControlState,
          'dapp',
          true,
          'So1anaAddress',
          asWidgetState(widgetChainId),
        ),
      { initialProps: { widgetChainId: undefined as SupportedChainId | undefined } },
    )

    rerender({ widgetChainId: SupportedChainId.MAINNET })

    // Handing that back would undo the host's own pick before it has even reached the iframe.
    expect(setNetworkControlState).not.toHaveBeenCalled()
  })
})

describe('useSyncWidgetNetwork, when a wallet arrives for the other chain family', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    mockedUseSwitchChain.mockReturnValue({ mutate: jest.fn() } as unknown as ReturnType<typeof useSwitchChain>)
    mockedUseAvailableChains.mockReturnValue([
      SupportedChainId.MAINNET,
      SupportedChainId.GNOSIS_CHAIN,
      SupportedChainId.SOLANA,
    ])
    mockedCanSameWalletCoverNamespace.mockReturnValue(false)
  })

  /** The host sits on Solana, where the widget already is, and an EVM wallet turns up. */
  function connectEvmWallet(
    setNetworkControlState: jest.Mock,
    solanaAddress: string | null,
    walletChainId: SupportedChainId = SupportedChainId.GNOSIS_CHAIN,
  ): void {
    const { rerender } = renderHook(
      ({ evm }: { evm: boolean }) => {
        mockedUseConnection.mockReturnValue({
          chainId: evm ? walletChainId : undefined,
          isConnected: evm,
        } as unknown as ReturnType<typeof useConnection>)

        return useSyncWidgetNetwork(
          SupportedChainId.SOLANA,
          setNetworkControlState,
          'dapp',
          true,
          solanaAddress,
          asWidgetState(SupportedChainId.SOLANA),
        )
      },
      { initialProps: { evm: false } },
    )

    rerender({ evm: true })
  }

  it('moves the widget to the wallet chain when an EVM-only wallet connects while it sits on Solana', () => {
    const setNetworkControlState = jest.fn()

    connectEvmWallet(setNetworkControlState, null)

    // The last word, not merely one of them: the token snapshot that follows in the same render
    // used to put the host straight back on Solana, and a "was called with" check never saw it.
    expect(setNetworkControlState).toHaveBeenLastCalledWith(SupportedChainId.GNOSIS_CHAIN)
  })

  it('falls back to Mainnet when the arriving wallet sits on a chain this app does not offer', () => {
    const setNetworkControlState = jest.fn()

    connectEvmWallet(setNetworkControlState, null, SupportedChainId.SEPOLIA)

    // The connect is the only edge this hook gets, so returning empty-handed would strand the widget
    // on Solana with nothing to sign there.
    expect(setNetworkControlState).toHaveBeenLastCalledWith(SupportedChainId.MAINNET)
  })

  it('leaves the widget on Solana when the wallet covers it too', () => {
    mockedCanSameWalletCoverNamespace.mockReturnValue(true)

    const setNetworkControlState = jest.fn()

    connectEvmWallet(setNetworkControlState, null)

    // Carrying that wallet into Solana is `useConnectHostWalletForWidgetChain`'s job, and it keeps
    // the chain the user is on.
    expect(setNetworkControlState).not.toHaveBeenCalledWith(SupportedChainId.GNOSIS_CHAIN)
  })

  it('leaves the widget on Solana when the host already holds a Solana account', () => {
    const setNetworkControlState = jest.fn()

    connectEvmWallet(setNetworkControlState, 'So1anaAddress')

    expect(setNetworkControlState).not.toHaveBeenCalledWith(SupportedChainId.GNOSIS_CHAIN)
  })
})

describe('useSyncWidgetNetwork, with no Solana wallet to lend', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    mockedUseSwitchChain.mockReturnValue({ mutate: jest.fn() } as unknown as ReturnType<typeof useSwitchChain>)
    mockedUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.SOLANA])
    mockedUseConnection.mockReturnValue({ chainId: undefined, isConnected: false } as unknown as ReturnType<
      typeof useConnection
    >)
  })

  it('drops a Solana chain left over from a previous session', () => {
    const setNetworkControlState = jest.fn()

    renderHook(() => useSyncWidgetNetwork(SupportedChainId.SOLANA, setNetworkControlState, 'dapp', true, null))

    expect(setNetworkControlState).toHaveBeenCalledWith(SupportedChainId.MAINNET)
  })

  it('keeps a Solana chain the user picks before the widget has reported anything', () => {
    const setNetworkControlState = jest.fn()

    // Mounted where the session left off, then moved to Solana through the network control — which
    // stays enabled while the iframe is still quiet, so the pick can land before the first report.
    const { rerender } = renderHook(
      ({ chainId }: { chainId: SupportedChainId }) =>
        useSyncWidgetNetwork(chainId, setNetworkControlState, 'dapp', true, null),
      { initialProps: { chainId: SupportedChainId.MAINNET } },
    )

    rerender({ chainId: SupportedChainId.SOLANA })

    // Taking it back answers a request the user has only just made, before they have even been
    // offered a wallet for it.
    expect(setNetworkControlState).not.toHaveBeenCalled()
  })
})
