import { memo, ReactNode } from 'react'

import type { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { FiatAmount, TokenAmount } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { ConfirmDetailsItem, useFreezeWhileConfirming } from 'modules/trade'
import { useUsdAmount } from 'modules/usdAmount'

interface DcaNetworkCostsProps {
  fee: CurrencyAmount<Currency>
  count: number
}

export const DcaNetworkCosts = memo(function DcaNetworkCosts(props: DcaNetworkCostsProps): ReactNode {
  const { fee, count } = props
  const { t } = useLingui()
  const fiat = useFreezeWhileConfirming(useUsdAmount(fee).value)
  const cost = fiat ? <FiatAmount amount={fiat} accurate /> : <TokenAmount amount={fee} tokenSymbol={fee.currency} />

  return (
    <ConfirmDetailsItem
      label={t`Network costs (est.)`}
      tooltip={t`Estimated settlement costs if every buy fills. You also pay gas to place the plan on-chain.`}
    >
      <span>
        {fiat ? (
          <FiatAmount amount={fiat.multiply(count)} />
        ) : (
          <TokenAmount amount={fee.multiply(count)} tokenSymbol={fee.currency} />
        )}{' '}
        <Trans>({cost} per buy) + setup gas</Trans>
      </span>
    </ConfirmDetailsItem>
  )
})
