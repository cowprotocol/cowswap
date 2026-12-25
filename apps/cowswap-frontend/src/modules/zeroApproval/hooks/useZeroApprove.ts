import { useAtomValue, useSetAtom } from 'jotai'
import { useCallback } from 'react'

import { usePublicClient } from 'wagmi'

import { useTradeSpenderAddress } from '@cowprotocol/balances-and-allowances'
import { logSafeApi } from '@cowprotocol/common-utils'
import { getSafeTransaction, normalizeSafeError, SAFE_RATE_LIMIT_MSG, SafeTransactionInfo } from '@cowprotocol/core'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { Nullish } from '@cowprotocol/types'
import { isSafeWalletAtom, useIsWalletConnect, useWalletInfo } from '@cowprotocol/wallet'

import { useApproveCallback } from 'modules/erc20Approve'

import { pollUntil } from 'common/utils/pollUntil'

import { zeroApprovalState } from '../state/zeroApprovalState'

export type ZeroApproveReceipt = Awaited<
  ReturnType<NonNullable<ReturnType<typeof usePublicClient>>['waitForTransactionReceipt']>
>

export function useZeroApprove(
  currency: Currency | undefined,
): () => Promise<Nullish<ZeroApproveReceipt | SafeTransactionInfo>> {
  const setZeroApprovalState = useSetAtom(zeroApprovalState)
  const spender = useTradeSpenderAddress()
  const amountToApprove = currency ? CurrencyAmount.fromRawAmount(currency, 0) : undefined
  const approveCallback = useApproveCallback(amountToApprove?.currency, spender)
  const publicClient = usePublicClient()
  const { chainId } = useWalletInfo()
  const isWalletConnect = useIsWalletConnect()
  const isSafeWallet = useAtomValue(isSafeWalletAtom)

  return useCallback(async () => {
    if (!amountToApprove) return

    try {
      setZeroApprovalState({ isApproving: true, currency })
      const txResult = await approveCallback(amountToApprove)

      // For Wallet Connect based Safe Wallet connections, wait for transaction to be executed.
      if (txResult && isSafeWallet && isWalletConnect) {
        return waitForSafeTransactionExecution(chainId, txResult.hash)
      }
      if (txResult && publicClient) {
        return publicClient.waitForTransactionReceipt({ hash: txResult.hash })
      }
      return undefined
    } finally {
      setZeroApprovalState({ isApproving: false })
    }
  }, [
    amountToApprove,
    setZeroApprovalState,
    currency,
    approveCallback,
    publicClient,
    chainId,
    isSafeWallet,
    isWalletConnect,
  ])
}

async function waitForSafeTransactionExecution(chainId: number, txHash: string): Promise<SafeTransactionInfo | null> {
  return await pollUntil(
    async () => {
      try {
        logSafeApi.info('Wait for Safe transaction execution')
        return await getSafeTransaction(chainId, txHash)
      } catch (err: unknown) {
        const error = normalizeSafeError(err)
        if (error.statusCode === 429) {
          logSafeApi.error(new Error(SAFE_RATE_LIMIT_MSG))
        }
        return null
      }
    },
    (transaction: SafeTransactionInfo | null) => {
      return transaction ? !transaction.isExecuted : true
    },
    1000,
  )
}
