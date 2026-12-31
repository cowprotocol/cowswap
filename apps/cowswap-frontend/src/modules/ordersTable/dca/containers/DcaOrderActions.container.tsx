import type { ReactNode } from 'react'

import { useRepeatDcaPlan } from 'modules/dca'
import type { TwapOrderItem } from 'modules/twap'

import type { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { DcaCancelWithFee } from './DcaCancelWithFee.container'

import { getActivityUrl } from '../../utils/url/getActivityUrl'
import { DcaOrderActionsMenu } from '../pure/DcaOrderActions/DcaOrderActionsMenu.pure'

import type { OrderActions } from '../../state/ordersTable.types'
import type { DcaPartCounts } from '../dcaOrder.types'

export interface DcaOrderActionsProps {
  order: TwapOrderItem
  parent: ParsedOrder
  actions: OrderActions
  onViewPastTrades: () => void
  pastTradesCount?: number
  cadence?: string
  recipient?: string
  counts?: DcaPartCounts
}

export function DcaOrderActions(props: DcaOrderActionsProps): ReactNode {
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
    <DcaOrderActionsMenu
      link={link}
      repeat={repeat}
      cancel={order.status === 'Cancelling' ? null : cancel}
      onViewPastTrades={onViewPastTrades}
      pastTradesCount={pastTradesCount}
    />
  )
}
