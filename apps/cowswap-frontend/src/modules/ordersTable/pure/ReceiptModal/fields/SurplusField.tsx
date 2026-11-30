import { isSellOrder } from '@cowprotocol/common-utils'
import { CurrencyAmount } from '@cowprotocol/currency'
import { TokenAmount } from '@cowprotocol/ui'

import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { formatSurplusPercent } from './surplusPercent.utils'

import * as styledEl from '../ReceiptModal.styled'

interface Props {
  order: ParsedOrder
}

// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function SurplusField({ order }: Props) {
  const { kind, inputToken, outputToken } = order
  const { surplusAmount, surplusPercentage } = order.executionData

  const surplusToken = isSellOrder(kind) ? outputToken : inputToken

  if (!surplusToken || !surplusAmount || surplusAmount.decimalPlaces(0).lte(0)) {
    return <styledEl.Value>-</styledEl.Value>
  }

  const parsedSurplus = CurrencyAmount.fromRawAmount(surplusToken, surplusAmount.decimalPlaces(0).toFixed())
  const formattedPercent = surplusPercentage ? formatSurplusPercent(surplusPercentage) : undefined

  return (
    <styledEl.Value title={`${parsedSurplus.toExact()} ${surplusToken.symbol}`}>
      <styledEl.InlineWrapper>
        <styledEl.Surplus>{formattedPercent}</styledEl.Surplus>
        <span>
          <TokenAmount amount={parsedSurplus} tokenSymbol={surplusToken} />
        </span>
      </styledEl.InlineWrapper>
    </styledEl.Value>
  )
}
