import { useAtomValue } from 'jotai'
import { ReactNode } from 'react'

import { useWalletInfo } from '@cowprotocol/wallet'

import { OrderTabId, TabOrderTypes } from 'entities/routes/routes.atom'

import { useSetOrdersTableDrawerOpen } from 'modules/trade'

import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'
import { TradeType, useTradeTypeInfoFromUrl } from 'common/modules/tradeNavigation'

import { OrdersTableNoOrdersContent } from './NoOrders/OrdersTableNoOrdersContent'
import { OrdersTableNoWalletContent } from './NoWallet/OrdersTableNoWalletContent'
import { OrdersTableUnsupportedNetworkContent } from './UnsupportedNetwork/OrdersTableUnsupportedNetworkContent'

import { DcaEmptyState } from '../../../dca/pure/shared/DcaEmptyState.pure'
import { ordersTableStateAtom } from '../../../state/ordersTable.atoms'
import { ordersTableTabIdAtom } from '../../../state/params/ordersTableParams.atom'
import { HistoryStatusFilter } from '../../../utils/getFilteredOrders'
import { OrdersTable } from '../OrdersTable.pure'

interface OrdersTableContentProps {
  orderType: TabOrderTypes
  searchTerm: string
  historyStatusFilter: HistoryStatusFilter
}

export function OrdersTableContent({ orderType, searchTerm, historyStatusFilter }: OrdersTableContentProps): ReactNode {
  const setDrawerOpen = useSetOrdersTableDrawerOpen()
  const tradeType = useTradeTypeInfoFromUrl()?.tradeType
  const currentTabId = useAtomValue(ordersTableTabIdAtom)
  const { orders, filteredOrders, hasHydratedOrders } = useAtomValue(ordersTableStateAtom)
  const isProviderNetworkUnsupported = useIsProviderNetworkUnsupported()
  const { account } = useWalletInfo()

  if (!account) {
    return <OrdersTableNoWalletContent />
  }

  if (isProviderNetworkUnsupported) {
    return <OrdersTableUnsupportedNetworkContent />
  }

  if (
    tradeType === TradeType.DCA &&
    orderType === TabOrderTypes.ADVANCED &&
    hasHydratedOrders &&
    !orders?.length &&
    !searchTerm &&
    filteredOrders?.length === 0 &&
    (currentTabId === OrderTabId.OPEN || currentTabId === OrderTabId.HISTORY)
  ) {
    return (
      <DcaEmptyState
        history={currentTabId === OrderTabId.HISTORY}
        onCreate={() => {
          setDrawerOpen(false)
          window.scrollTo({ top: 0 })
          requestAnimationFrame(() =>
            document
              .querySelector<HTMLElement>('#input-currency-input input, input#input-currency-input')
              ?.focus({ preventScroll: true }),
          )
        }}
      />
    )
  }

  return filteredOrders?.length === 0 ? (
    <OrdersTableNoOrdersContent
      orderType={orderType}
      currentTab={currentTabId}
      searchTerm={searchTerm}
      historyStatusFilter={historyStatusFilter}
      hasHydratedOrders={hasHydratedOrders}
      hasOrders={!!orders?.length}
    />
  ) : (
    <OrdersTable orderType={orderType} currentTab={currentTabId} />
  )
}
