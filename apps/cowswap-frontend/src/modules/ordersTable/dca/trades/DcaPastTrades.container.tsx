import type { ReactNode } from 'react'

import { SWR_NO_REFRESH_OPTIONS } from '@cowprotocol/common-const'
import { getExplorerTwapOrderLink, getEtherscanLink, shortenAddress } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'

import useSWR from 'swr'

import type { TwapOrderItem } from 'modules/twap'

import { fetchDcaParts } from './dcaPastTrades.service'
import { getPastTrades } from './dcaPastTrades.utils'
import { DcaPastTradesDialog } from './DcaPastTradesDialog.pure'

import { getDcaOrderSummary } from '../dcaOrderSummary.utils'

import type { PastTradePlan } from './dcaPastTrades.types'
import type { OrderTableGroup } from '../../state/ordersTable.types'

interface DcaPastTradesProps {
  item: OrderTableGroup
  now: number
  current?: PastTradePlan['current']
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
  const summary = getDcaOrderSummary(item, twapOrder, now)
  const { order, chainId, resolvedOwner } = twapOrder
  const recipient = item.parent.receiver
  const customRecipient =
    recipient && !/^0x0+$/.test(recipient) && !areAddressesEqual(recipient, resolvedOwner) ? recipient : undefined

  const plan = {
    ...summary,
    current: current && { ...current, amount: current.amount + ' ' + summary.sellSymbol },
    numOfParts: order.n,
    explorerUrl: getExplorerTwapOrderLink(chainId, twapOrder.id),
    recipient: customRecipient && shortenAddress(customRecipient),
    recipientUrl: customRecipient && getEtherscanLink(chainId, 'address', customRecipient),
    until: summary.end,
  }
  const trades =
    indexed && !data ? undefined : getPastTrades(item, twapOrder, data, summary.priceProtectionKind === 'cap', now)
  const incomplete = !indexed && item.children.length < order.n
  return (
    <DcaPastTradesDialog
      plan={plan}
      trades={trades}
      onDismiss={onDismiss}
      failed={!!error || incomplete}
      onRetry={error ? () => void mutate() : undefined}
    />
  )
}
