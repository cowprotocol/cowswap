import { useAtomValue } from 'jotai'
import { ReactNode, useCallback, useMemo, useState } from 'react'

import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { useWalletInfo, useWalletDetails } from '@cowprotocol/wallet'

import { Trans } from '@lingui/react/macro'
import { ordersToCancelSetAtom } from 'entities/ordersToCancel/ordersToCancel.atom'
import { TabOrderTypes, OrderTabId } from 'entities/routes/routes.atom'

import { usePendingOrdersPrices } from 'modules/orders'

import { isOrderCancellable } from 'common/utils/isOrderCancellable'
import { isOrderOffChainCancellable } from 'common/utils/isOrderOffChainCancellable'

import { TABLE_HEADERS, TWAP_TABLE_HEADERS } from './Header/ordersTableHeader.constants'
import { OrdersTableHeader } from './Header/OrdersTableHeader.pure'
import { LoadMoreOrdersSection } from './LoadMore/Section/LoadMoreOrdersSection'
import { DcaFooter, Rows, TableBox, TableInner, TableWrapper } from './OrdersTable.styled'
import { OrdersTablePagination } from './Pagination/OrdersTablePagination.pure'
import { OrdersTableRow } from './Row/OrdersTableRow.pure'

import { DcaOrderHeader } from '../../dca/pure/DcaOrderCard/DcaOrderHeader.pure'
import { useGetBuildOrdersTableUrl } from '../../hooks/url/useGetBuildOrdersTableUrl'
import { useOrderActions } from '../../hooks/useOrderActions'
import { ordersTableStateAtom } from '../../state/ordersTable.atoms'
import { isDcaTableAtom } from '../../state/ordersTableOrderType.atom'
import { ordersTablePageAtom } from '../../state/params/ordersTableParams.atom'
import { ORDERS_TABLE_PAGE_SIZE } from '../../state/params/ordersTableParams.constants'
import { getParsedOrderFromTableItem } from '../../utils/orderTableGroupUtils'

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

  const isDcaTable = useAtomValue(isDcaTableAtom)
  const [showAll, setShowAll] = useState(false)
  const count = filteredOrders.length
  const preview = shouldPreview(isDcaTable, currentTab, showAll, count)
  const ordersPage = filteredOrders.slice(step - ORDERS_TABLE_PAGE_SIZE, preview ? 4 : step)

  const onScroll = useCallback(() => {
    // Emit event to close OrderContextMenu
    document.body.dispatchEvent(new Event('mousedown', { bubbles: true }))
  }, [])

  const isTwapTable = orderType === TabOrderTypes.ADVANCED

  const isSolana = isSolanaChain(chainId)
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
              const parent = getParsedOrderFromTableItem(item)
              const key = isDcaTable ? (parent.composableCowInfo?.twapOrderHash ?? parent.id) : parent.id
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

      {preview && (
        <DcaFooter>
          <Trans>Showing 4 of {count} plans</Trans>
          <button type="button" onClick={() => setShowAll(true)}>
            <Trans>Show all {count} →</Trans>
          </button>
        </DcaFooter>
      )}

      {/* Only show pagination if more than 1 page available */}
      {count > ORDERS_TABLE_PAGE_SIZE && (
        <OrdersTablePagination
          getPageUrl={getPageUrl}
          pageSize={ORDERS_TABLE_PAGE_SIZE}
          totalCount={count}
          currentPage={currentPageNumber}
        />
      )}

      {!isDcaTable && currentTab === OrderTabId.OPEN && step >= count && (
        <LoadMoreOrdersSection totalOpenOrders={count} orderType={orderType} />
      )}
    </TableWrapper>
  )
}

function shouldPreview(dca: boolean, tab: OrderTabId | null, showAll: boolean, count: number): boolean {
  return dca && tab === OrderTabId.HISTORY && !showAll && count > 4 && count <= ORDERS_TABLE_PAGE_SIZE
}
