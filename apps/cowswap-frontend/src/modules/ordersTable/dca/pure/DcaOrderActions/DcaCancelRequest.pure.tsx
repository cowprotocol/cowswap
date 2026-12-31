import type { ReactNode } from 'react'

import { CurrencyAmount, type Token } from '@cowprotocol/currency'
import { ButtonError, ButtonSecondary, CloseIconButton, InlineBanner, StatusColorVariant } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'

import type { RequestCancellationModalProps } from 'common/pure/CancellationModal/types'

import { DcaCancelCounts } from './DcaCancelCounts.pure'
import * as styledEl from './DcaCancelRequest.styled'

import type { DcaPartCounts } from '../../dcaOrder.types'

export interface DcaCancelRequestProps extends RequestCancellationModalProps {
  counts?: DcaPartCounts
  cadence?: string
  recipient?: string
  partSellAmount: string
  inputToken: Token
  outputToken: Token
  feeUsd?: string
}

export function DcaCancelRequest(props: DcaCancelRequestProps): ReactNode {
  const {
    partSellAmount,
    recipient,
    inputToken,
    outputToken,
    cadence,
    counts,
    onDismiss,
    triggerCancellation,
    defaultType,
    feeUsd,
    txCost,
    nativeCurrency,
  } = props
  const part = CurrencyAmount.fromRawAmount(inputToken, partSellAmount)
  const amount = part.toExact({ groupSeparator: ',' })
  const symbol = inputToken.symbol
  const estimatedFee = feeUsd
    ? '$' + feeUsd
    : txCost
      ? CurrencyAmount.fromRawAmount(nativeCurrency, txCost).toSignificant(5) + ' ' + nativeCurrency.symbol
      : undefined
  return (
    <styledEl.Request>
      <header>
        <Trans>Cancel DCA plan</Trans>
        <CloseIconButton onClick={onDismiss} closeOnEscape={false} />
      </header>
      <styledEl.Summary>
        <strong>
          {amount} {symbol} → {outputToken.symbol}
          {cadence && ` · ${cadence}`} {recipient && <Trans>· to {recipient}</Trans>}
        </strong>
        {counts && <DcaCancelCounts counts={counts} amount={part} />}
      </styledEl.Summary>
      <p>
        <Trans>Your funds stay in your wallet. Filled trades are not affected.</Trans>
      </p>
      {counts?.open !== 0 && (
        <p>
          <Trans>
            Your open trade ({amount} {symbol}) may still fill until cancellation confirms.
          </Trans>
        </p>
      )}
      {defaultType === 'onChain' && (
        <InlineBanner bannerType={StatusColorVariant.Alert} hideIcon padding="12px" borderRadius="12px">
          {estimatedFee ? (
            <Trans>Estimated network fee: ~{estimatedFee} (review in wallet).</Trans>
          ) : (
            <Trans>Review the network fee in your wallet.</Trans>
          )}
        </InlineBanner>
      )}
      <footer>
        <ButtonSecondary onClick={onDismiss}>
          <Trans>Keep plan</Trans>
        </ButtonSecondary>
        <ButtonError error onClick={() => triggerCancellation(defaultType)}>
          <Trans>Cancel plan</Trans>
        </ButtonError>
      </footer>
    </styledEl.Request>
  )
}
