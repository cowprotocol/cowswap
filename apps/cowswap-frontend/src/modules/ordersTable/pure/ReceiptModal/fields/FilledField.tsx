import { isSellOrder } from '@cowprotocol/common-utils'
import { PercentDisplay, TokenAmount } from '@cowprotocol/ui'

import { Select, Trans } from '@lingui/react/macro'

import { getFilledAmounts } from 'utils/orderUtils/getFilledAmounts'
import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { ProgressBar, ProgressBarWrapper } from '../../../containers/OrderRow/OrderRow.styled'
import * as styledEl from '../ReceiptModal.styled'

interface Props {
  order: ParsedOrder
}

// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function FilledField({ order }: Props) {
  const {
    kind,
    executionData: { filledPercentage, filledPercentDisplay, fullyFilled },
  } = order
  const { mainAmount, formattedFilledAmount, formattedSwappedAmount } = getFilledAmounts(order)

  const touched = filledPercentage?.gt(0)
  const side = isSellOrder(kind) ? 'sell' : 'buy'
  const filled = (
    <b>
      <TokenAmount amount={formattedFilledAmount} tokenSymbol={formattedFilledAmount.currency} />
    </b>
  )
  const total = (
    <b>
      <TokenAmount amount={mainAmount} tokenSymbol={mainAmount?.currency} />
    </b>
  )
  const swapped = (
    <b>
      <TokenAmount amount={formattedSwappedAmount} tokenSymbol={formattedSwappedAmount.currency} />
    </b>
  )

  return (
    <styledEl.Value>
      <styledEl.InlineWrapper>
        <ProgressBarWrapper>
          <ProgressBar value={filledPercentDisplay}></ProgressBar>
          <b>
            <PercentDisplay percent={filledPercentDisplay} />
          </b>
        </ProgressBarWrapper>
      </styledEl.InlineWrapper>

      <styledEl.InlineWrapper>
        <span>
          {fullyFilled ? (
            <Trans>
              {filled} <Select value={side} _sell="sold" other="bought" /> for a total of {swapped}
            </Trans>
          ) : touched ? (
            <Trans>
              {filled} of {total} <Select value={side} _sell="sold" other="bought" /> for a total of {swapped}
            </Trans>
          ) : (
            <Trans>
              {filled} of {total} <Select value={side} _sell="sold" other="bought" />
            </Trans>
          )}
        </span>
      </styledEl.InlineWrapper>
    </styledEl.Value>
  )
}
