import { useId, type ReactNode } from 'react'

import { Plural, Trans } from '@lingui/react/macro'
import { ArrowRight, ChevronDown } from 'react-feather'

import type { DcaPriceProtectionKind } from 'modules/dca'

import { DcaOrderMetrics } from './DcaOrderMetrics.pure'
import { DcaOrderProgress } from './DcaOrderProgress.pure'
import { DcaOrderTerms } from './DcaOrderTerms.pure'
import { DcaOrderTotal } from './DcaOrderTotal.pure'
import * as styledEl from './styles'

import type { DcaPartCounts } from '../../dcaOrder.types'

export interface DcaOrderCardProps extends Partial<DcaPartCounts> {
  sellSymbol: string
  buySymbol: string
  tokenPair?: ReactNode
  partSellAmount: string
  cadence: string
  priceProtectionKind: DcaPriceProtectionKind
  priceLimit?: string
  safe?: boolean
  isScheduled?: boolean
  onOpenTrade?(): void
  surplusUsd?: string
  next?: string
  nextDetail?: string
  totalReceived?: ReactNode
  totalSold?: string
  hideToggle?: boolean
  toggleLabel?: string
  avgFill?: ReactNode
  surplus?: ReactNode
  warningTone?: 'warning' | 'danger' | 'neutral'
  tradeCount?: number
  status: ReactNode
  numOfParts: number
  history?: boolean
  recipient?: ReactNode
  expanded: boolean
  onToggle(): void
  onViewPastTrades?(): void
  mobileAction?: ReactNode
  actions?: ReactNode
  warning?: ReactNode
  details?: ReactNode
}

export function DcaOrderCard(props: DcaOrderCardProps): ReactNode {
  const {
    status,
    recipient,
    expanded,
    onToggle,
    actions,
    warning,
    warningTone,
    details,
    tradeCount,
    onViewPastTrades,
    mobileAction,
  } = props
  const detailsId = useId()
  const hasMobileDetails = !!(onViewPastTrades || props.onOpenTrade)
  return (
    <styledEl.Container>
      <styledEl.Card data-expanded={expanded} data-tone={warning ? (warningTone ?? 'warning') : undefined}>
        <styledEl.Summary data-history={props.history}>
          <DcaOrderTerms {...props} />
          {props.history ? (
            <DcaOrderTotal {...props} />
          ) : (
            <DcaOrderProgress
              numOfParts={props.numOfParts}
              filled={props.filled}
              skipped={props.skipped}
              open={props.open}
              scheduled={props.scheduled}
              warning={warning}
            />
          )}
          <styledEl.Status>{status}</styledEl.Status>
          {!props.hideToggle && (
            <styledEl.Toggle
              data-past-link={hasMobileDetails}
              type="button"
              aria-expanded={expanded}
              aria-controls={expanded ? detailsId : undefined}
              onClick={onToggle}
            >
              {props.toggleLabel ??
                (tradeCount === undefined ? (
                  <Trans>Details</Trans>
                ) : (
                  <Plural value={tradeCount} one="# trade" other="# trades" />
                ))}
              <ChevronDown size={16} aria-hidden />
            </styledEl.Toggle>
          )}
          <styledEl.Actions data-actions>{actions}</styledEl.Actions>
          {mobileAction && <styledEl.MobileAction>{mobileAction}</styledEl.MobileAction>}
          {!props.hideToggle && onViewPastTrades && (
            <styledEl.PastTrades type="button" onClick={onViewPastTrades}>
              <span>
                <Trans>Past trades</Trans> {tradeCount !== undefined && `(${tradeCount})`}
              </span>
              <ArrowRight size={16} aria-hidden />
            </styledEl.PastTrades>
          )}
        </styledEl.Summary>
        {expanded && !props.hideToggle && (
          <styledEl.Details id={detailsId} data-past-link={hasMobileDetails}>
            {!props.isScheduled && (
              <DcaOrderMetrics
                totalReceived={props.totalReceived}
                avgFill={props.avgFill}
                surplus={props.surplus}
                surplusUsd={props.surplusUsd}
                recipient={recipient}
              />
            )}
            {details}
          </styledEl.Details>
        )}
      </styledEl.Card>
    </styledEl.Container>
  )
}
