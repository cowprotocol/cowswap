import type { ReactNode } from 'react'

import type { Portfolio } from '../model/usePortfolio'

import { OpenOrdersTable } from '@/widgets/account'

interface PortfolioOpenOrdersProps {
  portfolio: Portfolio
  isLoading: boolean
}

export function PortfolioOpenOrders({ portfolio, isLoading }: PortfolioOpenOrdersProps): ReactNode {
  const { orders, getTokenLogoUrl } = portfolio

  return (
    <OpenOrdersTable
      orders={isLoading ? undefined : orders.data}
      error={orders.isFetching ? null : orders.error}
      emptyText="No open orders"
      getLogoUrl={getTokenLogoUrl}
    />
  )
}
