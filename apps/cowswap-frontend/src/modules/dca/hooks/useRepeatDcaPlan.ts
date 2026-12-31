import { useAtomValue, useSetAtom } from 'jotai'

import { FractionUtils } from '@cowprotocol/common-utils'
import { areAddressesEqual, OrderKind } from '@cowprotocol/cow-sdk'
import { safeFromRawAmount, type Token } from '@cowprotocol/currency'
import type { Command } from '@cowprotocol/types'

import { dcaOrdersAtom, getDefaultAdvancedOrdersState } from 'modules/advancedOrders'
import { useSetOrdersTableDrawerOpen } from 'modules/trade'
import type { TwapOrderItem } from 'modules/twap'

import { Routes } from 'common/constants/routes'
import { useTradeNavigate } from 'common/modules/tradeNavigation'

import { dcaDispatchAtom } from '../state/dcaDraft.atoms'
import { dcaReviewSnapshotAtom } from '../state/dcaReview.atoms'
import { advancedWidgetDeadlineAtom } from '../state/dcaTiming.atoms'
import { getRepeatDraft } from '../utils/dcaRepeat.utils'

export function useRepeatDcaPlan(item: TwapOrderItem, sellToken: Token): Command | undefined {
  const dispatch = useSetAtom(dcaDispatchAtom)
  const setTrade = useSetAtom(dcaOrdersAtom)
  const setSnapshot = useSetAtom(dcaReviewSnapshotAtom)
  const setDrawerOpen = useSetOrdersTableDrawerOpen()
  const navigate = useTradeNavigate()
  const deadline = useAtomValue(advancedWidgetDeadlineAtom)
  const { chainId, order } = item
  const draft = getRepeatDraft(order)
  if (
    deadline !== undefined ||
    !draft ||
    sellToken.chainId !== chainId ||
    !areAddressesEqual(order.sellToken, sellToken.address)
  )
    return
  const amount = safeFromRawAmount(sellToken, order.partSellAmount)
  if (!amount?.greaterThan(0n)) return
  return () => {
    const pair = { inputCurrencyId: order.sellToken, outputCurrencyId: order.buyToken }
    setSnapshot(null)
    dispatch({ type: 'planRepeated', draft })
    setTrade({
      ...getDefaultAdvancedOrdersState(chainId),
      ...pair,
      inputCurrencyAmount: FractionUtils.serializeFractionToJSON(amount),
    })
    setDrawerOpen(false)
    void navigate(chainId, pair, { amount: amount.toExact(), kind: OrderKind.SELL }, Routes.DCA)
  }
}
