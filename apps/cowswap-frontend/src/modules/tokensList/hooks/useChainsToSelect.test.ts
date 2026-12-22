import { TokenWithLogo } from '@cowprotocol/common-const'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { useWalletInfo, WalletInfo } from '@cowprotocol/wallet'

import { renderHook } from '@testing-library/react'
import { useInjectedWidgetParams } from 'entities/injectedWidget'

import { Field } from 'legacy/state/types'

import { TradeType } from 'common/modules/tradeNavigation'

import { useChainsToSelect, createInputChainsState, createOutputChainsState } from './useChainsToSelect'
import { useSelectTokenWidgetState } from './useSelectTokenWidgetState'

import { DEFAULT_SELECT_TOKEN_WIDGET_STATE } from '../state/selectTokenWidgetAtom'
import { createChainInfoForTests } from '../test-utils/createChainInfoForTests'

// Default routes availability for tests (no unavailable routes, not loading)
const DEFAULT_ROUTES_AVAILABILITY = {
  unavailableChainIds: new Set<number>(),
  loadingChainIds: new Set<number>(),
  isLoading: false,
}

jest.mock('@cowprotocol/wallet', () => ({
  ...jest.requireActual('@cowprotocol/wallet'),
  useWalletInfo: jest.fn(),
  isNetworkSwitchUnsupportedAtom: jest.requireActual('jotai').atom(false),
}))

jest.mock('@cowprotocol/common-hooks', () => ({
  ...jest.requireActual('@cowprotocol/common-hooks'),
  useIsBridgingEnabled: jest.fn(),
  useAvailableChains: jest.fn(),
}))

jest.mock('entities/bridgeProvider', () => ({
  ...jest.requireActual('entities/bridgeProvider'),
  useBridgeSupportedNetworks: jest.fn(),
  useRoutesAvailability: jest.fn(),
}))

jest.mock('./useSelectTokenWidgetState', () => ({
  ...jest.requireActual('./useSelectTokenWidgetState'),
  useSelectTokenWidgetState: jest.fn(),
}))

jest.mock('entities/injectedWidget', () => ({
  ...jest.requireActual('entities/injectedWidget'),
  useInjectedWidgetParams: jest.fn(() => ({})),
}))

const mockUseWalletInfo = useWalletInfo as jest.MockedFunction<typeof useWalletInfo>
const mockUseSelectTokenWidgetState = useSelectTokenWidgetState as jest.MockedFunction<typeof useSelectTokenWidgetState>
const mockUseInjectedWidgetParams = useInjectedWidgetParams as jest.MockedFunction<typeof useInjectedWidgetParams>

const { useIsBridgingEnabled, useAvailableChains } = require('@cowprotocol/common-hooks')
const mockUseIsBridgingEnabled = useIsBridgingEnabled as jest.MockedFunction<typeof useIsBridgingEnabled>
const mockUseAvailableChains = useAvailableChains as jest.MockedFunction<typeof useAvailableChains>

const { useBridgeSupportedNetworks, useRoutesAvailability } = require('entities/bridgeProvider')
const mockUseBridgeSupportedNetworks = useBridgeSupportedNetworks as jest.MockedFunction<
  typeof useBridgeSupportedNetworks
>
const mockUseRoutesAvailability = useRoutesAvailability as jest.MockedFunction<typeof useRoutesAvailability>

type WidgetState = ReturnType<typeof useSelectTokenWidgetState>
const createWidgetState = (override: Partial<typeof DEFAULT_SELECT_TOKEN_WIDGET_STATE>): WidgetState => {
  return {
    ...DEFAULT_SELECT_TOKEN_WIDGET_STATE,
    ...override,
  }
}

