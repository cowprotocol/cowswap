import { ReactNode } from 'react'

import { useUsdAmount } from 'modules/usdAmount'

import { useSolanaAccountRent } from '../../hooks/useSolanaAccountRent'
import { AccountRentRow } from '../../pure/AccountRentRow'

interface SolanaAccountRentRowProps {
  withTimelineDot?: boolean
  detailRowStyle?: boolean
}

/**
 * The account deposit as the quote reports it, for the surfaces that have no `ReceiveAmountInfo` to
 * read it from — `TradeFeesAndCosts` covers the ones that do.
 */
export function SolanaAccountRentRow({
  withTimelineDot = false,
  detailRowStyle = false,
}: SolanaAccountRentRowProps): ReactNode {
  const accountRent = useSolanaAccountRent()
  const accountRentUsd = useUsdAmount(accountRent?.amount).value

  if (!accountRent) return null

  return (
    <AccountRentRow
      rentAmount={accountRent.amount}
      rentAmountUsd={accountRentUsd}
      buyTokenSymbol={accountRent.buyTokenSymbol}
      withTimelineDot={withTimelineDot}
      detailRowStyle={detailRowStyle}
    />
  )
}
