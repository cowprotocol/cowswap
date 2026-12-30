import { useAtomValue, useSetAtom } from 'jotai'
import { ReactNode, useCallback, useEffect } from 'react'

import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { useWalletDetails, useWalletInfo } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'
import { Plural, Trans } from '@lingui/react/macro'
import { ordersToCancelAtom, updateOrdersToCancelAtom } from 'entities/ordersToCancel/ordersToCancel.atom'
import { Trash2 } from 'react-feather'

import { MAX_SOLANA_BATCH_CANCEL_ORDERS } from 'common/constants/common'
import { useMultipleOrdersCancellation } from 'common/hooks/useMultipleOrdersCancellation'
import { isOrderCancellable } from 'common/utils/isOrderCancellable'
import { isOrderOffChainCancellable } from 'common/utils/isOrderOffChainCancellable'
import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import * as styledEl from './MultipleCancellationMenu.styled'

import { useGetShowCancellationModal } from '../../hooks/useGetShowCancellationModal'
import { ordersTableStateAtom } from '../../state/ordersTable.atoms'
import { getCancelAllMenuRoute, getCancelSelectedMenuRoute } from '../../utils/getMenuCancellationRoute'

interface MultipleCancellationMenuProps {
  pendingOrders: ParsedOrder[]
}

export function MultipleCancellationMenu({ pendingOrders }: MultipleCancellationMenuProps): ReactNode {
  const { chainId } = useWalletInfo()
  const { allowsOffchainSigning } = useWalletDetails()
  const { orders: tableOrders } = useAtomValue(ordersTableStateAtom)
  const ordersToCancel = useAtomValue(ordersToCancelAtom)
  const updateOrdersToCancel = useSetAtom(updateOrdersToCancelAtom)
  const getShowCancellationModal = useGetShowCancellationModal()
  const multipleCancellation = useMultipleOrdersCancellation()

  const isSolana = isSolanaChain(chainId)
  const ordersToCancelCount = ordersToCancel.length || 0

  // Solana cancellation is always one on-chain transaction (no off-chain/EIP-712 signature concept),
  // so eligibility is just "not already cancelled/cancelling" rather than requiring off-chain signing.
  const cancellableOrders = isSolana
    ? pendingOrders.filter(isOrderCancellable)
    : pendingOrders.filter(isOrderOffChainCancellable)

  const openSingleCancellation = useCallback(
    (order: ParsedOrder): boolean => {
      const showCancellationModal = getShowCancellationModal(order)

      if (!showCancellationModal) return false

      showCancellationModal()
      return true
    },
    [getShowCancellationModal],
  )

  const cancelAllPendingOrders = useCallback(() => {
    const { singleOrder, bulkOrders } = getCancelAllMenuRoute({
      pendingOrders,
      cancellableOrders,
      isSolana,
    })

    if (singleOrder && openSingleCancellation(singleOrder)) return

    multipleCancellation(bulkOrders)
  }, [cancellableOrders, isSolana, multipleCancellation, openSingleCancellation, pendingOrders])

  const cancelSelectedOrders = useCallback(() => {
    const { singleOrder, bulkOrders } = getCancelSelectedMenuRoute({
      ordersToCancel,
      pendingOrders,
      tableOrders,
    })

    if (singleOrder && openSingleCancellation(singleOrder)) return

    multipleCancellation(bulkOrders)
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
