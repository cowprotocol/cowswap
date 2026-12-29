import { useAtomValue } from 'jotai'
import { useCallback } from 'react'

import { isSmartContractWalletAtom, useWalletInfo } from '@cowprotocol/wallet'

import { OrderTabId } from 'entities/routes/routes.atom'
import { useStore } from 'react-redux'

import type { AppState } from 'legacy/state'
import { getOrderByIdFromState } from 'legacy/state/orders/helpers'

import { getPlacedOrderTab } from '../utils/getPlacedOrderTab.utils'

/** Reads the stored status when called, since an order can change state while its placement is still resolving. */
export function useGetPlacedOrderTab(isApprovalBundle: boolean): (orderId: string | null) => OrderTabId {
  const { chainId } = useWalletInfo()
  const store = useStore<AppState>()
  const isSigningOrder = useAtomValue(isSmartContractWalletAtom) || isApprovalBundle

  return useCallback(
    (orderId) => {
      const order = orderId ? getOrderByIdFromState(store.getState().orders?.[chainId], orderId)?.order : undefined

      return getPlacedOrderTab(order?.status, isSigningOrder)
    },
    [chainId, store, isSigningOrder],
  )
}
