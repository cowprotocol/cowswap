import { useCallback, useMemo, useState } from 'react'

import { Token } from '@cowprotocol/currency'

import { useApproveCurrency, useIsInfiniteApproveDisabled } from 'modules/erc20Approve'

import { useSafeEffect } from 'common/hooks/useSafeMemo'

import { OrderActions } from '../state/ordersTable.types'
import { getOrderTokenApproveAmount } from '../utils/getOrderTokenApproveAmount'

interface OrderTokenToApprove {
  token: Token
  sellAmount: string | undefined
}

export function useOrdersTableTokenApprove(): OrderActions['approveOrderToken'] {
  const [tokenToApprove, setTokenToApprove] = useState<OrderTokenToApprove | undefined>(undefined)
  const isInfiniteApproveDisabled = useIsInfiniteApproveDisabled()

  const amountToApprove = useMemo(() => {
    return tokenToApprove ? getOrderTokenApproveAmount({ ...tokenToApprove, isInfiniteApproveDisabled }) : undefined
  }, [tokenToApprove, isInfiniteApproveDisabled])

  const tradeApproveCallback = useApproveCurrency(amountToApprove)

  // Trigger approve flow once amountToApprove is set
  useSafeEffect(() => {
    if (amountToApprove && tradeApproveCallback) {
      tradeApproveCallback(BigInt(amountToApprove.quotient.toString()))
      setTokenToApprove(undefined)
    }
  }, [amountToApprove, tradeApproveCallback])

  return useCallback((token, sellAmount) => setTokenToApprove({ token, sellAmount }), [])
}
