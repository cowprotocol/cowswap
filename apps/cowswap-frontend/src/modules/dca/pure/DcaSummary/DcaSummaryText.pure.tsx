import { type ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaSummary.styled'

import { CADENCE_SUMMARY, DCA_START_FORMAT, type DcaCadenceKey, DcaSchedule } from '../../utils/dcaSchedule.utils'

import type { DcaPriceProtectionKind } from '../../dcaPrice.types'

interface DcaSummaryTextProps {
  schedule: DcaSchedule
  cadenceKey: DcaCadenceKey
  priceProtectionKind: DcaPriceProtectionKind
  sellSymbol?: string
  buySymbol?: string
}

export function DcaSummaryText(props: DcaSummaryTextProps): ReactNode {
  const { schedule, cadenceKey, priceProtectionKind, sellSymbol, buySymbol } = props
  const { i18n } = useLingui()
  const cadence = i18n._(CADENCE_SUMMARY[cadenceKey])
  const parts = schedule.orderFields.numOfParts
  const maxSpend = schedule.orderFields.sellAmount.toSignificant(8, { groupSeparator: ',' })
  const sellEach = schedule.orderFields.sellAmount.divide(parts).toSignificant(8, { groupSeparator: ',' })
  const endDate = new Date(schedule.lastPartStartTime * 1000).toLocaleDateString(i18n.locale, {
    month: 'short',
    day: 'numeric',
  })
  const startTime = schedule.startsNextBatch ? schedule.firstPartStartTime : schedule.orderFields.startTime
  const start = startTime ? new Date(startTime * 1000).toLocaleString(i18n.locale, DCA_START_FORMAT) : null
  const subject = start ? (
    <Trans>
      From <strong>{start}</strong> (your time), you
    </Trans>
  ) : (
    <Trans>You</Trans>
  )
  return (
    <styledEl.SummaryText>
      {priceProtectionKind === 'floor' ? (
        <Trans>
          {subject} sell{' '}
          <strong>
            {sellEach} {sellSymbol} {cadence}, {parts} times
          </strong>{' '}
          for {buySymbol}, until about <strong>{endDate}</strong>. You sell at most{' '}
          <strong>
            {maxSpend} {sellSymbol}
          </strong>
          .
        </Trans>
      ) : (
        <Trans>
          {subject} buy {buySymbol} with{' '}
          <strong>
            {sellEach} {sellSymbol} {cadence}, {parts} times
          </strong>
          , until about <strong>{endDate}</strong>. You spend at most{' '}
          <strong>
            {maxSpend} {sellSymbol}
          </strong>
          .
        </Trans>
      )}
    </styledEl.SummaryText>
  )
}
