import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import type { DcaSchedule } from '../../utils/dcaSchedule.utils'

export function DcaTopUp({ schedule, funded }: { schedule: DcaSchedule; funded: bigint }): ReactNode {
  const { i18n } = useLingui()
  const { startTime, timeInterval, span } = schedule.orderFields
  if (!startTime && funded === 0n) {
    return <Trans>Top up now for the first trade. You can still set up this plan.</Trans>
  }

  const { start } = getTwapPartWindow(schedule.firstWindowStart, Number(funded), { t: timeInterval, span })
  const date = new Date(start * 1000).toLocaleString(i18n.locale, { dateStyle: 'medium', timeStyle: 'short' })
  return <Trans>If every trade fills, top up before {date}.</Trans>
}
