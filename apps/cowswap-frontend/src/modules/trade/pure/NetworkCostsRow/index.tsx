import { ReactNode } from 'react'

import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { SimpleStyledText } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { ReviewOrderModalAmountRow } from '../ReviewOrderModalAmountRow'

interface NetworkCostsRowProps {
  networkFeeAmount: CurrencyAmount<Currency>
  networkFeeAmountUsd: CurrencyAmount<Currency> | null
  withTimelineDot?: boolean
  amountSuffix?: ReactNode
  tooltipSuffix?: ReactNode
  isLast?: boolean
  testId?: string
}

export function NetworkCostsRow({
  withTimelineDot,
  networkFeeAmount,
  networkFeeAmountUsd,
  amountSuffix,
  tooltipSuffix,
  isLast = false,
  testId,
}: NetworkCostsRowProps): ReactNode {
  const { t } = useLingui()

  return (
    <ReviewOrderModalAmountRow
      withTimelineDot={withTimelineDot}
      amount={networkFeeAmount}
      fiatAmount={networkFeeAmountUsd}
      amountSuffix={amountSuffix}
      tooltip={
        <SimpleStyledText>
          <p>
            <Trans>This is the cost of settling your order on-chain, including gas and any LP fees.</Trans>
          </p>
          <p>
            <Trans>CoW Swap will try to lower this cost where possible.</Trans>
          </p>
          {tooltipSuffix}
        </SimpleStyledText>
      }
      label={t`Network costs (est.)`}
      isLast={isLast}
      testId={testId}
    />
  )
}
