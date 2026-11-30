import { formatFiatAmount } from '@cowprotocol/common-utils'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { Nullish } from 'types'

export function formatWaitAndSaveAmount(amount: Nullish<CurrencyAmount<Currency>>): string | undefined {
  if (!amount || !amount.greaterThan(0)) return undefined

  const centScale = Math.max(amount.currency.decimals - 2, 0)
  const oneCent = CurrencyAmount.fromRawAmount(amount.currency, (10n ** BigInt(centScale)).toString())
  if (amount.lessThan(oneCent)) return '<$0.01'

  const formatted = formatFiatAmount(amount)
  if (!formatted) return undefined

  return `$${formatted}`
}
