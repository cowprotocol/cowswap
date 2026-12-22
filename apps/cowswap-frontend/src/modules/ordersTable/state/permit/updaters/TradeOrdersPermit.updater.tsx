import { ReactNode } from 'react'

import { OrderClass } from '@cowprotocol/types'
import { useWalletInfo } from '@cowprotocol/wallet'

import { TradeType } from 'common/modules/tradeNavigation'
import { GenericOrder } from 'common/types'

import { OrdersPermitUpdater } from './OrdersPermit.updater'

import { usePendingOrdersFillability } from '../../../hooks/usePendingOrdersFillability'

export function TradeOrdersPermitUpdater(): ReactNode {
  const { account } = useWalletInfo()
  const pendingOrdersFillability = usePendingOrdersFillability(OrderClass.MARKET)
  const orders = Object.values(pendingOrdersFillability)
    .map((fillability) => fillability?.order)
    .filter((order): order is GenericOrder => !!order)

  return account ? <OrdersPermitUpdater orders={orders} tradeType={TradeType.SWAP} /> : null
}
