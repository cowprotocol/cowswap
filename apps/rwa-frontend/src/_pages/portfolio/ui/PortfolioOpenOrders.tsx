import { type ReactNode, useState } from 'react'

import { isWaitingForOpenOrders } from '../lib/isWaitingForOpenOrders'

import type { Portfolio } from '../model/usePortfolio'

import { OpenOrdersTable } from '@/widgets/account'

export function PortfolioOpenOrders({ portfolio }: { portfolio: Portfolio }): ReactNode {
  const { orders, getTokenLogoUrl } = portfolio
  const [openedAt] = useState(() => Date.now())

  return (
    <OpenOrdersTable
      orders={isWaitingForOpenOrders(orders, openedAt) ? undefined : orders.data}
      error={orders.isFetching ? null : orders.error}
      emptyText="No open orders"
      getLogoUrl={getTokenLogoUrl}
    />
  )
}
