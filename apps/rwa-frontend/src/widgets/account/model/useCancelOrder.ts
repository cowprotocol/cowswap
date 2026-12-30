'use client'

import { useAtomValue, useSetAtom } from 'jotai'
import { useCallback } from 'react'

import { useQueryClient } from '@tanstack/react-query'
import { BaseError, isHash, UserRejectedRequestError } from 'viem'
import { useConfig } from 'wagmi'
import { getConnection } from 'wagmi/actions'

import { normalizeError } from '@cowprotocol/common-utils/errors'

import { type OrderCancellation, orderCancellationsAtom, setOrderCancellationAtom } from './orderCancellations'

import { cancelCowShedTwap } from '../api/cancelCowShedTwap'
import { cancelOrder, type CancellationType } from '../api/cancelOrder'
import { REVERTED_CANCELLATION_ERROR, waitForCancellation } from '../api/waitForCancellation'

import type { OpenOrder } from '../api/openOrders'

import { RWA_QUERY_KEY_ROOT } from '@/shared/api'
import { trackEvent } from '@/shared/lib/analytics'

const USER_REJECTED_CODE = 4001

export function useCancelOrder(): (order: OpenOrder, type: CancellationType) => Promise<void> {
  const config = useConfig()
  const queryClient = useQueryClient()
  const setCancellation = useSetAtom(setOrderCancellationAtom)

  return useCallback(
    async ({ uid, chainId, cowShedTwap }: OpenOrder, type: CancellationType) => {
      setCancellation(uid, { status: 'signing', type })

      try {
        const { address: owner } = getConnection(config)

        if (!owner) throw new Error('The wallet is disconnected')

        const txHash = cowShedTwap
          ? await cancelCowShedTwap({ config, chainId, twap: cowShedTwap })
          : await cancelOrder({ config, chainId, orderUid: uid, type })

        if (!txHash) {
          setCancellation(uid, { status: 'pending', type: 'soft' })
          trackEvent('order_cancel', { chainId, cancellationType: 'soft', result: 'cancelled' })

          return
        }

        if (!isHash(txHash)) throw new Error(`Unexpected transaction hash: ${txHash}`)

        const cancellation = { chainId, txHash, owner, sentAt: Date.now() }

        setCancellation(uid, { status: 'pending', type: 'hard', ...cancellation })

        const result = await waitForCancellation(cancellation)

        if (result === 'replaced') {
          setCancellation(uid, { status: 'replaced', type: 'hard' })
          trackEvent('order_cancel', { chainId, cancellationType: 'hard', result: 'failed' })

          return
        }

        if (result === 'reverted') throw new Error(REVERTED_CANCELLATION_ERROR)

        setCancellation(uid, { status: 'pending', type: 'hard', ...cancellation, isMined: true })
        trackEvent('order_cancel', { chainId, cancellationType: 'hard', result: 'cancelled' })
        await queryClient.invalidateQueries({ queryKey: [RWA_QUERY_KEY_ROOT, 'open-orders'] })
      } catch (err: unknown) {
        const error = normalizeError(err)

        const isRejected = isUserRejection(error)

        setCancellation(uid, isRejected ? null : { status: 'failed', type, error: getErrorMessage(error) })
        trackEvent('order_cancel', { chainId, cancellationType: type, result: isRejected ? 'rejected' : 'failed' })
      }
    },
    [config, queryClient, setCancellation],
  )
}

export function useOrderCancellation(uid: string): OrderCancellation | undefined {
  return useAtomValue(orderCancellationsAtom)[uid]
}

function getErrorMessage(error: Error): string {
  return error instanceof BaseError ? error.shortMessage : error.message
}

function isUserRejection(error: Error & { code?: number }): boolean {
  if (error instanceof BaseError) return !!error.walk((cause) => cause instanceof UserRejectedRequestError)

  return error.code === USER_REJECTED_CODE
}
