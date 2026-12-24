import { useMemo } from 'react'

import { useTradeSpenderAddress } from '@cowprotocol/balances-and-allowances'
import { useSendBatchTransactions, useWalletInfo } from '@cowprotocol/wallet'

import { useStore } from 'react-redux'

import type { AppState } from 'legacy/state'

import { SafeBundleFlowContext, TradeFlowContext } from 'modules/limitOrders/services/types'

import { LimitOrdersSettingsState } from '../state/limitOrdersSettingsAtom'
import { calculateBundleDeadline, getUsedDeadlines } from '../utils/calculateBundleDeadline.utils'

export function useSafeBundleFlowContext(
  tradeContext: TradeFlowContext | null,
  settingsState: LimitOrdersSettingsState,
): SafeBundleFlowContext | null {
  const spender = useTradeSpenderAddress()
  const sendBatchTransactions = useSendBatchTransactions()
  const { connector } = useWalletInfo()
  const store = useStore<AppState>()

  return useMemo(() => {
    if (!tradeContext || !spender) {
      return null
    }

    const { chainId, quoteState, postOrderParams } = tradeContext

    return {
      ...tradeContext,
      spender,
      sendBatchTransactions,
      bundleConnectorId: connector?.id,
      getValidTo: () =>
        calculateBundleDeadline(
          settingsState,
          quoteState,
          getUsedDeadlines(store.getState().orders?.[chainId], {
            owner: postOrderParams.account,
            sellToken: postOrderParams.sellToken.address,
            buyToken: postOrderParams.buyToken.address,
          }),
        ),
    }
  }, [tradeContext, settingsState, spender, sendBatchTransactions, connector?.id, store])
}