describe('useChainsToSelect state builders', () => {
  it('sorts sell-side chains using the canonical order', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.AVALANCHE),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.MAINNET),
    ]

    const state = createInputChainsState(SupportedChainId.BASE, supportedChains)

    expect((state.chains ?? []).map((chain) => chain.id)).toEqual([
      SupportedChainId.MAINNET,
      SupportedChainId.BASE,
      SupportedChainId.AVALANCHE,
    ])
  })

  it('sorts BUY chains using the canonical order and returns all supportedChains', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.AVALANCHE),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.ARBITRUM_ONE),
      createChainInfoForTests(SupportedChainId.MAINNET),
    ]
    const bridgeChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.BASE,
      chainId: SupportedChainId.MAINNET,
      currentChainInfo: createChainInfoForTests(SupportedChainId.MAINNET),
      bridgeSupportedNetworks: bridgeChains,
      supportedChains,
      isLoading: false,
      routesAvailability: DEFAULT_ROUTES_AVAILABILITY,
    })

    // Should return all supportedChains, sorted by canonical order
    expect((state.chains ?? []).map((chain) => chain.id)).toEqual([
      SupportedChainId.MAINNET,
      SupportedChainId.BASE,
      SupportedChainId.ARBITRUM_ONE,
      SupportedChainId.AVALANCHE,
    ])
  })

  it('disables chains not in bridge destinations when source is bridge-supported', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.ARBITRUM_ONE),
      createChainInfoForTests(SupportedChainId.AVALANCHE),
    ]
    const bridgeChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.BASE,
      chainId: SupportedChainId.MAINNET,
      currentChainInfo: createChainInfoForTests(SupportedChainId.MAINNET),
      bridgeSupportedNetworks: bridgeChains,
      supportedChains,
      isLoading: false,
      routesAvailability: DEFAULT_ROUTES_AVAILABILITY,
    })

    // Source (Mainnet) and Base are bridge-supported, others should be disabled
    expect(state.disabledChainIds?.has(SupportedChainId.MAINNET)).toBeFalsy()
    expect(state.disabledChainIds?.has(SupportedChainId.BASE)).toBeFalsy()
    expect(state.disabledChainIds?.has(SupportedChainId.ARBITRUM_ONE)).toBe(true)
    expect(state.disabledChainIds?.has(SupportedChainId.AVALANCHE)).toBe(true)
  })

  it('disables all chains except source when source chain is not bridge-supported', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.PLASMA),
      createChainInfoForTests(SupportedChainId.ARBITRUM_ONE),
    ]
    const bridgeChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.ARBITRUM_ONE),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.BASE,
      chainId: SupportedChainId.PLASMA, // Not in bridge destinations
      currentChainInfo: createChainInfoForTests(SupportedChainId.PLASMA),
      bridgeSupportedNetworks: bridgeChains,
      supportedChains,
      isLoading: false,
      routesAvailability: DEFAULT_ROUTES_AVAILABILITY,
    })

    // When the source chain isn't bridge-supported, all other chains should be disabled
    expect(state.disabledChainIds?.has(SupportedChainId.PLASMA)).toBeFalsy()
    expect(state.disabledChainIds?.has(SupportedChainId.MAINNET)).toBe(true)
    expect(state.disabledChainIds?.has(SupportedChainId.BASE)).toBe(true)
    expect(state.disabledChainIds?.has(SupportedChainId.ARBITRUM_ONE)).toBe(true)
    // And we should default to the source since the selected target is disabled
    expect(state.defaultChainId).toBe(SupportedChainId.PLASMA)
  })

  it('disables all chains except source when source is Solana (bridge-only destination, no bridging out)', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.SOLANA),
    ]
    // Solana IS a bridge-supported network (you can bridge *to* it), unlike Sepolia
    const bridgeChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.SOLANA),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.BASE,
      chainId: SupportedChainId.SOLANA, // Source is Solana
      currentChainInfo: createChainInfoForTests(SupportedChainId.SOLANA),
      bridgeSupportedNetworks: bridgeChains,
      supportedChains,
      isLoading: false,
      routesAvailability: DEFAULT_ROUTES_AVAILABILITY,
    })

    // Even though Solana is in the bridge networks, it can't be a bridge *source*,
    // so every other chain is disabled and only Solana remains selectable.
    expect(state.disabledChainIds?.has(SupportedChainId.SOLANA)).toBeFalsy()
    expect(state.disabledChainIds?.has(SupportedChainId.MAINNET)).toBe(true)
    expect(state.disabledChainIds?.has(SupportedChainId.BASE)).toBe(true)
    // Default falls back to the source since the selected target is disabled
    expect(state.defaultChainId).toBe(SupportedChainId.SOLANA)
  })

  it('disables all chains except source when routes are unavailable from the source', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.ARBITRUM_ONE),
      createChainInfoForTests(SupportedChainId.SEPOLIA),
    ]
    const bridgeChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.ARBITRUM_ONE),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.BASE,
      chainId: SupportedChainId.SEPOLIA, // Sepolia not in bridge destinations
      currentChainInfo: createChainInfoForTests(SupportedChainId.SEPOLIA),
      bridgeSupportedNetworks: bridgeChains,
      supportedChains,
      isLoading: false,
      routesAvailability: {
        unavailableChainIds: new Set([SupportedChainId.MAINNET, SupportedChainId.ARBITRUM_ONE]),
        loadingChainIds: new Set<number>(),
        isLoading: false,
      },
    })

    // Default to source chain when the selected target isn't available
    expect(state.defaultChainId).toBe(SupportedChainId.SEPOLIA)
    // Should return all supportedChains
    expect(state.chains?.map((chain) => chain.id)).toEqual([
      SupportedChainId.MAINNET,
      SupportedChainId.ARBITRUM_ONE,
      SupportedChainId.SEPOLIA,
    ])
    // All chains except source should be disabled
    expect(state.disabledChainIds?.has(SupportedChainId.MAINNET)).toBe(true)
    expect(state.disabledChainIds?.has(SupportedChainId.ARBITRUM_ONE)).toBe(true)
    expect(state.disabledChainIds?.has(SupportedChainId.SEPOLIA)).toBeFalsy()
  })

  it('falls back to source when selected target is disabled', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.AVALANCHE),
    ]
    const bridgeChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.AVALANCHE, // Not in bridge destinations
      chainId: SupportedChainId.MAINNET,
      currentChainInfo: createChainInfoForTests(SupportedChainId.MAINNET),
      bridgeSupportedNetworks: bridgeChains,
      supportedChains,
      isLoading: false,
      routesAvailability: DEFAULT_ROUTES_AVAILABILITY,
    })

    // Avalanche is disabled, so should fallback to source (Mainnet)
    expect(state.defaultChainId).toBe(SupportedChainId.MAINNET)
  })

  it('does not apply disabled state while loading bridge data', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.GNOSIS_CHAIN),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.BASE,
      chainId: SupportedChainId.MAINNET,
      currentChainInfo: createChainInfoForTests(SupportedChainId.MAINNET),
      bridgeSupportedNetworks: undefined,
      supportedChains,
      isLoading: true, // Still loading
      routesAvailability: DEFAULT_ROUTES_AVAILABILITY,
    })

    // Should render all supportedChains
    expect(state.chains?.length).toBe(3)
    // No chains should be disabled while loading
    expect(state.disabledChainIds).toBeUndefined()
    // Selected target should be valid since nothing is disabled
    expect(state.defaultChainId).toBe(SupportedChainId.BASE)
  })

  it('disables all except source when bridge data fails to load', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.GNOSIS_CHAIN),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.BASE,
      chainId: SupportedChainId.MAINNET,
      currentChainInfo: createChainInfoForTests(SupportedChainId.MAINNET),
      bridgeSupportedNetworks: undefined,
      supportedChains,
      isLoading: false, // Finished loading, but no data
      routesAvailability: DEFAULT_ROUTES_AVAILABILITY,
    })

    // Should render all supportedChains
    expect(state.chains?.length).toBe(3)
    // All chains except source should be disabled when bridge data failed
    expect(state.disabledChainIds?.has(SupportedChainId.MAINNET)).toBeFalsy()
    expect(state.disabledChainIds?.has(SupportedChainId.BASE)).toBe(true)
    expect(state.disabledChainIds?.has(SupportedChainId.GNOSIS_CHAIN)).toBe(true)
    // Default should fallback to source since selected target is disabled
    expect(state.defaultChainId).toBe(SupportedChainId.MAINNET)
  })

  it('injects current chain when not in supportedChains (feature-flagged chain)', () => {
    // Simulate a scenario where wallet is on a feature-flagged chain not in supportedChains
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
    ]
    const bridgeChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.BASE,
      chainId: SupportedChainId.GNOSIS_CHAIN, // Not in supportedChains
      currentChainInfo: createChainInfoForTests(SupportedChainId.GNOSIS_CHAIN),
      bridgeSupportedNetworks: bridgeChains,
      supportedChains,
      isLoading: false,
      routesAvailability: DEFAULT_ROUTES_AVAILABILITY,
    })

    // Current chain should be injected into the list
    expect(state.chains?.some((c) => c.id === SupportedChainId.GNOSIS_CHAIN)).toBe(true)
    // Should have 3 chains: Mainnet, Base, and injected Gnosis
    expect(state.chains?.length).toBe(3)
  })

  it('lists only the allowed sell chains and falls back to an allowed one', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.BNB),
    ]

    const state = createInputChainsState(SupportedChainId.BASE, supportedChains, [SupportedChainId.BNB])

    expect(state.chains?.map((c) => c.id)).toEqual([SupportedChainId.BNB])
    expect(state.defaultChainId).toBe(SupportedChainId.BNB)
  })

  it('keeps the selected sell chain when it is allowed', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
    ]

    const state = createInputChainsState(SupportedChainId.BASE, supportedChains, [
      SupportedChainId.MAINNET,
      SupportedChainId.BASE,
    ])

    expect(state.defaultChainId).toBe(SupportedChainId.BASE)
  })

  it('lists only the allowed chains and falls back to an allowed one', () => {
    const supportedChains = [
      createChainInfoForTests(SupportedChainId.MAINNET),
      createChainInfoForTests(SupportedChainId.BASE),
      createChainInfoForTests(SupportedChainId.ARBITRUM_ONE),
      createChainInfoForTests(SupportedChainId.BNB),
    ]

    const state = createOutputChainsState({
      selectedTargetChainId: SupportedChainId.BASE,
      chainId: SupportedChainId.GNOSIS_CHAIN,
      currentChainInfo: createChainInfoForTests(SupportedChainId.GNOSIS_CHAIN),
      bridgeSupportedNetworks: supportedChains,
      supportedChains,
      isLoading: false,
      routesAvailability: DEFAULT_ROUTES_AVAILABILITY,
      allowedChainIds: [SupportedChainId.BNB, SupportedChainId.ARBITRUM_ONE],
    })

    expect(state.chains?.map((c) => c.id)).toEqual([SupportedChainId.BNB, SupportedChainId.ARBITRUM_ONE])
    expect(state.defaultChainId).toBe(SupportedChainId.BNB)
  })
})

