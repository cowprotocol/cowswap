import { ReactNode } from 'react'

import { useGetPartialAmountToSignApprove, useMinimumApprovalAmount } from '../../hooks'
import { useSetUserApproveAmountModalState } from '../../state'
import { ChangeApproveAmountModal } from '../ChangeApproveAmountModal'

export function TradeChangeApproveAmountModal(): ReactNode {
  const setUserApproveAmountModalState = useSetUserApproveAmountModalState()
  const initialAmountToApprove = useGetPartialAmountToSignApprove()
  const maximumSendSellAmount = useMinimumApprovalAmount()

  return (
    <ChangeApproveAmountModal
      setUserApproveAmountState={setUserApproveAmountModalState}
      initialAmountToApprove={initialAmountToApprove}
      amountToSwap={maximumSendSellAmount}
    />
  )
}
