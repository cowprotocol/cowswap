import { useSetAtom } from 'jotai'
import { useCallback } from 'react'

import { updateOrdersToCancelAtom } from 'entities/ordersToCancel/ordersToCancel.atom'

import { useOpenModal } from 'legacy/state/application/hooks'
import { ApplicationModal } from 'legacy/state/application/reducer'

import { CancellableOrder } from 'common/utils/isOrderCancellable'

import { confirmBeforeOrdersCancel } from './confirmBeforeOrdersCancel'

export function useMultipleOrdersCancellation(): (orders: CancellableOrder[]) => void {
  const setOrdersToCancel = useSetAtom(updateOrdersToCancelAtom)
  const openModal = useOpenModal(ApplicationModal.MULTIPLE_CANCELLATION)

  return useCallback(
    (orders: CancellableOrder[]) => {
      void (async () => {
        const isWidgetHookPassed = await confirmBeforeOrdersCancel(orders)

        if (!isWidgetHookPassed) {
          return
        }

        setOrdersToCancel(orders)
        openModal()
      })()
    },
    [openModal, setOrdersToCancel],
  )
}
