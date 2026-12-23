import { type ReactNode, useState } from 'react'

import { isWaitingForTabData } from '../lib/isWaitingForTabData'

import type { Portfolio } from '../model/usePortfolio'

import { OpenOrdersTable } from '@/widgets/account'

export function PortfolioOpenOrders({ portfolio }: { portfolio: Portfolio }): ReactNode {
  const { orders, getTokenLogoUrl } = portfolio
  const [openedAt] = useState(() => Date.now())

  return (
    <OpenOrdersTable
      orders={isWaitingForTabData(orders, openedAt) ? undefined : orders.data}
      error={orders.isFetching ? null : orders.error}
      isRefreshing={orders.isFetching && orders.dataUpdatedAt < openedAt}
      emptyText="No open orders"
      getLogoUrl={getTokenLogoUrl}
    />
  )
}
