import { useConnection } from 'wagmi'

import { COW_WIDGET_CONNECTOR_ID } from '@cowprotocol/wallet'

import { useInjectedWidgetParams } from './useInjectedWidgetParams'

export function useIsWidgetParamsPending(): boolean {
  const { connector } = useConnection()
  const { appCode } = useInjectedWidgetParams()

  return connector?.id === COW_WIDGET_CONNECTOR_ID && !appCode
}
