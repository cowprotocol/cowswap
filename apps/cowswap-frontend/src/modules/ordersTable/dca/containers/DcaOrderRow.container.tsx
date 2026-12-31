import { useState, type ReactNode } from 'react'

import type { Currency, Price } from '@cowprotocol/currency'
import { ButtonPrimary } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'

import type { TwapOrderItem } from 'modules/twap'

import { CurrencyLogoPair } from 'common/pure/CurrencyLogoPair'

import { DcaActionWarning } from './DcaActionWarning.container'
import { DcaOrderActions } from './DcaOrderActions.container'
import { DcaPastTrades } from './DcaPastTrades.container'

import { useDcaNowSeconds } from '../hooks/useDcaNowSeconds'
import { useDcaRecipient } from '../hooks/useDcaRecipient'
import { useDcaSurplusUsd } from '../hooks/useDcaSurplusUsd'
import { DcaOrderCard } from '../pure/DcaOrderCard/DcaOrderCard.pure'
import { DcaOrderStatus } from '../pure/DcaOrderCard/DcaOrderStatus.pure'
import { DcaOrderParts } from '../pure/DcaOrderParts/DcaOrderParts.pure'
import { getDcaActionWarning, type DcaWarningParams } from '../utils/dcaActionWarning.utils'
import { getDcaOrderDates, getEndLabel } from '../utils/dcaOrderDates.utils'
import { getDcaOrderSummary, type DcaOrderSummary } from '../utils/dcaOrderSummary.utils'
import { getPastTrades } from '../utils/dcaPastTrades.utils'
import { getPlanNotice } from '../utils/dcaPlanNotice.utils'

import type { OrderActions, OrderTableGroup } from '../../state/ordersTable.types'

interface DcaOrderRowProps extends Omit<DcaWarningParams, 'parent' | 'order'> {
  order: TwapOrderItem
  item: OrderTableGroup
  spotPrice?: Price<Currency, Currency> | null
  history: boolean
  actions: OrderActions
  expanded: boolean
  onToggle(): void
  parts: OrderTableGroup['children']
  loading: boolean
}

const warningTones = {
  signatures: 'neutral',
  safe: 'danger',
  approval: 'warning',
  funding: 'warning',
  both: 'warning',
} as const

export function DcaOrderRow(props: DcaOrderRowProps): ReactNode {
  const { item, order, history, actions, expanded, onToggle, parts, loading } = props
  const [showTrades, setShowTrades] = useState(false)
  const now = useDcaNowSeconds(history)
  const { parent } = item
  const { inputToken, outputToken, receiver } = parent
  const symbol = inputToken.symbol
  const summary = getDcaOrderSummary(item, order, now, parts)
  const { outputUsd, surplusUsd } = useDcaSurplusUsd(outputToken, summary.surplusAmount)
  const { first, filled, priceProtectionKind, cadence } = summary
  const isCap = priceProtectionKind === 'cap'
  const scheduled = !!first && first > now && !history
  const { current, next, nextDetail } = getDcaOrderDates(order, summary, now, history)
  const warningProps = { ...props, parent }
  const warning = history ? undefined : getDcaActionWarning(warningProps)
  const { count, hideToggle } = getTradeVisibility(props, summary, scheduled)
  const canApprove = warning === 'approval' || warning === 'both'
  const blocked = warning === 'safe'
  const view = (): void => setShowTrades(true)
  const { recipient, recipientUrl, display } = useDcaRecipient(receiver, order)
  return (
    <>
      <DcaOrderCard
        {...summary}
        numOfParts={order.order.n}
        history={history}
        next={blocked ? t`Blocked` : next}
        nextDetail={blocked ? getEndLabel(summary.end) : nextDetail}
        safe={!parent.isEoaTwapOrder}
        isScheduled={scheduled}
        surplusUsd={surplusUsd}
        onOpenTrade={current && !blocked ? view : undefined}
        mobileAction={
          canApprove && (
            <ButtonPrimary onClick={() => actions.approveOrderToken(inputToken)}>
              <Trans>Approve {symbol}</Trans>
            </ButtonPrimary>
          )
        }
        tokenPair={<CurrencyLogoPair sellToken={inputToken} buyToken={outputToken} />}
        recipient={display}
        tradeCount={count}
        expanded={expanded}
        onToggle={onToggle}
        toggleLabel={scheduled ? t`View schedule` : undefined}
        hideToggle={hideToggle}
        onViewPastTrades={count === 0 ? undefined : view}
        warning={
          warning ? <DcaActionWarning warning={warning} {...warningProps} /> : getPlanNotice(props, summary, now)
        }
        warningTone={warning ? warningTones[warning] : 'neutral'}
        status={<DcaOrderStatus filled={filled} order={order} warning={warning} scheduled={scheduled} />}
        actions={
          <DcaOrderActions
            order={order}
            parent={parent}
            actions={actions}
            onViewPastTrades={view}
            pastTradesCount={count}
            counts={summary}
            cadence={cadence}
            recipient={recipient}
          />
        }
        details={
          expanded &&
          (loading && !scheduled ? (
            <Trans>Loading...</Trans>
          ) : (
            <DcaOrderParts
              {...summary}
              timing={order.order}
              numOfParts={order.order.n}
              scheduled={history ? 0 : summary.scheduled}
              isCap={isCap}
              count={count}
              current={current}
              trades={getPastTrades({ parent, children: parts }, order, undefined, isCap, now, outputUsd)}
              onViewPastTrades={view}
            />
          ))
        }
      />
      {showTrades && (
        <DcaPastTrades
          current={current}
          now={now}
          item={item}
          twapOrder={order}
          recipient={recipient}
          recipientUrl={recipientUrl}
          surplusUsd={surplusUsd}
          onDismiss={() => setShowTrades(false)}
        />
      )}
    </>
  )
}

function getTradeVisibility(
  { order, parts }: DcaOrderRowProps,
  { filled, skipped, open, scheduled: remaining }: DcaOrderSummary,
  scheduled: boolean,
): { count?: number; hideToggle: boolean } {
  const hideToggle = order.status === 'WaitSigning' || (order.status === 'Cancelled' && filled === 0 && !parts.length)
  if (hideToggle || scheduled) return { count: 0, hideToggle }
  const count = skipped === undefined ? undefined : filled + skipped
  return { count, hideToggle: !remaining && !open && count === 0 }
}
