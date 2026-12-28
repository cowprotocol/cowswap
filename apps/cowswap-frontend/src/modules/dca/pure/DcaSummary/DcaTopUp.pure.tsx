import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import type { DcaSchedule } from '../../utils/dcaSchedule.utils'

interface DcaTopUpProps {
  schedule: DcaSchedule
  funded: bigint
  compact?: boolean
}

export function DcaTopUp({ schedule, funded, compact = false }: DcaTopUpProps): ReactNode {
  const { i18n } = useLingui()
  const { startTime, timeInterval, span, sellAmount, numOfParts } = schedule.orderFields
  const fundedTrades = Number(funded)
  const token = sellAmount.currency.symbol
  if (!startTime && funded === 0n) {
    return compact ? (
      <Trans>
        Your balance covers {fundedTrades} out of {numOfParts} buys, so add {token} before the first buy.
      </Trans>
    ) : (
      <Trans>Top up now for the first trade. You can still set up this plan.</Trans>
    )
  }

  const { start } = getTwapPartWindow(schedule.firstWindowStart, fundedTrades, { t: timeInterval, span })
  const date = new Date(start * 1000).toLocaleString(
    i18n.locale,
    compact ? { month: 'short', day: 'numeric' } : { dateStyle: 'medium', timeStyle: 'short' },
  )
  return compact ? (
    <Trans>
      Your balance covers {fundedTrades} out of {numOfParts} buys, so add {token} before {date}.
    </Trans>
  ) : (
    <Trans>If every trade fills, top up before {date}.</Trans>
  )
}
