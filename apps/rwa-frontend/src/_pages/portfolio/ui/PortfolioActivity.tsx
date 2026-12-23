import { type ReactNode, useEffect, useState } from 'react'

import { isWaitingForTabData } from '../lib/isWaitingForTabData'

import type { Portfolio } from '../model/usePortfolio'

import { ActivityTable } from '@/widgets/account'

export function PortfolioActivity({ portfolio }: { portfolio: Portfolio }): ReactNode {
  const { activity, refreshActivity, getTokenLogoUrl } = portfolio
  const [openedAt] = useState(() => Date.now())

  useEffect(refreshActivity, [refreshActivity])

  return (
    <ActivityTable
      activity={isWaitingForTabData(activity, openedAt) ? undefined : activity.data}
      error={activity.isFetching ? null : activity.error}
      emptyText="No activity yet"
      getLogoUrl={getTokenLogoUrl}
    />
  )
}
