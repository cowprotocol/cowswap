import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import { DCA_START_FORMAT, type DcaSchedule } from '../../utils/dcaSchedule.utils'

interface DcaTopUpProps {
  schedule: DcaSchedule
  balance: string
  fundedParts: bigint
}

export function DcaTopUp(props: DcaTopUpProps): ReactNode {
  const { schedule, fundedParts, balance } = props
  const { i18n } = useLingui()
  const { startTime, timeInterval, span, sellAmount, numOfParts } = schedule.orderFields
  const fundedPartCount = Number(fundedParts)
  const token = sellAmount.currency.symbol
  if (!startTime && fundedParts === 0n) {
    return (
      <Trans>
        Your {balance} {token} covers 0 of {numOfParts} buys. Buys skip until you add {token}.
      </Trans>
    )
  }

  const { start } = getTwapPartWindow(schedule.firstPartStartTime, fundedPartCount, { t: timeInterval, span })
  const showTime = !!startTime || schedule.startsNextBatch
  const date = new Date(start * 1000).toLocaleString(
    i18n.locale,
    showTime ? DCA_START_FORMAT : { month: 'short', day: 'numeric' },
  )
  return showTime ? (
    <Trans>
      Your {balance} {token} covers {fundedPartCount} of {numOfParts} buys. Add {token} before {date}.
    </Trans>
  ) : (
    <Trans>
      Your {balance} {token} covers {fundedPartCount} of {numOfParts} buys, so add {token} before {date}.
    </Trans>
  )
}
