import { useEffect, useState, type ReactNode } from 'react'

import { shortenAddress } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import type { Currency, Price } from '@cowprotocol/currency'
import { CopyButton } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'

import type { TwapOrderItem } from 'modules/twap'

import { CurrencyLogoPair } from 'common/pure/CurrencyLogoPair'

import { DcaActions, DcaActionWarning } from './actions/DcaActions.container'
import { getDcaActionWarning, type DcaWarningParams } from './actions/dcaActionWarning.utils'
import { DcaOrderCard } from './cards/DcaOrderCard.pure'
import { getDcaDates } from './dcaOrderDates.utils'
import { DcaOrderStatus } from './DcaOrderStatus.pure'
import { getDcaOrderSummary } from './dcaOrderSummary.utils'
import { getPlanNotice } from './dcaPlanNotice.utils'
import { DcaSchedulePreview } from './DcaSchedulePreview.pure'
import { DcaTradePreview } from './DcaTradePreview.pure'
import { DcaPastTrades } from './trades/DcaPastTrades.container'
import { getPastTrades } from './trades/dcaPastTrades.utils'

import type { OrderActions, OrderTableGroup } from '../state/ordersTable.types'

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
  const [now, setNow] = useState(nowSeconds)
  useEffect(() => {
    if (history) return
    const timer = setInterval(() => setNow(nowSeconds()), 15000)
    return () => clearInterval(timer)
  }, [history])
  const { parent } = item
  const { inputToken, outputToken, receiver } = parent
  const summary = getDcaOrderSummary(item, order, now)
  const { first, filled, skipped, priceProtectionKind, cadence } = summary
  const scheduled = !!first && first > now && !history
  const { current, next, nextDetail } = getDcaDates(order, summary, now, history)
  const notice = getPlanNotice(props, summary, now)
  const warningProps = { ...props, parent }
  const warning = history ? undefined : getDcaActionWarning(warningProps)
  const count = skipped === undefined ? undefined : filled + skipped
  const view = (): void => setShowTrades(true)
  const isCap = priceProtectionKind === 'cap'
  const recipient =
    receiver && !areAddressesEqual(receiver, order.resolvedOwner) && !/^0x0+$/.test(receiver) ? (
      <span>
        {shortenAddress(receiver)} <CopyButton value={receiver} iconSize={12} iconOnly />
      </span>
    ) : undefined
  const toggleLabel = scheduled ? t`View schedule` : undefined
  return (
    <>
      <DcaOrderCard
        {...summary}
        numOfParts={order.order.n}
        history={history}
        next={next}
        nextDetail={nextDetail}
        tokenPair={<CurrencyLogoPair sellToken={inputToken} buyToken={outputToken} />}
        recipient={recipient}
        tradeCount={count}
        expanded={expanded}
        onToggle={onToggle}
        toggleLabel={toggleLabel}
        hideToggle={order.status === 'WaitSigning' || (order.status === 'Cancelled' && filled === 0 && !parts.length)}
        onViewPastTrades={scheduled ? undefined : view}
        warning={warning ? <DcaActionWarning {...warningProps} /> : notice}
        warningTone={warning ? warningTones[warning] : 'neutral'}
        status={<DcaOrderStatus order={order} warning={warning} scheduled={scheduled} />}
        actions={
          <DcaActions
            order={order}
            parent={parent}
            actions={actions}
            onViewPastTrades={view}
            pastTradesCount={count}
            counts={summary}
            cadence={cadence}
          />
        }
        details={
          expanded &&
          (scheduled ? (
            <DcaSchedulePreview order={order} />
          ) : loading ? (
            <Trans>Loading...</Trans>
          ) : (
            <DcaTradePreview
              {...summary}
              isCap={isCap}
              count={count}
              current={current}
              trades={getPastTrades({ parent, children: parts }, order, undefined, isCap, now)}
              onViewPastTrades={view}
              onReceipt={(id) => {
                const part = parts.find((p) => p.id === id)
                if (part) actions.selectReceiptOrder(part)
              }}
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
          onDismiss={() => setShowTrades(false)}
        />
      )}
    </>
  )
}

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000)
}
