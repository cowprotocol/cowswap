import { useAtomValue, useSetAtom } from 'jotai'
import { ReactNode, useCallback, useEffect } from 'react'

import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { useWalletDetails, useWalletInfo } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'
import { Plural, Trans } from '@lingui/react/macro'
import { ordersToCancelAtom, updateOrdersToCancelAtom } from 'entities/ordersToCancel/ordersToCancel.atom'
import { Trash2 } from 'react-feather'

import { MAX_SOLANA_BATCH_CANCEL_ORDERS } from 'common/constants/common'
import { useCancelOrder } from 'common/hooks/useCancelOrder'
import { useMultipleOrdersCancellation } from 'common/hooks/useMultipleOrdersCancellation'
import { isOrderCancellable } from 'common/utils/isOrderCancellable'
import { isOrderOffChainCancellable } from 'common/utils/isOrderOffChainCancellable'
import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import * as styledEl from './MultipleCancellationMenu.styled'

import { ordersTableStateAtom } from '../../state/ordersTable.atoms'
import { OrderTableItem } from '../../state/ordersTable.types'
import { isParsedOrder } from '../../utils/orderTableGroupUtils'

interface MultipleCancellationMenuProps {
  pendingOrders: ParsedOrder[]
}

export function MultipleCancellationMenu({ pendingOrders }: MultipleCancellationMenuProps): ReactNode {
  const { chainId } = useWalletInfo()
  const { allowsOffchainSigning } = useWalletDetails()
  const { reduxOrders, orders: tableOrders } = useAtomValue(ordersTableStateAtom)
  const ordersToCancel = useAtomValue(ordersToCancelAtom)
  const updateOrdersToCancel = useSetAtom(updateOrdersToCancelAtom)
  const cancelOrder = useCancelOrder()
  const multipleCancellation = useMultipleOrdersCancellation()

  const isSolana = isSolanaChain(chainId)
  const ordersToCancelCount = ordersToCancel.length || 0

  // Solana cancellation is always one on-chain transaction (no off-chain/EIP-712 signature concept),
  // so eligibility is just "not already cancelled/cancelling" rather than requiring off-chain signing.
  const cancellableOrders = isSolana
    ? pendingOrders.filter(isOrderCancellable)
    : pendingOrders.filter(isOrderOffChainCancellable)

  const openSingleCancellation = useCallback(
    (orderId: string, parsedOrder: ParsedOrder | undefined): boolean => {
      const rawOrder = parsedOrder?.cancellationOrder ?? reduxOrders.find((order) => order.id === orderId)
      const showCancellationModal = rawOrder ? cancelOrder(rawOrder) : null

      if (!showCancellationModal) return false

      showCancellationModal()
      return true
    },
    [cancelOrder, reduxOrders],
  )

  // Solana batch cancellation bundles the orders into a single transaction, so "cancel all" is capped
  // the same way manual selection is (see useOrderActions) to keep that transaction from overflowing.
  const cancelAllPendingOrders = useCallback(() => {
    const ordersForCancelAll = isSolana ? cancellableOrders.slice(0, MAX_SOLANA_BATCH_CANCEL_ORDERS) : pendingOrders
    const singleOrder = ordersForCancelAll.length === 1 ? ordersForCancelAll[0] : undefined

    if (singleOrder && openSingleCancellation(singleOrder.id, singleOrder)) return

    multipleCancellation(ordersForCancelAll)
  }, [cancellableOrders, isSolana, multipleCancellation, openSingleCancellation, pendingOrders])

  const cancelSelectedOrders = useCallback(() => {
    const selectedOrder = ordersToCancel.length === 1 ? ordersToCancel[0] : undefined

    if (selectedOrder) {
      const parsedOrder =
        pendingOrders.find((order) => order.id === selectedOrder.id) ?? findParsedOrder(tableOrders, selectedOrder.id)

      if (openSingleCancellation(selectedOrder.id, parsedOrder)) return
    }

    multipleCancellation(ordersToCancel)
  }, [multipleCancellation, openSingleCancellation, ordersToCancel, pendingOrders, tableOrders])

  const clearSelection = useCallback(() => {
    updateOrdersToCancel([])
  }, [updateOrdersToCancel])

  // Enable checkboxes displaying in the orders table once
  useEffect(() => {
    clearSelection()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (cancellableOrders.length === 0 || (!isSolana && !allowsOffchainSigning)) return null

  return (
    <styledEl.Wrapper hasSelectedItems={!!ordersToCancelCount}>
      {ordersToCancelCount ? (
        <>
          <styledEl.ActionButton onClick={cancelSelectedOrders}>
            <Trash2 size={14} />{' '}
            <Plural
              value={ordersToCancelCount}
              one="Cancel # selected"
              few="Cancel # selected"
              many="Cancel # selected"
              other="Cancel # selected"
            />
          </styledEl.ActionButton>
          {isSolana && ordersToCancelCount >= MAX_SOLANA_BATCH_CANCEL_ORDERS && (
            <styledEl.TextButton
              as="span"
              title={t`Up to ${MAX_SOLANA_BATCH_CANCEL_ORDERS} orders can be cancelled together`}
            >
              <Trans>Max reached</Trans>
            </styledEl.TextButton>
          )}
          <styledEl.TextButton onClick={clearSelection}>
            <Trans>Clear selection</Trans>
          </styledEl.TextButton>
        </>
      ) : (
        <styledEl.CancelAllButton onClick={cancelAllPendingOrders}>
          <Trans>Cancel all</Trans>
        </styledEl.CancelAllButton>
      )}
    </styledEl.Wrapper>
  )
}

function findParsedOrder(items: OrderTableItem[], orderId: string): ParsedOrder | undefined {
  for (const item of items) {
    if (isParsedOrder(item)) {
      if (item.id === orderId) return item
      continue
    }

    if (item.parent.id === orderId) return item.parent

    const childOrder = item.children.find((order) => order.id === orderId)
    if (childOrder) return childOrder
  }

  return undefined
}
