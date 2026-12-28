import { type ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaSummary.styled'

import { CADENCE_SUMMARY, DCA_START_FORMAT, type DcaCadenceKey, DcaSchedule } from '../../utils/dcaSchedule.utils'

interface DcaSummaryTextProps {
  schedule: DcaSchedule
  cadenceKey: DcaCadenceKey
  side: 'cap' | 'floor'
  sellSymbol?: string
  buySymbol?: string
}

export function DcaSummaryText({ schedule, cadenceKey, side, sellSymbol, buySymbol }: DcaSummaryTextProps): ReactNode {
  const { i18n } = useLingui()
  const cadence = i18n._(CADENCE_SUMMARY[cadenceKey])
  const parts = schedule.orderFields.numOfParts
  const maxSpend = schedule.orderFields.sellAmount.toSignificant(8)
  const sellEach = schedule.orderFields.sellAmount.divide(parts).toSignificant(8)
  const endDate = new Date(schedule.validTo * 1000).toLocaleDateString(i18n.locale, { month: 'short', day: 'numeric' })
  const { startTime } = schedule.orderFields
  const start = startTime ? new Date(startTime * 1000).toLocaleString(i18n.locale, DCA_START_FORMAT) : null
  const timing = start ? (
    <Trans>
      starting <strong>{start}</strong>, until about <strong>{endDate}</strong>
    </Trans>
  ) : (
    <Trans>
      until about <strong>{endDate}</strong>
    </Trans>
  )
  return (
    <styledEl.SummaryText>
      {side === 'floor' ? (
        <Trans>
          You sell{' '}
          <strong>
            {sellEach} {sellSymbol} {cadence}, {parts} times
          </strong>{' '}
          for {buySymbol}, {timing}. You spend at most{' '}
          <strong>
            {maxSpend} {sellSymbol}
          </strong>
          .
        </Trans>
      ) : (
        <Trans>
          You buy {buySymbol} with{' '}
          <strong>
            {sellEach} {sellSymbol} {cadence}, {parts} times
          </strong>
          , {timing}. You spend at most{' '}
          <strong>
            {maxSpend} {sellSymbol}
          </strong>
          .
        </Trans>
      )}
    </styledEl.SummaryText>
  )
}
