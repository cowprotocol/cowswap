import { USDC_MAINNET } from '@cowprotocol/common-const'
import { OrderKind } from '@cowprotocol/cow-sdk'

import { renderHook } from '@testing-library/react'
import { useInjectedWidgetParams } from 'entities/injectedWidget'

import { useIsProviderNetworkDeprecated } from 'common/hooks/useIsProviderNetworkDeprecated'
import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'

import { useLimitOrdersDerivedStateToFill } from './useLimitOrdersDerivedState'

import { DEFAULT_LIMIT_DERIVED_STATE } from '../state/limitOrdersRawStateAtom'

const mockDerivedState = { inputCurrency: USDC_MAINNET, orderKind: OrderKind.SELL }

jest.mock('modules/trade/hooks/useBuildTradeDerivedState', () => ({
  useBuildTradeDerivedState: () => mockDerivedState,
}))
jest.mock('./useIsWidgetUnlocked', () => ({ useIsWidgetUnlocked: () => true }))
jest.mock('entities/injectedWidget', () => ({ useInjectedWidgetParams: jest.fn() }))
jest.mock('common/hooks/useIsProviderNetworkUnsupported', () => ({ useIsProviderNetworkUnsupported: jest.fn() }))
jest.mock('common/hooks/useIsProviderNetworkDeprecated', () => ({ useIsProviderNetworkDeprecated: jest.fn() }))

const mockUseIsProviderNetworkDeprecated = useIsProviderNetworkDeprecated as jest.MockedFunction<
  typeof useIsProviderNetworkDeprecated
>
const mockUseIsProviderNetworkUnsupported = useIsProviderNetworkUnsupported as jest.MockedFunction<
  typeof useIsProviderNetworkUnsupported
>
const mockUseInjectedWidgetParams = useInjectedWidgetParams as jest.MockedFunction<typeof useInjectedWidgetParams>

describe('useLimitOrdersDerivedStateToFill', () => {
  beforeEach(() => {
    mockUseIsProviderNetworkDeprecated.mockReturnValue(false)
    mockUseIsProviderNetworkUnsupported.mockReturnValue(false)
    mockUseInjectedWidgetParams.mockReturnValue({})
  })

  it('keeps the form state on an active network', () => {
    mockUseIsProviderNetworkDeprecated.mockReturnValue(false)

    const { result } = renderHook(() => useLimitOrdersDerivedStateToFill())

    expect(result.current.inputCurrency).toBe(USDC_MAINNET)
  })

  it('clears the form state on a deprecated network', () => {
    mockUseIsProviderNetworkDeprecated.mockReturnValue(true)

    const { result } = renderHook(() => useLimitOrdersDerivedStateToFill())

    expect(result.current).toBe(DEFAULT_LIMIT_DERIVED_STATE)
  })

  it('clears the form state on an unsupported network', () => {
    mockUseIsProviderNetworkUnsupported.mockReturnValue(true)

    const { result } = renderHook(() => useLimitOrdersDerivedStateToFill())

    expect(result.current).toBe(DEFAULT_LIMIT_DERIVED_STATE)
  })

  it('keeps the form state of a widget locked to its chain while the wallet is on another network', () => {
    mockUseIsProviderNetworkUnsupported.mockReturnValue(true)
    mockUseInjectedWidgetParams.mockReturnValue({ lockChainId: true })

    const { result } = renderHook(() => useLimitOrdersDerivedStateToFill())

    expect(result.current.inputCurrency).toBe(USDC_MAINNET)
  })
})
