import type { ReactNode } from 'react'

import { CurrencyAmount } from '@cowprotocol/currency'

import { useRepeatDcaPlan } from 'modules/dca'
import type { TwapOrderItem } from 'modules/twap'
import { useUsdAmount } from 'modules/usdAmount'

import type { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { DcaActionMenu } from './DcaActionMenu'
import { DcaCancelRequest, type DcaCancelRequestProps } from './DcaCancelRequest'

import { getActivityUrl } from '../../utils/url/getActivityUrl'

import type { OrderActions } from '../../state/ordersTable.types'
export { DcaActionWarning } from './DcaActionWarning'

export interface DcaActionsProps {
  order: TwapOrderItem
  parent: ParsedOrder
  actions: OrderActions
  onViewPastTrades: () => void
  pastTradesCount?: number
  cadence?: string
  recipient?: string
  counts?: { filled: number; skipped?: number; open?: number; scheduled?: number }
}

export function DcaActions(props: DcaActionsProps): ReactNode {
  const { order, parent, actions, onViewPastTrades, pastTradesCount, cadence, counts } = props
  const link = getActivityUrl(order.chainId, parent)
  const repeat = useRepeatDcaPlan(order, parent.inputToken)
  const cancel = actions.getShowCancellationModal(parent, (request) => (
    <DcaCancelWithFee
      {...request}
      partSellAmount={order.order.partSellAmount}
      recipient={props.recipient}
      inputToken={parent.inputToken}
      outputToken={parent.outputToken}
      cadence={cadence}
      counts={counts}
    />
  ))
  return (
    <DcaActionMenu
      link={link}
      repeat={repeat}
      cancel={order.status === 'Cancelling' ? null : cancel}
      onViewPastTrades={onViewPastTrades}
      pastTradesCount={pastTradesCount}
    />
  )
}

function DcaCancelWithFee(props: DcaCancelRequestProps): ReactNode {
  const { txCost, nativeCurrency } = props
  const fee = txCost ? CurrencyAmount.fromRawAmount(nativeCurrency, txCost) : undefined
  const { value } = useUsdAmount(fee)
  return <DcaCancelRequest {...props} feeUsd={value?.toFixed(2)} />
}
