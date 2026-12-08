import { ReactNode, useCallback, useEffect } from 'react'

import { Dialog } from '@cowprotocol/ui'
import { useWalletInfo } from '@cowprotocol/wallet'

import { useOrderIdForSurplusModal, useRemoveOrderFromSurplusQueue } from 'entities/surplusModal'

import { useOrder } from 'legacy/state/orders/hooks'

import { useTradeConfirmState } from 'modules/trade'

import { useOrderProgressBarProps } from '../../hooks/useOrderProgressBarProps'
import { OrderSubmittedContent } from '../OrderSubmittedContent'

export function SurplusModalSetup(): ReactNode {
  const orderId = useOrderIdForSurplusModal()
  const removeOrderId = useRemoveOrderFromSurplusQueue()

  const { chainId } = useWalletInfo()
  const order = useOrder({ id: orderId, chainId })

  const { props: progressBarProps } = useOrderProgressBarProps(chainId, order)
  const { isProgressBarSetup } = progressBarProps

  const { isOpen: isConfirmationModalOpen, transactionHash } = useTradeConfirmState()

  const onDismiss = useCallback(() => {
    orderId && removeOrderId(orderId)
  }, [orderId, removeOrderId])

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) onDismiss()
    },
    [onDismiss],
  )

  const isOpen =
    !!orderId &&
    // Open when confirmation modal is closed OR the order we are trying to show is not the one in display
    (!isConfirmationModalOpen || (!!transactionHash && transactionHash !== orderId)) &&
    // Open when the progress bar is active
    isProgressBarSetup

  useEffect(() => {
    // If we should NOT show the screen, remove the orderId from the queue
    if (
      orderId &&
      // Don't remove it while the modal is open
      !isOpen &&
      // Remove when the confirmation is open and the current order is already in display
      isConfirmationModalOpen &&
      transactionHash === orderId
    ) {
      removeOrderId(orderId)
    }
  }, [orderId, transactionHash, isOpen, order?.status, removeOrderId, isConfirmationModalOpen])

  if (!orderId) {
    return null
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={handleOpenChange} maxWidth="470px" maxHeight="90vh">
      <OrderSubmittedContent onDismiss={onDismiss} orderId={orderId} />
    </Dialog>
  )
}
