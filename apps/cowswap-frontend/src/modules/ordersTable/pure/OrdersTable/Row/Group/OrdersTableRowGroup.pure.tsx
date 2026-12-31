import React, { ReactNode, useEffect, useState } from 'react'

import { BalancesAndAllowances } from '@cowprotocol/balances-and-allowances'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { Currency, Price } from '@cowprotocol/currency'

import { Trans } from '@lingui/react/macro'
import { transparentize } from 'color2k'
import { useTwapOrderById } from 'entities/twap'
import styled from 'styled-components/macro'

import { OrderStatus } from 'legacy/state/orders/actions'

import type { PendingOrderPrices } from 'modules/orders'
import { useEoaTwapPartOrders, useIsFallbackHandlerRequired } from 'modules/twap'

import type { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { OrderRow } from '../../../../containers/OrderRow/OrderRow.container'
import { OrderActions, OrderTableGroup } from '../../../../state/ordersTable.types'
import { ORDERS_TABLE_PAGE_SIZE } from '../../../../state/params/ordersTableParams.constants'
import { getOrderParams, type OrderParams } from '../../../../utils/getOrderParams'
import { TwapStatusAndToggle } from '../../../TwapStatusAndToggle/TwapStatusAndToggle.pure'
import { OrdersTablePagination } from '../../Pagination/OrdersTablePagination.pure'

const DcaOrderRow = React.lazy(async () => ({
  default: (await import('../../../../dca/containers/DcaOrderRow.container')).DcaOrderRow,
}))

const GroupBox = styled.div``
const PartPageState = styled.div`
  padding: 16px;
  text-align: center;
`

const Pagination = styled(OrdersTablePagination)`
  background: ${({ theme }) => transparentize(theme.text, 0.91)};
  margin: 0;
  padding: 10px 0;
`

export interface OrdersTableRowGroupProps {
  item: OrderTableGroup
  prices: PendingOrderPrices | undefined | null
  spotPrice: Price<Currency, Currency> | undefined | null
  isRateInverted: boolean
  isHistoryTab: boolean
  isRowSelectable: boolean
  isRowSelected: boolean
  orderActions: OrderActions
  chainId: SupportedChainId
  balancesAndAllowances: BalancesAndAllowances
  isDcaTable?: boolean
  isTwapTable?: boolean
}

// TODO: Break down this large function into smaller functions
// TODO: Add proper return type annotation
// eslint-disable-next-line max-lines-per-function
export function OrdersTableRowGroup({
  item,
  prices,
  spotPrice,
  isRateInverted,
  isHistoryTab,
  isRowSelectable,
  isRowSelected,
  orderActions,
  chainId,
  balancesAndAllowances,
  isTwapTable,
  isDcaTable,
}: OrdersTableRowGroupProps): ReactNode {
  const { parent, children } = item

  // Per-account condition (the Safe's ComposableCoW fallback handler was reset); resolved here in the
  // view and passed to the status badge rather than persisted onto the order (see issue #5426).
  const isFallbackHandlerRequired = useIsFallbackHandlerRequired()

  const [isCollapsed, setIsCollapsed] = useState<boolean>(true)
  const [currentPage, setCurrentPage] = useState<number>(1)

  const twapOrder = useTwapOrderById(parent.id)
  const isEoaTwapOrder = parent.isEoaTwapOrder === true
  const isOptimisticEoaOrder = twapOrder?.partOrdersCount === undefined
  // Safe and optimistic EOA orders use local children; indexed EOA orders fetch their parts.
  const usesLocalChildren = !isEoaTwapOrder || isOptimisticEoaOrder
  const childrenLength = usesLocalChildren ? children.length : (twapOrder?.partOrdersCount ?? 0)
  const step = currentPage * ORDERS_TABLE_PAGE_SIZE
  const indexedParts = useEoaTwapPartOrders(
    twapOrder,
    parent,
    currentPage,
    !usesLocalChildren && shouldFetchParts(isCollapsed, isDcaTable, isHistoryTab),
    isDcaTable,
  )
  const childrenPage = usesLocalChildren ? children.slice(step - ORDERS_TABLE_PAGE_SIZE, step) : indexedParts.orders

  useEffect(() => {
    if (currentPage > Math.max(1, Math.ceil(childrenLength / ORDERS_TABLE_PAGE_SIZE))) setCurrentPage(1)
  }, [childrenLength, currentPage])

  const isParentSigning = parent.status === OrderStatus.PRESIGNATURE_PENDING

  const commonProps = {
    isRowSelectable,
    isHistoryTab,
    spotPrice,
    prices,
    isRateInverted,
    orderActions,
    isTwapTable,
    chainId,
    balancesAndAllowances,
  }

  const eoaTwapPartSellAmount = twapOrder?.order.partSellAmount

  if (isDcaTable && twapOrder) {
    return (
      <React.Suspense
        fallback={
          <PartPageState>
            <Trans>Loading...</Trans>
          </PartPageState>
        }
      >
        <DcaOrderRow
          spotPrice={spotPrice}
          item={item}
          order={twapOrder}
          actions={orderActions}
          history={isHistoryTab}
          expanded={!isCollapsed}
          onToggle={() => setIsCollapsed((value) => !value)}
          isFallbackHandlerRequired={isFallbackHandlerRequired}
          balancesAndAllowances={balancesAndAllowances}
          orderParams={getOrderParams(
            chainId,
            balancesAndAllowances,
            { ...parent, sellAmount: twapOrder.order.partSellAmount, partiallyFillable: false },
            undefined,
            eoaTwapPartSellAmount,
          )}
          parts={usesLocalChildren ? children : indexedParts.orders}
          loading={indexedParts.isLoading}
        />
      </React.Suspense>
    )
  }

  const parentOrderParams = getOrderParams(chainId, balancesAndAllowances, parent, undefined, eoaTwapPartSellAmount)
  // Create an array of child order data with their orderParams
  const childrenWithParams = buildChildrenWithParams(usesLocalChildren ? children : [], chainId, balancesAndAllowances)

  return (
    <GroupBox>
      <OrderRow
        {...commonProps}
        key={parent.id}
        isRowSelected={isRowSelected}
        order={parent}
        orderParams={parentOrderParams}
        onClick={() => orderActions.selectReceiptOrder(parent)}
        isExpanded={!isCollapsed}
        childOrders={usesLocalChildren ? children : undefined}
      >
        {isParentSigning ? undefined : (
          <TwapStatusAndToggle
            approveOrderToken={orderActions.approveOrderToken}
            parent={parent}
            totalParts={twapOrder?.order.n ?? childrenLength}
            isCollapsed={isCollapsed}
            isFallbackHandlerRequired={isFallbackHandlerRequired}
            onToggle={() => setIsCollapsed((state) => !state)}
            onClick={() => orderActions.selectReceiptOrder(parent)}
            childOrders={childrenWithParams}
            parentOrderParams={parentOrderParams}
          />
        )}
      </OrderRow>

      {!isCollapsed && (
        <div>
          {indexedParts.isLoading && (
            <PartPageState>
              <Trans>Loading...</Trans>
            </PartPageState>
          )}
          {childrenPage.map((child) => (
            <OrderRow
              {...commonProps}
              key={child.id}
              isChild={true}
              isRowSelected={false}
              order={child}
              orderParams={getOrderParams(
                chainId,
                balancesAndAllowances,
                child,
                undefined,
                isEoaTwapOrder ? child.sellAmount : undefined,
              )}
              onClick={() => orderActions.selectReceiptOrder(child)}
            />
          ))}
          {/* Only show pagination if more than 1 page available */}
          {childrenLength > ORDERS_TABLE_PAGE_SIZE && (
            <Pagination
              pageSize={ORDERS_TABLE_PAGE_SIZE}
              totalCount={childrenLength}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      )}
    </GroupBox>
  )
}

function buildChildrenWithParams(
  children: ParsedOrder[],
  chainId: SupportedChainId,
  balancesAndAllowances: BalancesAndAllowances,
): Array<{ order: ParsedOrder; orderParams: OrderParams }> {
  return children.map((child) => ({
    order: child,
    orderParams: getOrderParams(chainId, balancesAndAllowances, child),
  }))
}

function shouldFetchParts(collapsed: boolean, dca: boolean | undefined, history: boolean): boolean {
  return !collapsed || (!!dca && !history)
}
