import { useCallback, useMemo } from 'react'

import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { useTokensByAddressMap, useTokensByAddressMapForChain } from '@cowprotocol/tokens'

import { useSolanaApproveCallback } from 'modules/trade'

import { claimApproveAttempt, whenLatest } from '../containers/TradeApproveModal/approveAttempt.utils'
import { useHandleApprovalError } from '../containers/TradeApproveModal/useHandleApprovalError'
import { useUpdateApproveProgressModalState } from '../state'
import { getSolanaTokenToApprove } from '../utils/getSolanaTokenToApprove'

export type SolanaTradeApproveCallback = (amount: bigint, params: { useModals: boolean }) => Promise<void>

export function useSolanaTradeApproveCallback(currency: Currency | undefined): SolanaTradeApproveCallback {
  const activeTokens = useTokensByAddressMap()
  const listTokens = useTokensByAddressMapForChain(currency?.chainId)
  const token = useMemo(
    () =>
      currency && isSolanaChain(currency.chainId)
        ? getSolanaTokenToApprove(currency, activeTokens, listTokens)
        : undefined,
    [currency, activeTokens, listTokens],
  )

  const solanaApprove = useSolanaApproveCallback(token)
  const updateApproveProgressModalState = useUpdateApproveProgressModalState()
  const handleApprovalError = useHandleApprovalError(currency?.symbol)

  return useCallback(
    async (amount, { useModals }) => {
      if (!currency || !solanaApprove) return

      const attempt = claimApproveAttempt(useModals)
      const updateProgress = whenLatest(attempt, updateApproveProgressModalState)
      const handleError = whenLatest(attempt, handleApprovalError)

      if (useModals) {
        updateProgress({
          currency,
          approveInProgress: true,
          amountToApprove: CurrencyAmount.fromRawAmount(currency, amount.toString()),
        })
      }

      try {
        await solanaApprove(amount)
      } catch (err: unknown) {
        handleError(err)
      } finally {
        if (useModals) {
          updateProgress({ approveInProgress: false, amountToApprove: undefined })
        }
      }
    },
    [currency, solanaApprove, updateApproveProgressModalState, handleApprovalError],
  )
}
