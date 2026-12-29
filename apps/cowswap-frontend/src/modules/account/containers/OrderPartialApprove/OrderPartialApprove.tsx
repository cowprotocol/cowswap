import { ReactNode, useMemo } from 'react'

import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { ButtonSize } from '@cowprotocol/ui'

import {
  ActiveOrdersWithAffectedPermit,
  MAX_APPROVE_AMOUNT,
  PartialApproveAmountModal,
  TradeApproveButton,
  TradeApproveToggle,
  useIsPartialApproveSelectedByUser,
  usePartialApproveAmountModalState,
  useUpdatePartialApproveAmountModalState,
} from 'modules/erc20Approve'
import { useIsInfiniteApproveDisabledInWidget } from 'modules/injectedWidget'

import { OrderActionsWrapper } from './styled'

import { getOrderPartialApproveAmount } from '../../utils/getOrderPartialApproveAmount'

export type OrderPartialApproveProps = {
  amountToApprove: CurrencyAmount<Currency>
  amountToBuy?: CurrencyAmount<Currency>
  isPartialApproveEnabledBySettings?: boolean
  orderId?: string
}

export function OrderPartialApprove({
  amountToApprove,
  amountToBuy,
  isPartialApproveEnabledBySettings,
  orderId,
}: OrderPartialApproveProps): ReactNode {
  const { isModalOpen, amountSetByUser } = usePartialApproveAmountModalState() || {}
  const updatePartialApproveAmountModalState = useUpdatePartialApproveAmountModalState()
  const isPartialApproveSelectedByUser = useIsPartialApproveSelectedByUser()
  const isInfiniteApproveDisabledInWidget = useIsInfiniteApproveDisabledInWidget()

  const currency = amountToApprove.currency

  const partialAmountToApproveFinal = getOrderPartialApproveAmount(amountToApprove, amountSetByUser)

  const finalAmountToApprove = useMemo(() => {
    if (isInfiniteApproveDisabledInWidget) {
      return amountToApprove
    }

    if (isPartialApproveEnabledBySettings && isPartialApproveSelectedByUser) {
      return partialAmountToApproveFinal
    }

    return CurrencyAmount.fromRawAmount(currency, MAX_APPROVE_AMOUNT.toString())
  }, [
    amountToApprove,
    isPartialApproveSelectedByUser,
    isPartialApproveEnabledBySettings,
    partialAmountToApproveFinal,
    currency,
    isInfiniteApproveDisabledInWidget,
  ])

  if (isModalOpen) {
    return (
      <PartialApproveAmountModal
        initialAmountToApprove={partialAmountToApproveFinal}
        amountToSwap={amountToApprove}
        amountToBuy={amountToBuy}
      />
    )
  }

  return (
    <OrderActionsWrapper>
      {/*TODO: it quite similar to <PartialApproveContainer>, should it be reused?*/}
      {isPartialApproveEnabledBySettings && (
        <>
          <TradeApproveToggle
            amountToApprove={partialAmountToApproveFinal}
            isCollapsible={false}
            updateModalState={() => updatePartialApproveAmountModalState({ isModalOpen: true })}
          />
          <ActiveOrdersWithAffectedPermit orderId={orderId} currency={currency} />
        </>
      )}
      <TradeApproveButton
        supportsPartialApprove
        useModals={false}
        amountToApprove={finalAmountToApprove}
        buttonSize={ButtonSize.SMALL}
        label={'Approve ' + currency.symbol}
      />
    </OrderActionsWrapper>
  )
}
