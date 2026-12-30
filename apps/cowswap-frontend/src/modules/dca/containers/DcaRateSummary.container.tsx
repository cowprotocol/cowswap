import { memo, type ReactNode, useState } from 'react'

import type { CurrencyAmount, Token } from '@cowprotocol/currency'

import { Trans, useLingui } from '@lingui/react/macro'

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
  minPartLimit: CurrencyAmount<Token> | undefined
  quote: ReceiveAmountInfo | null
  numOfParts: number
}

export const DcaRateSummary = memo(function DcaRateSummary(props: DcaRateSummaryProps): ReactNode {
  const { minPartLimit, quote, numOfParts: count } = props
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
        keepTotalVisible
        feeWrapper={renderTotalCosts}
        isFeeDetailsOpen={open}
        toggleAccordion={() => setOpen(!open)}
      >
        <NetworkCostsRow
          networkFeeAmount={quote.costs.networkFee.amountInSellCurrency}
          networkFeeAmountUsd={null}
          amountSuffix={<span>&nbsp;{t`per buy`}</span>}
        />
        {minPartLimit && (
          <ReviewOrderModalAmountRow
            amount={minPartLimit}
            label={t`Minimum per buy`}
            tooltip={t`The least you will receive after costs for each completed buy.`}
          />
        )}
      </TradeTotalCostsDetails>
    </TradeRows>
  )
})

function renderTotalCosts(fee: ReactNode): ReactNode {
  return (
    <span>
      <Trans>Total costs {fee}</Trans>
    </span>
  )
}
