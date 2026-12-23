import { useAtomValue } from 'jotai'
import { useCallback } from 'react'

import type { Hex } from 'viem'
import { useConfig } from 'wagmi'
import { sendCalls } from 'wagmi/actions'

import type { MetaTransactionData } from '@safe-global/types-kit'

import { safeAppsSdkAtom } from '../../wagmi/state/walletMetadata.atoms'
import { runWalletTransactionGuard } from '../../wagmi/walletTransactionGuard'
import { useWalletInfo } from '../hooks'
import { isAtomicBatchSupportedAtom } from '../state/walletCapabilitiesAtom'
import { BatchNotSubmittedError } from '../utils/batchNotSubmittedError'

export type SendBatchTxCallback = (txs: MetaTransactionData[], forceAtomic?: boolean) => Promise<string>

export function useSendBatchTransactions(): SendBatchTxCallback {
  const config = useConfig()
  const safeAppsSdk = useAtomValue(safeAppsSdkAtom)
  const { chainId, account, connector } = useWalletInfo()
  const isAtomicBatchSupported = useAtomValue(isAtomicBatchSupportedAtom)

  return useCallback(
    async (txs: MetaTransactionData[], forceAtomic = false) => {
      if (isAtomicBatchSupported === null) {
        throw new BatchNotSubmittedError('Batch transactions status not know yet')
      }

      if (isAtomicBatchSupported && account && chainId) {
        const calls = txs.map(({ to, value, data }) => ({
          to: to as Hex,
          value: BigInt(value),
          data: (data ?? '0x') as Hex,
        }))

        return sendCalls(config, {
          account,
          calls: calls as Parameters<typeof sendCalls>[1]['calls'],
          chainId,
          connector,
          forceAtomic,
        }).then((res) => res.id)
      }

      if (safeAppsSdk && !forceAtomic) {
        runWalletTransactionGuard(
          txs.map(({ to, data }) => ({ from: account, to, data })),
          chainId,
        )

        const tx = await safeAppsSdk.txs.send({ txs })

        return tx.safeTxHash
      } else {
        throw new BatchNotSubmittedError('Batch transactions sending is not supported')
      }
    },
    [isAtomicBatchSupported, config, account, chainId, connector, safeAppsSdk],
  )
}
