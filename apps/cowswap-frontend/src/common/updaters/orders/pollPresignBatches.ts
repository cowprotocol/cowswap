import { Config } from 'wagmi'
import { getCallsStatus, getConnection } from 'wagmi/actions'

import { normalizeError, withTimeout } from '@cowprotocol/common-utils'
import { areAddressesEqual, SupportedChainId } from '@cowprotocol/cow-sdk'

import type { AppDispatch } from 'legacy/state'
import { type Order, OrderStatus, resolvePresignBatch } from 'legacy/state/orders/actions'

const POLL_TIMEOUT = 10_000

const inFlightBatchIds = new Set<string>()

export async function pollPresignBatches(
  config: Config,
  chainId: SupportedChainId,
  orders: Order[],
  dispatch: AppDispatch,
): Promise<void> {
  const { address, connector, chainId: connectedChainId } = getConnection(config)
  if (!address || !connector || connectedChainId !== chainId) return

  await Promise.all(
    orders.map(async (order) => {
      const batch = getPendingBatch(order, connector.id, address)
      if (!batch || inFlightBatchIds.has(batch.id)) return

      inFlightBatchIds.add(batch.id)

      try {
        const request = getCallsStatus(config, { id: batch.id, connector }).then((result) => {
          if (result.id !== batch.id || result.chainId !== chainId) return

          if (!isSameConnection(config, connector.uid, chainId, address)) return

          const status = getTerminalStatus(result)
          if (status) {
            dispatch(resolvePresignBatch({ chainId, orderId: order.id, batchId: batch.id, status }))
          }
        })

        // The timeout only allows a retry in case the wallet never answers. A late answer is still applied.
        await withTimeout(request, {
          timeout: POLL_TIMEOUT,
          timeoutMessage: 'Presign batch status request timed out',
        })
      } catch (err: unknown) {
        // A disconnected wallet or failed RPC is not evidence that the batch failed.
        console.debug('[PendingOrdersUpdater] Could not fetch presign batch status', normalizeError(err))
      } finally {
        inFlightBatchIds.delete(batch.id)
      }
    }),
  )
}

function getPendingBatch(order: Order, connectorId: string, address: string): Order['presignBatch'] {
  const batch = order.presignBatch
  if (order.status !== OrderStatus.PRESIGNATURE_PENDING || !batch) return
  if (batch.connectorId !== connectorId || !areAddressesEqual(order.owner, address)) return
  return batch
}

function getTerminalStatus(result: Awaited<ReturnType<typeof getCallsStatus>>): 'success' | 'failure' | undefined {
  if (result.status === 'failure') return 'failure'
  // An atomic bundle is complete only when all its calls succeeded.
  if (
    result.status === 'success' &&
    result.atomic &&
    result.receipts?.length &&
    result.receipts.every((receipt) => receipt.status === 'success')
  )
    return 'success'
  return undefined
}

function isSameConnection(config: Config, connectorUid: string, chainId: number, address: string): boolean {
  const current = getConnection(config)
  return (
    current.connector?.uid === connectorUid &&
    current.chainId === chainId &&
    !!current.address &&
    areAddressesEqual(current.address, address)
  )
}