describe('useChainsToSelect hook', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseWalletInfo.mockReturnValue({ chainId: SupportedChainId.MAINNET } as WalletInfo)
    mockUseIsBridgingEnabled.mockReturnValue(true)
    mockUseAvailableChains.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.GNOSIS_CHAIN])
    mockUseBridgeSupportedNetworks.mockReturnValue({
      data: [createChainInfoForTests(SupportedChainId.GNOSIS_CHAIN)],
      isLoading: false,
    })
    mockUseRoutesAvailability.mockReturnValue(DEFAULT_ROUTES_AVAILABILITY)
    mockUseInjectedWidgetParams.mockReturnValue({})
  })

  it('returns undefined for LIMIT_ORDER + OUTPUT (buy token)', () => {
    mockUseSelectTokenWidgetState.mockReturnValue(
      createWidgetState({
        field: Field.OUTPUT,
        tradeType: TradeType.LIMIT_ORDER,
        selectedTargetChainId: SupportedChainId.MAINNET,
      }),
    )

    const { result } = renderHook(() => useChainsToSelect())

    expect(result.current).toBeUndefined()
  })

  it.each([TradeType.TWAP, TradeType.DCA])('returns undefined for %s + OUTPUT (buy token)', (tradeType) => {
    mockUseSelectTokenWidgetState.mockReturnValue(
      createWidgetState({
        field: Field.OUTPUT,
        tradeType,
        selectedTargetChainId: SupportedChainId.MAINNET,
      }),
    )

    const { result } = renderHook(() => useChainsToSelect())

    expect(result.current).toBeUndefined()
  })

  it('returns undefined for LIMIT_ORDER + INPUT (sell token)', () => {
    mockUseSelectTokenWidgetState.mockReturnValue(
      createWidgetState({
        field: Field.INPUT,
        tradeType: TradeType.LIMIT_ORDER,
        selectedTargetChainId: SupportedChainId.MAINNET,
      }),
    )

    const { result } = renderHook(() => useChainsToSelect())

    expect(result.current).toBeUndefined()
  })

  it.each([TradeType.TWAP, TradeType.DCA])('returns undefined for %s + INPUT (sell token)', (tradeType) => {
    mockUseSelectTokenWidgetState.mockReturnValue(
      createWidgetState({
        field: Field.INPUT,
        tradeType,
        selectedTargetChainId: SupportedChainId.MAINNET,
      }),
    )

    const { result } = renderHook(() => useChainsToSelect())

    expect(result.current).toBeUndefined()
  })

  it('returns chains for SWAP + OUTPUT (buy token)', () => {
    // Include Mainnet in bridge data to exercise bridge destinations path
    // Use mockReturnValueOnce for test isolation
    mockUseBridgeSupportedNetworks.mockReturnValueOnce({
      data: [createChainInfoForTests(SupportedChainId.MAINNET), createChainInfoForTests(SupportedChainId.GNOSIS_CHAIN)],
      isLoading: false,
    })

    mockUseSelectTokenWidgetState.mockReturnValue(
      createWidgetState({
        field: Field.OUTPUT,
        tradeType: TradeType.SWAP,
        selectedTargetChainId: SupportedChainId.MAINNET,
      }),
    )

    const { result } = renderHook(() => useChainsToSelect())

    expect(result.current).toBeDefined()
    expect(result.current?.chains).toBeDefined()
    expect(result.current?.chains?.length).toBeGreaterThan(0)
    // Verify defaultChainId matches selectedTargetChainId (confirms bridge path, not fallback)
    expect(result.current?.defaultChainId).toBe(SupportedChainId.MAINNET)
    // Verify it returns bridge destinations (Gnosis), not single-chain fallback
    expect(result.current?.chains?.some((chain) => chain.id === SupportedChainId.GNOSIS_CHAIN)).toBe(true)
  })

  it('uses oppositeToken.chainId as sourceChainId for routes availability in OUTPUT field', () => {
    const sellTokenOnPlasma = new TokenWithLogo(
      undefined,
      SupportedChainId.PLASMA,
      '0x0000000000000000000000000000000000000001',
      18,
      'TKN',
      'Token',
    )

    mockUseWalletInfo.mockReturnValue({ chainId: SupportedChainId.MAINNET } as WalletInfo)
    mockUseSelectTokenWidgetState.mockReturnValue(
      createWidgetState({
        field: Field.OUTPUT,
        tradeType: TradeType.SWAP,
        selectedTargetChainId: SupportedChainId.BASE,
        oppositeToken: sellTokenOnPlasma,
      }),
    )

    renderHook(() => useChainsToSelect())

    expect(mockUseRoutesAvailability).toHaveBeenCalledWith(SupportedChainId.PLASMA, expect.any(Array))
  })

  it('returns chains for SWAP + INPUT (sell token)', () => {
    mockUseSelectTokenWidgetState.mockReturnValue(
      createWidgetState({
        field: Field.INPUT,
        tradeType: TradeType.SWAP,
        selectedTargetChainId: SupportedChainId.MAINNET,
      }),
    )

    const { result } = renderHook(() => useChainsToSelect())

    expect(result.current).toBeDefined()
    expect(result.current?.chains).toBeDefined()
    expect(result.current?.chains?.length).toBeGreaterThan(0)
    // Verify defaultChainId matches selectedTargetChainId
    expect(result.current?.defaultChainId).toBe(SupportedChainId.MAINNET)
    // Verify it returns supported chains (Mainnet, Gnosis)
    expect(result.current?.chains?.some((chain) => chain.id === SupportedChainId.MAINNET)).toBe(true)
    expect(result.current?.chains?.some((chain) => chain.id === SupportedChainId.GNOSIS_CHAIN)).toBe(true)
  })

  it('offers only the locked chain for a sell selector', () => {
    mockUseInjectedWidgetParams.mockReturnValue({
      lockChainId: true,
      chainId: SupportedChainId.MAINNET,
      sellTokensFilter: {
        selectableChainIds: [SupportedChainId.MAINNET, SupportedChainId.GNOSIS_CHAIN],
      },
    })
    mockUseSelectTokenWidgetState.mockReturnValue(
      createWidgetState({
        field: Field.INPUT,
        tradeType: TradeType.SWAP,
        selectedTargetChainId: SupportedChainId.MAINNET,
      }),
    )

    const { result } = renderHook(() => useChainsToSelect())

    expect(result.current?.chains?.map((chain) => chain.id)).toEqual([SupportedChainId.MAINNET])
  })

  it('keeps the host buy chains while the widget chain is locked', () => {
    mockUseInjectedWidgetParams.mockReturnValue({
      lockChainId: true,
      chainId: SupportedChainId.MAINNET,
      buyTokensFilter: {
        selectableChainIds: [SupportedChainId.MAINNET, SupportedChainId.GNOSIS_CHAIN],
      },
    })
    mockUseBridgeSupportedNetworks.mockReturnValueOnce({
      data: [createChainInfoForTests(SupportedChainId.MAINNET), createChainInfoForTests(SupportedChainId.GNOSIS_CHAIN)],
      isLoading: false,
    })
    mockUseSelectTokenWidgetState.mockReturnValue(
      createWidgetState({
        field: Field.OUTPUT,
        tradeType: TradeType.SWAP,
        selectedTargetChainId: SupportedChainId.MAINNET,
      }),
    )

    const { result } = renderHook(() => useChainsToSelect())

    expect(result.current?.chains?.some((chain) => chain.id === SupportedChainId.GNOSIS_CHAIN)).toBe(true)
  })
})
