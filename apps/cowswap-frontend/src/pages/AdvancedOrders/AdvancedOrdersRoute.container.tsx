import { useAtomValue } from 'jotai'
import { ReactNode } from 'react'

import { Navigate, useLocation, useParams } from 'react-router'

import { Loading } from 'legacy/components/FlashingLoading'

import { Routes } from 'common/constants/routes'
import {
  getAdvancedOrderPath,
  isAdvancedTrade,
  TradeType,
  useTradeTypeInfoFromUrl,
} from 'common/modules/tradeNavigation'
import { featureFlagsAtom, featureFlagsStatusAtom } from 'common/state/featureFlagsState'

import { AdvancedOrdersPage } from './AdvancedOrders.page'

export function AdvancedOrdersRoute(): ReactNode {
  const params = useParams()
  const { search } = useLocation()
  const tradeType = useTradeTypeInfoFromUrl()?.tradeType
  const { isDcaEnabled } = useAtomValue(featureFlagsAtom)
  const status = useAtomValue(featureFlagsStatusAtom)
  const isDca = tradeType === TradeType.DCA

  if (isDca && status === 'loading' && isDcaEnabled === undefined) return <Loading />

  if (!isAdvancedTrade(tradeType) || (isDca && !isDcaEnabled)) {
    return <Navigate replace to={{ pathname: getAdvancedOrderPath(Routes.TWAP, params), search }} />
  }

  return <AdvancedOrdersPage tradeType={tradeType} />
}
