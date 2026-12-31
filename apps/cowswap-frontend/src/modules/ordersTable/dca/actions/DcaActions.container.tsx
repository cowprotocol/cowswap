import type { ReactNode } from 'react'

import { zeroAddress } from 'viem'

import { useRepeatDcaPlan } from 'modules/dca'
import type { TwapOrderItem } from 'modules/twap'

import type { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { DcaActionMenu } from './DcaActionMenu'
import { DcaCancelRequest } from './DcaCancelRequest'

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
  counts?: { filled: number; skipped?: number; open?: number; scheduled?: number }
}

export function DcaActions(props: DcaActionsProps): ReactNode {
  const { order, parent, actions, onViewPastTrades, pastTradesCount, cadence, counts } = props
  const link = getActivityUrl(order.chainId, parent)
  const repeat = useRepeatDcaPlan(order, parent.inputToken)
  const cancel = actions.getShowCancellationModal(parent, (request) => (
    <DcaCancelRequest
      {...request}
      partSellAmount={order.order.partSellAmount}
      receiver={order.order.receiver === zeroAddress ? undefined : order.order.receiver}
      owner={order.resolvedOwner}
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
      cancel={cancel}
      onViewPastTrades={onViewPastTrades}
      pastTradesCount={pastTradesCount}
    />
  )
}
