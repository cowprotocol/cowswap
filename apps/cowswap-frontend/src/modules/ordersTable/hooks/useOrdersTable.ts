import { useSetAtom } from 'jotai'
import { useLayoutEffect } from 'react'

import { TabOrderTypes } from 'entities/routes/routes.atom'

import { resetOrdersTableFiltersAtom } from '../state/filters/ordersTableFilters.atom'
import { isDcaTableAtom, ordersTableOrderTypeAtom } from '../state/ordersTableOrderType.atom'

export function useOrdersTable(orderType: TabOrderTypes, isDca = false): void {
  const setOrdersTableOrderType = useSetAtom(ordersTableOrderTypeAtom)
  const setIsDca = useSetAtom(isDcaTableAtom)
  const resetFilters = useSetAtom(resetOrdersTableFiltersAtom)

  // Using useEffect instead of useLayoutEffect will create a race condition between the page we are leaving and the one
  // we are going to (e.g. LIMIT => ADVANCED).
  useLayoutEffect(() => {
    setOrdersTableOrderType(orderType)
    setIsDca(isDca)
    resetFilters()
  }, [orderType, isDca, setOrdersTableOrderType, setIsDca, resetFilters])
}
