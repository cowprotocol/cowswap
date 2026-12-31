import type { ReactNode } from 'react'

import type { CurrencyAmount, Token } from '@cowprotocol/currency'

import { Plural, Trans } from '@lingui/react/macro'

import type { DcaPartCounts } from '../../dcaOrder.types'

interface DcaCancelCountsProps {
  counts: DcaPartCounts
  amount: CurrencyAmount<Token>
}
export function DcaCancelCounts(props: DcaCancelCountsProps): ReactNode {
  const {
    counts: { filled, skipped, open, scheduled },
    amount,
  } = props
  const symbol = amount.currency.symbol
  const total =
    scheduled === undefined ? undefined : amount.multiply(BigInt(scheduled)).toExact({ groupSeparator: ',' })
  return (
    <>
      <span>
        <Trans>{filled} filled</Trans>
        {skipped !== undefined && <Trans> · {skipped} skipped</Trans>}
        {open !== undefined && <Trans> · {open} open</Trans>}
        {scheduled !== undefined && <Trans> · {scheduled} scheduled</Trans>}
      </span>
      {scheduled !== undefined && scheduled > 0 && (
        <p>
          <Plural value={scheduled} one="Stops # scheduled trade" other="Stops # scheduled trades" />{' '}
          <Trans>
            (up to {total} {symbol}).
          </Trans>
        </p>
      )}
    </>
  )
}
