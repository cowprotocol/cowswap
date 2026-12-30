import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { renderHook } from '@testing-library/react'

import { useBridgeDestinationToken } from './useBridgeDestinationToken'
import { useBridgeProviderBuyTokens } from './useBridgeProviderBuyTokens'

import { useTokenList } from '../../../hooks/useTokenList'

import type { TokenInfo } from '@uniswap/token-lists'

jest.mock('./useBridgeProviderBuyTokens', () => ({ useBridgeProviderBuyTokens: jest.fn() }))
jest.mock('../../../hooks/useTokenList', () => ({ useTokenList: jest.fn() }))

const mockUseBridgeProviderBuyTokens = useBridgeProviderBuyTokens as jest.MockedFunction<
  typeof useBridgeProviderBuyTokens
>
const mockUseTokenList = useTokenList as jest.MockedFunction<typeof useTokenList>

const USDC_BASE = '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'
const usdcBase: TokenInfo = {
  chainId: SupportedChainId.BASE,
  address: USDC_BASE,
  decimals: 6,
  symbol: 'USDC',
  name: 'USDC',
}

function mockSources(listTokens: Record<string, TokenInfo>, isLoading = false): void {
  mockUseBridgeProviderBuyTokens.mockReturnValue({ data: {}, isLoading: false } as unknown as ReturnType<
    typeof useBridgeProviderBuyTokens
  >)
  mockUseTokenList.mockReturnValue({ data: listTokens, isLoading })
}

describe('useBridgeDestinationToken', () => {
  it('falls back to the destination chain token list when the provider has no tokens', () => {
    mockSources({ [USDC_BASE]: usdcBase })

    const { result } = renderHook(() => useBridgeDestinationToken(undefined, SupportedChainId.BASE, USDC_BASE))

    expect(result.current.destinationToken).toBe(usdcBase)
  })

  it('shows amounts of an unknown destination token in atoms', () => {
    mockSources({})

    const { result } = renderHook(() => useBridgeDestinationToken(undefined, SupportedChainId.BASE, USDC_BASE))

    expect(result.current.destinationToken).toMatchObject({ address: USDC_BASE, decimals: 0 })
  })

  it('resolves nothing while the token lists load', () => {
    mockSources({}, true)

    const { result } = renderHook(() => useBridgeDestinationToken(undefined, SupportedChainId.BASE, USDC_BASE))

    expect(result.current).toEqual({ destinationToken: undefined, isLoading: true })
  })
})
