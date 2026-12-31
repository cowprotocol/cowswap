import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './styles'

import { tradeDateLabel } from '../../utils/dcaTradeHistory.utils'
import { DcaOrderMetrics } from '../DcaOrderCard/DcaOrderMetrics.pure'
import { DcaProgressBar } from '../DcaOrderCard/DcaProgressBar.pure'

import type { DcaPastTradesPlan } from '../../dcaPastTrades.types'

interface DcaPastTradesSummaryProps {
  plan: DcaPastTradesPlan
}

export function DcaPastTradesSummary(props: DcaPastTradesSummaryProps): ReactNode {
  const {
    numOfParts,
    filled,
    skipped,
    open,
    scheduled,
    until,
    priceLimit,
    priceProtectionKind,
    buySymbol,
    sellSymbol,
    totalReceived,
    avgFill,
    surplus,
  } = props.plan
  const { t, i18n } = useLingui()
  const isCap = priceProtectionKind === 'cap'
  const percent = filled !== undefined && numOfParts > 0 ? Math.round((filled / numOfParts) * 100) : undefined
  const date = until && tradeDateLabel(until, i18n.locale, true)
  return (
    <styledEl.Summary>
      <styledEl.Line>
        <strong>
          {percent === undefined ? (
            '—'
          ) : (
            <Trans>
              {filled} of {numOfParts} filled ({percent}%)
            </Trans>
          )}
        </strong>
        {priceLimit && (
          <span>
            {isCap ? t`Max buy` : t`Min sell`} {priceLimit} {isCap ? sellSymbol : buySymbol}/
            {isCap ? buySymbol : sellSymbol}
          </span>
        )}
      </styledEl.Line>
      <DcaProgressBar numOfParts={numOfParts} filled={filled} skipped={skipped} />
      <span>
        {skipped !== undefined && <Trans>{skipped} skipped</Trans>}
        {open !== undefined && (
          <>
            {skipped !== undefined && ' · '}
            <Trans>{open} open</Trans>
          </>
        )}
        {scheduled !== undefined && (
          <>
            {(open !== undefined || skipped !== undefined) && ' · '}
            <Trans>{scheduled} scheduled</Trans>
          </>
        )}
        {date && !!scheduled && (
          <>
            {' '}
            <Trans>until {date}</Trans>
          </>
        )}
      </span>
      <DcaOrderMetrics
        totalReceived={totalReceived}
        avgFill={avgFill}
        surplus={surplus}
        surplusUsd={props.plan.surplusUsd}
      />
    </styledEl.Summary>
  )
}
