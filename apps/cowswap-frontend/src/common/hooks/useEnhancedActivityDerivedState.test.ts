import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { renderHook } from '@testing-library/react'

import { ActivityDerivedState, ActivityStatus } from 'common/types/activity'

import { useEnhancedActivityDerivedState } from './useEnhancedActivityDerivedState'
import { SwapAndBridgeContexts, useSwapAndBridgeContext } from './useSwapAndBridgeContext'

jest.mock('./useSwapAndBridgeContext', () => ({ useSwapAndBridgeContext: jest.fn() }))
jest.mock('common/utils/getIsBridgeOrder', () => ({ getIsBridgeOrder: () => true }))

const mockUseSwapAndBridgeContext = useSwapAndBridgeContext as jest.MockedFunction<typeof useSwapAndBridgeContext>

const filledSwap = {
  order: { id: '0x1' },
  status: ActivityStatus.CONFIRMED,
  isConfirmed: true,
  isPending: false,
  isFailed: false,
} as unknown as ActivityDerivedState

// `default` is SwapAndBridgeStatus.DEFAULT, which common/ may not import from modules/
const unknownBridgeStatus = { bridgingStatus: 'default' } as unknown as SwapAndBridgeContexts['swapAndBridgeContext']

function contexts(overrides: Partial<SwapAndBridgeContexts>): SwapAndBridgeContexts {
  return {
    swapAndBridgeContext: undefined,
    swapResultContext: undefined,
    swapAndBridgeOverview: undefined,
    intermediateToken: undefined,
    isLoading: false,
    isBridgeDataUnavailable: false,
    ...overrides,
  }
}

describe('useEnhancedActivityDerivedState', () => {
  it('keeps the filled swap status when the bridge provider has no data for the order', () => {
    mockUseSwapAndBridgeContext.mockReturnValue(
      contexts({
        isBridgeDataUnavailable: true,
        swapAndBridgeContext: unknownBridgeStatus,
      }),
    )

    const { result } = renderHook(() => useEnhancedActivityDerivedState(filledSwap, SupportedChainId.ARBITRUM_ONE))

    expect(result.current).toBe(filledSwap)
  })

  it('shows a filled swap as pending while its bridge status is unknown', () => {
    mockUseSwapAndBridgeContext.mockReturnValue(
      contexts({
        swapAndBridgeContext: unknownBridgeStatus,
      }),
    )

    const { result } = renderHook(() => useEnhancedActivityDerivedState(filledSwap, SupportedChainId.ARBITRUM_ONE))

    expect(result.current).toMatchObject({ isConfirmed: false, isPending: true })
  })
})
