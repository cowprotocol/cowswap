import { useEffect, useState, type ReactNode } from 'react'

import { zeroAddress } from 'viem'

import { shortenAddress, getEtherscanLink, tryParseCurrencyAmount } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import type { Currency, Price, Token } from '@cowprotocol/currency'
import { useENS } from '@cowprotocol/ens'
import { ButtonPrimary, CopyButton, ExternalLink } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'

import type { TwapOrderItem } from 'modules/twap'
import { useUsdPrice } from 'modules/usdAmount'

import { CurrencyLogoPair } from 'common/pure/CurrencyLogoPair'

import { DcaActions, DcaActionWarning } from './actions/DcaActions.container'
import { getDcaActionWarning, type DcaWarningParams } from './actions/dcaActionWarning.utils'
import { DcaOrderCard } from './cards/DcaOrderCard.pure'
import { getDcaDates, getEndLabel } from './dcaOrderDates.utils'
import { DcaOrderStatus } from './DcaOrderStatus.pure'
import { getDcaOrderSummary, type DcaOrderSummary } from './dcaOrderSummary.utils'
import { getPlanNotice } from './dcaPlanNotice.utils'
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
  const now = useNowSeconds(history)
  const { parent } = item
  const { inputToken, outputToken, receiver } = parent
  const symbol = inputToken.symbol
  const summary = getDcaOrderSummary(item, order, now, parts)
  const { outputUsd, surplusUsd } = useSurplusUsd(outputToken, summary.surplusAmount)
  const { first, filled, priceProtectionKind, cadence } = summary
  const isCap = priceProtectionKind === 'cap'
  const scheduled = !!first && first > now && !history
  const { current, next, nextDetail } = getDcaDates(order, summary, now, history)
  const warningProps = { ...props, parent }
  const warning = history ? undefined : getDcaActionWarning(warningProps)
  const { count, hideToggle } = getTradeVisibility(props, summary, scheduled)
  const canApprove = warning === 'approval' || warning === 'both'
  const blocked = warning === 'safe'
  const view = (): void => setShowTrades(true)
  const { recipient, recipientUrl, display } = useRecipient(receiver, order)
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
        warning={warning ? <DcaActionWarning {...warningProps} /> : getPlanNotice(props, summary, now)}
        warningTone={warning ? warningTones[warning] : 'neutral'}
        status={<DcaOrderStatus filled={filled} order={order} warning={warning} scheduled={scheduled} />}
        actions={
          <DcaActions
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
            <DcaTradePreview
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

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000)
}

function useNowSeconds(history: boolean): number {
  const [now, setNow] = useState(nowSeconds)
  useEffect(() => {
    if (history) return
    const timer = setInterval(() => setNow(nowSeconds()), 15000)
    return () => clearInterval(timer)
  }, [history])
  return now
}

function useRecipient(
  receiver: string | null | undefined,
  { chainId, resolvedOwner }: TwapOrderItem,
): { display?: ReactNode; recipient?: string; recipientUrl?: string } {
  const address =
    receiver && !areAddressesEqual(receiver, resolvedOwner) && !areAddressesEqual(receiver, zeroAddress)
      ? receiver
      : undefined
  const { name } = useENS(address as `0x${string}` | undefined)
  if (!address) return {}
  const label = name || shortenAddress(address)
  const url = getEtherscanLink(chainId, 'address', address)
  const display = (
    <span title={address}>
      <ExternalLink href={url}>{label}</ExternalLink>
      <span data-recipient-copy>
        {' '}
        <CopyButton value={address} iconSize={12} iconOnly />
      </span>
    </span>
  )
  return { display, recipient: label, recipientUrl: url }
}

function useSurplusUsd(token: Token, surplus?: string): { outputUsd?: string; surplusUsd?: string } {
  const price = useUsdPrice(token)?.price
  if (!price) return {}
  const amount = tryParseCurrencyAmount(surplus, token)
  return {
    outputUsd: price.toSignificant(12),
    surplusUsd: amount ? '$' + price.quote(amount).toFixed(2, { groupSeparator: ',' }) : undefined,
  }
}
