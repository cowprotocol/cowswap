import { type ReactNode, useEffect } from 'react'

import type { Portfolio } from '../model/usePortfolio'

import { ActivityTable, isWaitingForActivity } from '@/widgets/account'

interface PortfolioActivityProps {
  portfolio: Portfolio
  openedAt: number
}

export function PortfolioActivity({ portfolio, openedAt }: PortfolioActivityProps): ReactNode {
  const { activity, refreshActivity, getTokenLogoUrl } = portfolio

  useEffect(refreshActivity, [refreshActivity])

  return (
    <ActivityTable
      activity={isWaitingForActivity(activity, openedAt) ? undefined : activity.data}
      error={activity.isFetching ? null : activity.error}
      emptyText="No activity yet"
      getLogoUrl={getTokenLogoUrl}
    />
  )
}
