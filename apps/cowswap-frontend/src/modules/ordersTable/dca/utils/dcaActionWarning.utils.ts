import type { BalancesAndAllowances } from '@cowprotocol/balances-and-allowances'
import { getAddressKey } from '@cowprotocol/cow-sdk'

import { OrderStatus } from 'entities/orders'

import type { TwapOrderItem } from 'modules/twap'

import type { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { getIsFallbackHandlerUnfillable } from '../../utils/getIsFallbackHandlerUnfillable'

import type { OrderParams } from '../../utils/getOrderParams'

export type DcaActionWarningKind = 'safe' | 'signatures' | 'funding' | 'approval' | 'both'
export interface DcaWarningParams {
  order: Pick<TwapOrderItem, 'safeTxParams' | 'safeAddress' | 'chainId'> & {
    status?: TwapOrderItem['status']
    order: Pick<TwapOrderItem['order'], 'partSellAmount'>
  }
  parent: Pick<ParsedOrder, 'inputToken' | 'status'>
  orderParams: Pick<OrderParams, 'hasEnoughAllowance' | 'hasEnoughBalance'>
  isFallbackHandlerRequired: boolean
  balancesAndAllowances: BalancesAndAllowances
}

export function getDcaActionWarning(params: DcaWarningParams): DcaActionWarningKind | undefined {
  const { order, parent, isFallbackHandlerRequired } = params
  if (order.status === 'Cancelling') return
  if (getIsFallbackHandlerUnfillable(parent.status, isFallbackHandlerRequired)) return 'safe'
  if (parent.status === OrderStatus.PRESIGNATURE_PENDING && order.safeTxParams && !order.safeTxParams.isExecuted)
    return 'signatures'
  if (parent.status !== OrderStatus.PENDING && parent.status !== OrderStatus.SCHEDULED) return
  return getFundingWarning(params)
}

function getFundingWarning({
  order,
  parent,
  orderParams,
  balancesAndAllowances,
}: DcaWarningParams): DcaActionWarningKind | undefined {
  const key = getAddressKey(parent.inputToken.address)
  const balance = balancesAndAllowances.balances[key]
  const allowance = balancesAndAllowances.allowances[key]
  const part = BigInt(order.order.partSellAmount)
  const needsFunds = orderParams.hasEnoughBalance === false && balance !== undefined && balance < part
  const needsApproval = orderParams.hasEnoughAllowance === false && allowance !== undefined && allowance < part
  if (needsFunds) return needsApproval ? 'both' : 'funding'
  return needsApproval ? 'approval' : undefined
}
