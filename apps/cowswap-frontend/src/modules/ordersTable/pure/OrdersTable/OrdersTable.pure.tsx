import { useAtomValue } from 'jotai'
import { ReactNode, useCallback, useMemo } from 'react'

import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { useWalletInfo, useWalletDetails } from '@cowprotocol/wallet'

import { ordersToCancelSetAtom } from 'entities/ordersToCancel/ordersToCancel.atom'
import { TabOrderTypes, OrderTabId } from 'entities/routes/routes.atom'

import { usePendingOrdersPrices } from 'modules/orders'

import { TradeType, useTradeTypeInfoFromUrl } from 'common/modules/tradeNavigation'
import { isOrderCancellable } from 'common/utils/isOrderCancellable'
import { isOrderOffChainCancellable } from 'common/utils/isOrderOffChainCancellable'

import { TABLE_HEADERS, TWAP_TABLE_HEADERS } from './Header/ordersTableHeader.constants'
import { OrdersTableHeader } from './Header/OrdersTableHeader.pure'
import { LoadMoreOrdersSection } from './LoadMore/Section/LoadMoreOrdersSection'
import { Rows, TableBox, TableInner, TableWrapper } from './OrdersTable.styled'
import { OrdersTablePagination } from './Pagination/OrdersTablePagination.pure'
import { OrdersTableRow } from './Row/OrdersTableRow.pure'

import { DcaOrderHeader } from '../../dca/cards/DcaOrderHeader.pure'
import { useGetBuildOrdersTableUrl } from '../../hooks/url/useGetBuildOrdersTableUrl'
import { useOrderActions } from '../../hooks/useOrderActions'
import { ordersTableStateAtom } from '../../state/ordersTable.atoms'
import { ordersTablePageAtom } from '../../state/params/ordersTableParams.atom'
import { ORDERS_TABLE_PAGE_SIZE } from '../../state/params/ordersTableParams.constants'
import { getParsedOrderFromTableItem, isParsedOrder } from '../../utils/orderTableGroupUtils'

export interface OrdersTableProps {
  orderType: TabOrderTypes
  currentTab: OrderTabId | null
}

export function OrdersTable({ orderType, currentTab }: OrdersTableProps): ReactNode {
  const { chainId } = useWalletInfo()
  const { allowsOffchainSigning } = useWalletDetails()
  const pendingOrdersPrices = usePendingOrdersPrices()
  const buildOrdersTableUrl = useGetBuildOrdersTableUrl()
  const ordersToCancelSet = useAtomValue(ordersToCancelSetAtom)
  const currentPageNumber = useAtomValue(ordersTablePageAtom) || 1

  const { filteredOrders, balancesAndAllowances } = useAtomValue(ordersTableStateAtom)

  const orderActions = useOrderActions()

  const step = currentPageNumber * ORDERS_TABLE_PAGE_SIZE

  const ordersPage = (filteredOrders || []).slice(step - ORDERS_TABLE_PAGE_SIZE, step)

  const onScroll = useCallback(() => {
    // Emit event to close OrderContextMenu
    document.body.dispatchEvent(new Event('mousedown', { bubbles: true }))
  }, [])

  const isTwapTable = orderType === TabOrderTypes.ADVANCED
  const isDcaTable = useDcaTable(isTwapTable, currentTab)
  const isSolana = isSolanaChain(chainId)
  // Solana has no off-chain (EIP-712) signing concept, so `allowsOffchainSigning` never applies there -
  // its batch cancellation is a bundled on-chain transaction instead, gated only on being on a Solana chain.
  const isRowSelectable = (!!allowsOffchainSigning || isSolana) && !isTwapTable

  const cancellableOrders = useMemo(
    () =>
      ordersPage.filter((item) => {
        const order = getParsedOrderFromTableItem(item)

        return isSolana ? isOrderCancellable(order) : isOrderOffChainCancellable(order)
      }),
    [ordersPage, isSolana],
  )

  const allOrdersSelected = useMemo(() => {
    if (!cancellableOrders.length) return false

    return cancellableOrders.every((item) => ordersToCancelSet.has(getParsedOrderFromTableItem(item).id))
  }, [cancellableOrders, ordersToCancelSet])

  const getPageUrl = useCallback((index: number) => buildOrdersTableUrl({ pageNumber: index }), [buildOrdersTableUrl])

  const tableHeaders = isTwapTable && currentTab !== OrderTabId.SIGNING ? TWAP_TABLE_HEADERS : TABLE_HEADERS

  const visibleHeaders = useMemo(() => {
    const isHistoryTab = currentTab === OrderTabId.HISTORY
    return tableHeaders.filter((header) => {
      // If showInHistory is not defined, show the header in all tabs
      if (header.showInHistory === undefined) return true
      // Otherwise, show based on the showInHistory value
      return header.showInHistory === isHistoryTab
    })
  }, [tableHeaders, currentTab])

  if (!currentTab || !chainId || !balancesAndAllowances || !orderActions || !pendingOrdersPrices) return null

  const totalFilteredOrders = filteredOrders?.length || 0
  const lastPageNumber = Math.ceil(totalFilteredOrders / ORDERS_TABLE_PAGE_SIZE)

  return (
    <TableWrapper id="orders-table">
      <TableBox>
        <TableInner onScroll={onScroll}>
          {isDcaTable ? (
            <DcaOrderHeader history={currentTab === OrderTabId.HISTORY} />
          ) : (
            <OrdersTableHeader
              currentTab={currentTab}
              ordersPage={ordersPage}
              cancellableOrders={cancellableOrders}
              allOrdersSelected={allOrdersSelected}
              visibleHeaders={visibleHeaders}
              isRowSelectable={isRowSelectable}
              isTwapTable={isTwapTable}
            />
          )}

          <Rows>
            {ordersPage.map((item) => {
              const id = isParsedOrder(item) ? item.id : item.parent.id

              const key = isDcaTable && !isParsedOrder(item) ? (item.parent.composableCowInfo?.twapOrderHash ?? id) : id
              return (
                <OrdersTableRow
                  key={key}
                  isDcaTable={isDcaTable}
                  currentTab={currentTab}
                  isTwapTable={isTwapTable}
                  item={item}
                />
              )
            })}
          </Rows>
        </TableInner>
      </TableBox>

      {/* Only show pagination if more than 1 page available */}
      {totalFilteredOrders > ORDERS_TABLE_PAGE_SIZE && (
        <OrdersTablePagination
          getPageUrl={getPageUrl}
          pageSize={ORDERS_TABLE_PAGE_SIZE}
          totalCount={totalFilteredOrders}
          currentPage={currentPageNumber}
        />
      )}

      {currentTab === OrderTabId.OPEN && currentPageNumber === lastPageNumber && (
        <LoadMoreOrdersSection totalOpenOrders={totalFilteredOrders} orderType={orderType} />
      )}
    </TableWrapper>
  )
}

function useDcaTable(advanced: boolean, tab: OrderTabId | null): boolean {
  const type = useTradeTypeInfoFromUrl()?.tradeType
  return advanced && type === TradeType.DCA && tab !== OrderTabId.SIGNING
}
