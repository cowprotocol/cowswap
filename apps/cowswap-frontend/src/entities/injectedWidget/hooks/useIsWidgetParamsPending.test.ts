import { useConnection } from 'wagmi'

import { COW_WIDGET_CONNECTOR_ID } from '@cowprotocol/wallet'

import { renderHook } from '@testing-library/react'

import { useInjectedWidgetParams } from './useInjectedWidgetParams'
import { useIsWidgetParamsPending } from './useIsWidgetParamsPending'

jest.mock('wagmi', () => ({ useConnection: jest.fn() }))
jest.mock('@cowprotocol/wallet', () => ({ COW_WIDGET_CONNECTOR_ID: 'cow-widget' }))
jest.mock('./useInjectedWidgetParams', () => ({ useInjectedWidgetParams: jest.fn() }))

const useConnectionMock = useConnection as jest.Mock
const useInjectedWidgetParamsMock = useInjectedWidgetParams as jest.Mock

function renderPending(connectorId: string | undefined, widgetParams: object): boolean {
  useConnectionMock.mockReturnValue({ connector: connectorId ? { id: connectorId } : undefined })
  useInjectedWidgetParamsMock.mockReturnValue(widgetParams)

  return renderHook(() => useIsWidgetParamsPending()).result.current
}

describe('useIsWidgetParamsPending', () => {
  it('is true for the bridge connector before the host params arrive', () => {
    expect(renderPending(COW_WIDGET_CONNECTOR_ID, {})).toBe(true)
  })

  it('is false for the bridge connector once the host params arrive', () => {
    expect(renderPending(COW_WIDGET_CONNECTOR_ID, { appCode: 'CoW RWA', lockChainId: true })).toBe(false)
  })

  it('is false for another connector', () => {
    expect(renderPending('injected', {})).toBe(false)
  })

  it('is false without a connection', () => {
    expect(renderPending(undefined, {})).toBe(false)
  })
})
