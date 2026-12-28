import { ReactNode } from 'react'

import type { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { FiatAmount, TokenAmount } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'

import { useFreezeWhileConfirming } from 'modules/trade'
import { useUsdAmount } from 'modules/usdAmount'

export function DcaNetworkCosts({ fee }: { fee: CurrencyAmount<Currency> }): ReactNode {
  const fiat = useFreezeWhileConfirming(useUsdAmount(fee).value)
  const cost = fiat ? <FiatAmount amount={fiat} accurate /> : <TokenAmount amount={fee} tokenSymbol={fee.currency} />

  return (
    <span>
      &nbsp;<Trans>({cost} per trade) + setup gas</Trans>
    </span>
  )
}
