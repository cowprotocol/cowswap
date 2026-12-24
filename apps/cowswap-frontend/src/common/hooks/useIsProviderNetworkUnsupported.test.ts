import { useConnection } from 'wagmi'

import { useAvailableChains } from '@cowprotocol/common-hooks'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { renderHook } from '@testing-library/react'
import { useInjectedWidgetParams } from 'entities/injectedWidget'

import { useIsProviderNetworkUnsupported } from './useIsProviderNetworkUnsupported'

jest.mock('wagmi', () => ({ useConnection: jest.fn() }))
jest.mock('@cowprotocol/common-hooks', () => ({ useAvailableChains: jest.fn() }))
jest.mock('entities/injectedWidget', () => ({ useInjectedWidgetParams: jest.fn() }))

const useConnectionMock = useConnection as jest.Mock
const useAvailableChainsMock = useAvailableChains as jest.Mock
const useInjectedWidgetParamsMock = useInjectedWidgetParams as jest.Mock

function renderUnsupported(walletChainId: number, widgetParams: object): boolean {
  useConnectionMock.mockReturnValue({ isConnected: true, chainId: walletChainId })
  useInjectedWidgetParamsMock.mockReturnValue(widgetParams)

  return renderHook(() => useIsProviderNetworkUnsupported()).result.current
}

describe('useIsProviderNetworkUnsupported', () => {
  beforeEach(() => {
    useAvailableChainsMock.mockReturnValue([SupportedChainId.MAINNET, SupportedChainId.ROBINHOOD])
  })

  it('is true for a wallet on another network than the locked widget chain', () => {
    expect(
      renderUnsupported(SupportedChainId.ROBINHOOD, { lockChainId: true, chainId: SupportedChainId.MAINNET }),
    ).toBe(true)
  })

  it('is false for a wallet on the locked widget chain', () => {
    expect(renderUnsupported(SupportedChainId.MAINNET, { lockChainId: true, chainId: SupportedChainId.MAINNET })).toBe(
      false,
    )
  })

  it('follows the available chains without lockChainId', () => {
    expect(renderUnsupported(SupportedChainId.ROBINHOOD, { chainId: SupportedChainId.MAINNET })).toBe(false)
  })

  it('follows the available chains when the locked widget has no chainId', () => {
    expect(renderUnsupported(SupportedChainId.ROBINHOOD, { lockChainId: true })).toBe(false)
  })

  it('is true for a wallet on a chain the app does not support', () => {
    expect(renderUnsupported(SupportedChainId.GNOSIS_CHAIN, {})).toBe(true)
  })
})
