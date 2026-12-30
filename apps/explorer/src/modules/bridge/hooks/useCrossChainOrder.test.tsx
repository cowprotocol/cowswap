import { ReactNode } from 'react'

import { BridgeOrderParsingError, getCrossChainOrder } from '@cowprotocol/sdk-bridging'

import { renderHook, waitFor } from '@testing-library/react'
import { SWRConfig } from 'swr'

import { useCrossChainOrder } from './useCrossChainOrder'

jest.mock('@cowprotocol/sdk-bridging', () => ({
  ...jest.requireActual('@cowprotocol/sdk-bridging'),
  getCrossChainOrder: jest.fn(),
}))
jest.mock('sdk/cowSdk', () => ({ orderBookApi: {}, knownBridgeProviders: [] }))
jest.mock('../../../state/network', () => ({ useNetworkId: () => 42161 }))

const mockGetCrossChainOrder = getCrossChainOrder as jest.MockedFunction<typeof getCrossChainOrder>

const orderNotFound = new Error('Order not found')

function mockLookups(prodError: Error, stagingError: Error): void {
  mockGetCrossChainOrder.mockImplementation(({ env }) => Promise.reject(env === 'prod' ? prodError : stagingError))
}

function wrapper({ children }: { children: ReactNode }): ReactNode {
  return <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>{children}</SWRConfig>
}

describe('useCrossChainOrder', () => {
  it('keeps the prod parsing error when the staging fallback does not know the order', async () => {
    const parsingError = new BridgeOrderParsingError('Bridging params cannot be derived from transaction')
    mockLookups(parsingError, orderNotFound)

    const { result } = renderHook(() => useCrossChainOrder('0xorder'), { wrapper })

    await waitFor(() => expect(result.current.error).toBe(parsingError))
  })

  it('reports the staging error when prod failed for another reason', async () => {
    mockLookups(new Error('Failed to fetch'), orderNotFound)

    const { result } = renderHook(() => useCrossChainOrder('0xorder'), { wrapper })

    await waitFor(() => expect(result.current.error).toBe(orderNotFound))
  })
})
