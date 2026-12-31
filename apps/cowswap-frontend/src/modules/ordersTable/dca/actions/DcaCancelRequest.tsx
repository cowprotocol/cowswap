import type { ReactNode } from 'react'

import { CurrencyAmount, type Token } from '@cowprotocol/currency'
import { ButtonError, ButtonSecondary, UI } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans, Plural } from '@lingui/react/macro'
import { X } from 'react-feather'
import styled from 'styled-components/macro'

import type { RequestCancellationModalProps } from 'common/pure/CancellationModal/types'

import type { DcaActionsProps } from './DcaActions.container'

const Request = styled.div`
  display: grid;
  gap: 16px;
  padding: 24px;
  color: var(${UI.COLOR_TEXT_PAPER});
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  header,
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  header {
    font-weight: 600;
    font-size: 20px;
  }
  header button {
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  && footer button {
    flex: 1;
    height: 42px;
    min-height: 42px;
    padding: 0 8px;
    font-size: 15px;
    border: 0;
    border-radius: 12px;
    &:first-child {
      background: var(${UI.COLOR_PAPER_DARKER});
      color: var(${UI.COLOR_TEXT_PAPER});
    }
    &:hover {
      opacity: 0.85;
    }
  }
  p {
    margin: 0;
  }
`
const Summary = styled.div`
  display: grid;
  gap: 8px;
  border-radius: 14px;
  padding: 16px;
  background: var(${UI.COLOR_PAPER_DARKER});
  p {
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
    padding-top: 10px;
  }
`
const Fee = styled.div`
  border-radius: 12px;
  padding: 12px;
  color: var(${UI.COLOR_ALERT_TEXT});
  background: var(${UI.COLOR_ALERT_BG});
`

export interface DcaCancelRequestProps
  extends RequestCancellationModalProps,
    Pick<DcaActionsProps, 'counts' | 'cadence' | 'recipient'> {
  partSellAmount: string
  inputToken: Token
  outputToken: Token
  feeUsd?: string
}

interface DcaCancelCountsProps {
  counts: NonNullable<DcaActionsProps['counts']>
  amount: CurrencyAmount<Token>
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
    <Request>
      <header>
        <Trans>Cancel DCA plan</Trans>
        <button type="button" onClick={onDismiss} aria-label={t`Close`}>
          <X size={20} />
        </button>
      </header>
      <Summary>
        <strong>
          {amount} {symbol} → {outputToken.symbol}
          {cadence && ` · ${cadence}`} {recipient && <Trans>· to {recipient}</Trans>}
        </strong>
        {counts && <DcaCancelCounts counts={counts} amount={part} />}
      </Summary>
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
        <Fee>
          {estimatedFee ? (
            <Trans>Estimated network fee: ~{estimatedFee} (review in wallet).</Trans>
          ) : (
            <Trans>Review the network fee in your wallet.</Trans>
          )}
        </Fee>
      )}
      <footer>
        <ButtonSecondary onClick={onDismiss}>
          <Trans>Keep plan</Trans>
        </ButtonSecondary>
        <ButtonError error onClick={() => triggerCancellation(defaultType)}>
          <Trans>Cancel plan</Trans>
        </ButtonError>
      </footer>
    </Request>
  )
}

function DcaCancelCounts(props: DcaCancelCountsProps): ReactNode {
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
