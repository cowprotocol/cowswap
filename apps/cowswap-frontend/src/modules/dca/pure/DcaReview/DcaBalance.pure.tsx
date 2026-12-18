import { ReactNode } from 'react'

import type { CurrencyAmount, Token } from '@cowprotocol/currency'
import { TokenAmount } from '@cowprotocol/ui'

import { Plural, Trans } from '@lingui/react/macro'

interface DcaBalanceProps {
  balance: CurrencyAmount<Token> | undefined
  funded: bigint | undefined
  numOfParts: number
}

export function DcaBalance({ balance, funded, numOfParts }: DcaBalanceProps): ReactNode {
  if (!balance || funded === undefined) return '—'

  return (
    <span>
      <TokenAmount amount={balance} tokenSymbol={balance.currency} />,{' '}
      {funded >= BigInt(numOfParts) ? (
        <Trans>covers all {numOfParts} trades</Trans>
      ) : (
        <Plural value={Number(funded)} one="covers # trade" other="covers # trades" />
      )}
    </span>
  )
}
