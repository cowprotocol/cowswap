import type { ReactNode } from 'react'

import { SWR_NO_REFRESH_OPTIONS } from '@cowprotocol/common-const'
import { getExplorerTwapOrderLink } from '@cowprotocol/common-utils'

import useSWR from 'swr'

import type { TwapOrderItem } from 'modules/twap'

import { DcaPastTradesDialog } from '../pure/DcaPastTrades/DcaPastTradesDialog.pure'
import { fetchDcaParts } from '../services/dcaPastTrades.service'
import { getDcaOrderDates } from '../utils/dcaOrderDates.utils'
import { getDcaOrderSummary } from '../utils/dcaOrderSummary.utils'
import { getPastTrades } from '../utils/dcaPastTrades.utils'

import type { OrderTableGroup } from '../../state/ordersTable.types'
import type { DcaPastTradesPlan } from '../dcaPastTrades.types'

interface DcaPastTradesProps extends Pick<DcaPastTradesPlan, 'recipient' | 'recipientUrl'> {
  item: OrderTableGroup
  now: number
  current?: DcaPastTradesPlan['current']
  surplusUsd?: string
  twapOrder: TwapOrderItem | null
  onDismiss(): void
}

export function DcaPastTrades(props: DcaPastTradesProps): ReactNode {
  const { item, twapOrder, onDismiss, now, current } = props
  const indexed = item.parent.isEoaTwapOrder && twapOrder?.partOrdersCount !== undefined
  const { data, error, mutate } = useSWR(
    twapOrder && indexed
      ? [
          'dca-past-trades',
          twapOrder.chainId,
          twapOrder.id,
          twapOrder.partOrdersCount,
          twapOrder.updatedAtBlock,
          twapOrder.executionInfo,
          twapOrder.status,
        ]
      : null,
    () => (twapOrder ? fetchDcaParts(twapOrder) : Promise.resolve([])),
    { ...SWR_NO_REFRESH_OPTIONS, shouldRetryOnError: false },
  )
  if (!twapOrder) return <DcaPastTradesDialog onDismiss={onDismiss} failed />
  const parts = data?.flatMap((part) =>
    part.validTo === null
      ? []
      : [
          {
            id: part.orderUid,
            status: part.status === 'open' ? 'pending' : part.status,
            expirationTime: new Date(part.validTo * 1000),
            composableCowInfo: { isVirtualPart: part.status === 'unconfirmed' },
          },
        ],
  )
  const summary = getDcaOrderSummary(item, twapOrder, now, parts ?? item.children)
  const { order, chainId } = twapOrder
  const plan = {
    ...summary,
    current: data ? getDcaOrderDates(twapOrder, summary, now, twapOrder.status !== 'Pending').current : current,
    numOfParts: order.n,
    explorerUrl: getExplorerTwapOrderLink(chainId, twapOrder.id),
    surplusUsd: props.surplusUsd,
    recipient: props.recipient,
    recipientUrl: props.recipientUrl,
    until: summary.end,
  }
  const trades =
    indexed && !data
      ? undefined
      : getPastTrades(item, twapOrder, summary.priceProtectionKind === 'cap', { indexed: data && { parts: data, now } })
  const incomplete = trades && trades.length < summary.filled + (summary.skipped ?? 0)
  return (
    <DcaPastTradesDialog
      plan={plan}
      trades={incomplete && !trades?.length ? undefined : trades}
      onDismiss={onDismiss}
      failed={!!error || incomplete}
      onRetry={error ? () => void mutate() : undefined}
    />
  )
}
