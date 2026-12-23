import { type ReactNode, useState } from 'react'

import { isWaitingForTabData } from '../lib/isWaitingForTabData'

import type { Portfolio } from '../model/usePortfolio'

import { ActivityTable } from '@/widgets/account'

export function PortfolioActivity({ portfolio }: { portfolio: Portfolio }): ReactNode {
  const { activity, getTokenLogoUrl } = portfolio
  const [openedAt] = useState(() => Date.now())

  return (
    <ActivityTable
      activity={isWaitingForTabData(activity, openedAt) ? undefined : activity.data}
      error={activity.isFetching ? null : activity.error}
      isRefreshing={activity.isFetching && activity.dataUpdatedAt < openedAt}
      emptyText="No activity yet"
      getLogoUrl={getTokenLogoUrl}
    />
  )
}
