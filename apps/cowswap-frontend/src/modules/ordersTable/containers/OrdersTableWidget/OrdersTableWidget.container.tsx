import { useAtomValue } from 'jotai'
import { ReactNode, useLayoutEffect, useMemo } from 'react'

import { useStateWithDeferredValue } from '@cowprotocol/common-hooks'

import { t } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { OrderTabId, TabOrderTypes } from 'entities/routes/routes.atom'

import { OrderStatus } from 'legacy/state/orders/actions'

import { usePendingOrdersPrices } from 'modules/orders'

import { UnfillableOrdersUpdater } from 'common/updaters/orders/UnfillableOrdersUpdater'
import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import {
  SearchIcon,
  SearchInput,
  SearchInputContainer,
  StyledCloseIcon,
  SelectContainer,
  Select,
} from './OrdersTableWidget.styled'

import { usePartiallyUpdateOrdersTableFiltersAtom } from '../../hooks/usePartiallyUpdateOrdersTableFiltersAtom'
import { OrdersTableContainer } from '../../pure/OrdersTable/Container/OrdersTableContainer.pure'
import { ordersTableFiltersAtom, ordersTableFiltersResetSignalAtom } from '../../state/filters/ordersTableFilters.atom'
import { ordersTableStateAtom } from '../../state/ordersTable.atoms'
import { isDcaTableAtom } from '../../state/ordersTableOrderType.atom'
import { ordersTableParamsAtom } from '../../state/params/ordersTableParams.atom'
import { ORDERS_TABLE_PAGE_SIZE } from '../../state/params/ordersTableParams.constants'
import { HistoryStatusFilter } from '../../utils/getFilteredOrders'
import { tableItemsToOrders } from '../../utils/orderTableGroupUtils'
import { MultipleCancellationMenu } from '../MultipleCancellationMenu/MultipleCancellationMenu.container'
import { OrdersReceiptModal } from '../OrdersReceiptModal/OrdersReceiptModal.container'

function getOrdersPageChunk(orders: ParsedOrder[], pageSize: number, pageNumber: number): ParsedOrder[] {
  const start = (pageNumber - 1) * pageSize
  const end = start + pageSize
  return orders.slice(start, end)
}

const tabsWithPendingOrders: OrderTabId[] = [OrderTabId.OPEN, OrderTabId.UNFILLABLE] as const

export interface OrdersTableWidgetProps {
  orderType: TabOrderTypes
}

export function OrdersTableWidget({ orderType }: OrdersTableWidgetProps): ReactNode {
  const { i18n } = useLingui()

  const isDca = useAtomValue(isDcaTableAtom)
  const filters = useAtomValue(ordersTableFiltersAtom)
  const { searchTerm: searchTermFilter, historyStatusFilter } = filters
  const partiallyUpdateOrdersTableFilters = usePartiallyUpdateOrdersTableFiltersAtom()
  const ordersTableFiltersResetSignal = useAtomValue(ordersTableFiltersResetSignalAtom)

  const [searchTerm, setSearchTerm] = useStateWithDeferredValue(searchTermFilter, (searchTerm) => {
    partiallyUpdateOrdersTableFilters({ searchTerm })
  })

  // `useStateWithDeferredValue` only uses the atom value as initial state. Clear local input when switching order
  // type pages (useOrdersTable resets filters on the parent).
  useLayoutEffect(() => {
    setSearchTerm('')
  }, [orderType, setSearchTerm])

  useLayoutEffect(() => {
    if (ordersTableFiltersResetSignal === 0) return

    setSearchTerm('')
  }, [ordersTableFiltersResetSignal, setSearchTerm])

  const resetSearchTerm = (): void => {
    setSearchTerm('')
    partiallyUpdateOrdersTableFilters({ searchTerm: '' })
  }

  const handleSearchTermChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(e.target.value)
  }

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    partiallyUpdateOrdersTableFilters({ historyStatusFilter: e.target.value as HistoryStatusFilter })
  }

  const { filteredOrders, reduxOrders } = useAtomValue(ordersTableStateAtom)
  const ordersTableParams = useAtomValue(ordersTableParamsAtom)
  const currentTabId = ordersTableParams.tab
  const currentPageNumber = ordersTableParams.page
  const pendingOrdersPrices = usePendingOrdersPrices()

  const pendingOrdersInCurrentPage = useMemo(() => {
    const isTabWithPending = !!currentTabId && tabsWithPendingOrders.includes(currentTabId)

    if (!isTabWithPending || !filteredOrders || typeof currentPageNumber !== 'number') return undefined

    const currentPageItems = getOrdersPageChunk(
      tableItemsToOrders(filteredOrders),
      ORDERS_TABLE_PAGE_SIZE,
      currentPageNumber,
    )

    return currentPageItems.filter((order) => {
      return order.status === OrderStatus.PENDING
    })
  }, [currentTabId, filteredOrders, currentPageNumber])

  const hasPendingOrdersInCurrentPage = !!pendingOrdersInCurrentPage?.length

  return (
    <>
      {hasPendingOrdersInCurrentPage && <UnfillableOrdersUpdater orders={pendingOrdersInCurrentPage} />}

      <OrdersTableContainer orderType={orderType}>
        {!isDca && hasPendingOrdersInCurrentPage && (
          <MultipleCancellationMenu pendingOrders={pendingOrdersInCurrentPage} />
        )}

        {/* Show filters only if there are orders */}
        {!!reduxOrders?.length && (
          <>
            {/* Show onlyFilled select only in history tab */}
            {currentTabId === OrderTabId.HISTORY && (
              <SelectContainer>
                <Select name="historyStatusFilter" value={historyStatusFilter} onChange={handleSelectChange}>
                  <option value="filled">{isDca ? t`Filled plans` : i18n._('Filled orders')}</option>
                  <option value="cancelled">{isDca ? t`Cancelled plans` : i18n._('Cancelled orders')}</option>
                  <option value="expired">{isDca ? t`Expired plans` : i18n._('Expired orders')}</option>
                  <option value="all">{isDca ? t`All plans` : i18n._('All orders')}</option>
                </Select>
              </SelectContainer>
            )}

            <SearchInputContainer>
              <SearchIcon />
              <SearchInput
                type="text"
                placeholder={t`Token symbol, address`}
                name="searchTerm"
                value={searchTerm}
                onChange={handleSearchTermChange}
              />
              {searchTerm && <StyledCloseIcon onClick={resetSearchTerm} />}
            </SearchInputContainer>
          </>
        )}
      </OrdersTableContainer>

      {pendingOrdersPrices && <OrdersReceiptModal pendingOrdersPrices={pendingOrdersPrices} />}
    </>
  )
}
