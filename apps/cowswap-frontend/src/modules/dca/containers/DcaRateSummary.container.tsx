import { type ReactNode, useState } from 'react'

import type { CurrencyAmount, Token } from '@cowprotocol/currency'

import { useLingui } from '@lingui/react/macro'

import {
  TradeRows,
  TradeTotalCostsDetails,
  NetworkCostsRow,
  ReviewOrderModalAmountRow,
  getTotalCosts,
  type ReceiveAmountInfo,
} from 'modules/trade'

import { useRateInfoParams } from 'common/hooks/useRateInfoParams'

interface DcaRateSummaryProps {
  minimum: CurrencyAmount<Token> | undefined
  quote: ReceiveAmountInfo | null
  tradeCount: number
}

export function DcaRateSummary({ minimum, quote, tradeCount: count }: DcaRateSummaryProps): ReactNode {
  const { t } = useLingui()
  const amounts = quote?.beforeAllFees
  const rateInfoParams = useRateInfoParams(amounts?.sellAmount, amounts?.buyAmount)
  const [open, setOpen] = useState(false)
  if (!quote || !Number.isSafeInteger(count) || count < 2) return null

  return (
    <TradeRows>
      <TradeTotalCostsDetails
        rateInfoParams={rateInfoParams}
        totalCosts={getTotalCosts(quote).multiply(count)}
        isFeeDetailsOpen={open}
        toggleAccordion={() => setOpen(!open)}
      >
        <NetworkCostsRow
          networkFeeAmount={quote.costs.networkFee.amountInSellCurrency}
          networkFeeAmountUsd={null}
          amountSuffix={<span>&nbsp;{t`per buy`}</span>}
        />
        {minimum && (
          <ReviewOrderModalAmountRow
            amount={minimum}
            label={t`Minimum per buy`}
            tooltip={t`The least you will receive after costs for each completed trade.`}
          />
        )}
      </TradeTotalCostsDetails>
    </TradeRows>
  )
}
