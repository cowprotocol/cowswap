import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { HAS_WIDGET_RPC_URLS } from '@cowprotocol/common-const'
import { CowSwapWidgetAppParams, PartnerFee } from '@cowprotocol/widget-lib'

import { injectedWidgetParamsAtom, injectedWidgetPartnerFeeAtom } from '../state/injectedWidgetParamsAtom'

export function useInjectedWidgetParams(): Partial<CowSwapWidgetAppParams> {
  const params = useAtomValue(injectedWidgetParamsAtom).params

  return useMemo(() => (HAS_WIDGET_RPC_URLS ? { ...params, standaloneMode: false } : params), [params])
}

export function useWidgetPartnerFee(): PartnerFee | undefined {
  return useAtomValue(injectedWidgetPartnerFeeAtom)
}
