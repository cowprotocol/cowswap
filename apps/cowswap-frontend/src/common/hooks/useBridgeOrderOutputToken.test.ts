import { TokenWithLogo } from '@cowprotocol/common-const'
import { getAddressKey, SupportedChainId } from '@cowprotocol/cow-sdk'
import type { CrossChainOrder } from '@cowprotocol/sdk-bridging'
import { useTokensByAddressMapForChain } from '@cowprotocol/tokens'

import { renderHook } from '@testing-library/react'
import { useBridgeSupportedTokens } from 'entities/bridgeProvider'

import type { Order } from 'legacy/state/orders/actions'

import { useBridgeOrderOutputToken } from './useBridgeOrderOutputToken'

jest.mock('entities/bridgeProvider', () => ({ useBridgeSupportedTokens: jest.fn() }))
jest.mock('@cowprotocol/tokens', () => ({ useTokensByAddressMapForChain: jest.fn() }))

const mockUseBridgeSupportedTokens = useBridgeSupportedTokens as jest.MockedFunction<typeof useBridgeSupportedTokens>
const mockUseTokensByAddressMapForChain = useTokensByAddressMapForChain as jest.MockedFunction<
  typeof useTokensByAddressMapForChain
>

const VLR_ADDRESS = '0x4e107a0000db66f0e9fd2039288bf811dd1f9c74'
const intermediateToken = new TokenWithLogo(
  undefined,
  SupportedChainId.MAINNET,
  '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  6,
  'USDC',
)
const vlr = new TokenWithLogo(undefined, SupportedChainId.BASE, VLR_ADDRESS, 18, 'VLR')

// An order loaded from the API: its outputToken is the intermediate token on the source chain
const apiOrder = { inputToken: intermediateToken, outputToken: intermediateToken } as unknown as Order
const crossChainOrder = {
  bridgingParams: { destinationChainId: SupportedChainId.BASE, outputTokenAddress: VLR_ADDRESS },
} as unknown as CrossChainOrder

function mockSources(providerTokens: TokenWithLogo[], listTokens: TokenWithLogo[]): void {
  mockUseBridgeSupportedTokens.mockReturnValue({
    data: { tokens: providerTokens, isRouteAvailable: providerTokens.length > 0 },
  } as unknown as ReturnType<typeof useBridgeSupportedTokens>)
  mockUseTokensByAddressMapForChain.mockReturnValue(
    Object.fromEntries(listTokens.map((token) => [getAddressKey(token.address), token])),
  )
}

describe('useBridgeOrderOutputToken', () => {
  it('takes the destination token from the bridge providers', () => {
    mockSources([vlr], [])

    const { result } = renderHook(() => useBridgeOrderOutputToken(apiOrder, crossChainOrder))

    expect(result.current).toBe(vlr)
  })

  it('falls back to the destination chain token lists', () => {
    mockSources([], [vlr])

    const { result } = renderHook(() => useBridgeOrderOutputToken(apiOrder, crossChainOrder))

    expect(result.current).toBe(vlr)
  })

  it('shows amounts of an unknown destination token in atoms, not with the intermediate token decimals', () => {
    mockSources([], [])

    const { result } = renderHook(() => useBridgeOrderOutputToken(apiOrder, crossChainOrder))

    expect(result.current).toMatchObject({ chainId: SupportedChainId.BASE, address: VLR_ADDRESS, decimals: 0 })
  })

  it('keeps the order output token while the cross-chain order is loading', () => {
    mockSources([], [])

    const { result } = renderHook(() => useBridgeOrderOutputToken(apiOrder, undefined))

    expect(result.current).toBe(intermediateToken)
  })
})
