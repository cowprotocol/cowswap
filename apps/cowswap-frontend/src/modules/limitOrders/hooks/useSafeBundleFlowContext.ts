import { useMemo } from 'react'

import { useTradeSpenderAddress } from '@cowprotocol/balances-and-allowances'
import { useSendBatchTransactions, useWalletInfo } from '@cowprotocol/wallet'

import { SafeBundleFlowContext, TradeFlowContext } from 'modules/limitOrders/services/types'

export function useSafeBundleFlowContext(tradeContext: TradeFlowContext | null): SafeBundleFlowContext | null {
  const spender = useTradeSpenderAddress()
  const sendBatchTransactions = useSendBatchTransactions()
  const { connector } = useWalletInfo()

  return useMemo(() => {
    if (!tradeContext || !spender) {
      return null
    }

    return { ...tradeContext, spender, sendBatchTransactions, bundleConnectorId: connector?.id }
  }, [tradeContext, spender, sendBatchTransactions, connector?.id])
}
