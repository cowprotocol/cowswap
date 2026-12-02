import { ReactNode } from 'react'

import type { CrossChainOrder } from '@cowprotocol/sdk-bridging'
import { Command, Nullish } from '@cowprotocol/types'

import { AppDataItem } from './items/AppDataItem'
import { BridgeDestinationItem } from './items/BridgeDestinationItem'
import { ExecutionPriceItem } from './items/ExecutionPriceItem'
import { FilledItem } from './items/FilledItem'
import { HooksItem } from './items/HooksItem'
import { LimitPriceItem } from './items/LimitPriceItem'
import { OrderSurplusItem } from './items/OrderSurplusItem'
import { SolvedByContent, SolvedByItem } from './items/SolvedByItem'
import { TechnicalDetailsItem } from './items/TechnicalDetailsItem'

import { Order } from '../../../api/operator'
import { DetailRow } from '../../../components/common/DetailRow'
import { DetailsTableTooltips } from '../../../components/orders/DetailsTable/detailsTableTooltips'
import { OrderSolverInfo } from '../../../hooks/useOrderSolver'
import { OrderHooksDetails } from '../OrderHooksDetails'
import { OrderPriceDisplayProps } from '../OrderPriceDisplay'
import { OrderWrapperDetails } from '../OrderWrapperDetails/OrderWrapperDetails.component'

interface VerboseDetailsProps {
  order: Order
  showSolverDetails: boolean
  solvedBy?: OrderSolverInfo
  isSolvedByLoading?: boolean
  isPriceInverted: boolean
  invertPrice: Command
  showFillsButton: boolean | undefined
  viewFills: Command
  crossChainOrder?: Nullish<CrossChainOrder>
  bridgeProvider?: CrossChainOrder['provider']
}

export function VerboseDetails({
  order,
  showSolverDetails,
  solvedBy,
  isSolvedByLoading,
  invertPrice,
  isPriceInverted,
  showFillsButton,
  viewFills,
  crossChainOrder,
  bridgeProvider,
}: VerboseDetailsProps): ReactNode {
  const {
    uid,
    buyAmount,
    sellAmount,
    executedBuyAmount,
    executedSellAmount,
    filledAmount,
    buyToken,
    sellToken,
    appData,
    fullAppData,
  } = order

  if (!buyToken || !sellToken) {
    return null
  }

  const orderPriceDisplayProps = {
    buyToken,
    sellToken,
    showInvertButton: true,
    isPriceInverted,
    invertPrice,
  } as const satisfies Partial<OrderPriceDisplayProps>

  return (
    <>
      <LimitPriceItem {...orderPriceDisplayProps} buyAmount={buyAmount} sellAmount={sellAmount} />

      <ExecutionPriceItem
        {...orderPriceDisplayProps}
        buyAmount={executedBuyAmount}
        sellAmount={executedSellAmount}
        filledAmount={filledAmount}
      />

      <FilledItem order={order} showFillsButton={showFillsButton} viewFills={viewFills} />

      <OrderSurplusItem order={order} />

      <BridgeDestinationItem order={order} crossChainOrder={crossChainOrder} bridgeProvider={bridgeProvider} />

      <TechnicalDetailsItem
        order={order}
        solver={
          showSolverDetails
            ? {
                content: (
                  <SolvedByContent
                    uid={uid}
                    isSolvedByLoading={isSolvedByLoading}
                    solvedBy={solvedBy}
                    showFillsButton={showFillsButton}
                    viewFills={viewFills}
                  />
                ),
                isMissing: !isSolvedByLoading && !solvedBy,
                hasMultipleSolvers: !!showFillsButton,
              }
            : undefined
        }
      >
        {showSolverDetails && (
          <SolvedByItem
            uid={uid}
            isSolvedByLoading={isSolvedByLoading}
            solvedBy={solvedBy}
            showFillsButton={showFillsButton}
            viewFills={viewFills}
            isNested
          />
        )}
        <OrderWrapperDetails fullAppData={fullAppData ?? undefined} order={order}>
          {(content) => (
            <DetailRow label="Wrappers" tooltipText={DetailsTableTooltips.wrappers} isNested>
              {content}
            </DetailRow>
          )}
        </OrderWrapperDetails>
        <OrderHooksDetails appData={appData} fullAppData={fullAppData ?? undefined}>
          {(content) => <HooksItem isNested>{content}</HooksItem>}
        </OrderHooksDetails>
        <AppDataItem appData={appData} isNested />
      </TechnicalDetailsItem>
    </>
  )
}
