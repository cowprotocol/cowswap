import { ReactNode } from 'react'

import type { CurrencyAmount, Token } from '@cowprotocol/currency'
import { TokenAmount } from '@cowprotocol/ui'

import { Plural, Trans } from '@lingui/react/macro'

interface DcaBalanceProps {
  balance: CurrencyAmount<Token> | undefined
  fundedParts: bigint | undefined
  numOfParts: number
}

export function DcaBalance(props: DcaBalanceProps): ReactNode {
  const { balance, fundedParts, numOfParts } = props
  if (!balance || fundedParts === undefined) return '—'

  return (
    <span>
      <TokenAmount amount={balance} tokenSymbol={balance.currency} />,{' '}
      {fundedParts >= BigInt(numOfParts) ? (
        <Trans>covers all {numOfParts} buys</Trans>
      ) : (
        <Plural value={Number(fundedParts)} one="covers # buy" other="covers # buys" />
      )}
    </span>
  )
}
