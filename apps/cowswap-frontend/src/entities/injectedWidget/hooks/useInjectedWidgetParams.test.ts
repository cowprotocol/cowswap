import { createStore, Provider } from 'jotai'
import { createElement, ReactNode } from 'react'

import { CowSwapWidgetAppParams } from '@cowprotocol/widget-lib'

import { renderHook } from '@testing-library/react'

import { useInjectedWidgetParams } from './useInjectedWidgetParams'

import { injectedWidgetParamsAtom } from '../state/injectedWidgetParamsAtom'

const mockWidgetRpcUrls = { active: false }

jest.mock('@cowprotocol/common-const', () => ({
  ...jest.requireActual('@cowprotocol/common-const'),
  get HAS_WIDGET_RPC_URLS() {
    return mockWidgetRpcUrls.active
  },
}))

function renderParams(params: Partial<CowSwapWidgetAppParams>): Partial<CowSwapWidgetAppParams> {
  const store = createStore()
  store.set(injectedWidgetParamsAtom, { params, errors: {} })
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => createElement(Provider, { store }, children)

  return renderHook(() => useInjectedWidgetParams(), { wrapper }).result.current
}

describe('useInjectedWidgetParams', () => {
  afterEach(() => {
    mockWidgetRpcUrls.active = false
  })

  it('returns the params as received', () => {
    expect(renderParams({ appCode: 'partner', standaloneMode: true })).toEqual({
      appCode: 'partner',
      standaloneMode: true,
    })
  })

  it('forces dapp mode while integrator RPCs are active, before and after params arrive', () => {
    mockWidgetRpcUrls.active = true

    expect(renderParams({}).standaloneMode).toBe(false)
    expect(renderParams({ appCode: 'partner', standaloneMode: true }).standaloneMode).toBe(false)
  })
})
