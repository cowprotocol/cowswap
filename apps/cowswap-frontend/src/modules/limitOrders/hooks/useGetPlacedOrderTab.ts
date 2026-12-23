import { useAtomValue } from 'jotai'
import { useCallback } from 'react'

import { isSmartContractWalletAtom, useWalletInfo } from '@cowprotocol/wallet'

import { OrderTabId } from 'entities/routes/routes.atom'
import { useStore } from 'react-redux'

import { AppState } from 'legacy/state'
import { OrderStatus, PENDING_STATES } from 'legacy/state/orders/actions'
import { getOrderByIdFromState } from 'legacy/state/orders/helpers'

/** Reads the stored status when called, since an order can change state while its placement is still resolving. */
export function useGetPlacedOrderTab(isApprovalBundle: boolean): (orderId: string | null) => OrderTabId {
  const { chainId } = useWalletInfo()
  const store = useStore<AppState>()
  const isSigningOrder = useAtomValue(isSmartContractWalletAtom) || isApprovalBundle

  return useCallback(
    (orderId) => {
      const status = orderId && getOrderByIdFromState(store.getState().orders?.[chainId], orderId)?.order.status

      if (!status) return isSigningOrder ? OrderTabId.SIGNING : OrderTabId.OPEN
      if (status === OrderStatus.PRESIGNATURE_PENDING) return OrderTabId.SIGNING

      return PENDING_STATES.includes(status) ? OrderTabId.OPEN : OrderTabId.HISTORY
    },
    [chainId, store, isSigningOrder],
  )
}
