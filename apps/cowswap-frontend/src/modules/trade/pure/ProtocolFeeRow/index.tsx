import { ReactNode } from 'react'

import { bpsToPercent, trimTrailingZeros } from '@cowprotocol/common-utils'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { FiatAmount, SimpleStyledText, TokenAmount, UI } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import styled from 'styled-components/macro'
import { Nullish } from 'types'

import { PROTOCOL_FEE_SCALE } from 'common/constants/common'

import { ReviewOrderModalAmountRow } from '../ReviewOrderModalAmountRow'

const CoveredAmount = styled.span`
  text-decoration: line-through;
  opacity: 0.5;
`

const FreeText = styled.span`
  color: var(${UI.COLOR_GREEN});
`

interface ProtocolFeeRowProps {
  protocolFeeAmount: Nullish<CurrencyAmount<Currency>>
  protocolFeeUsd: Nullish<CurrencyAmount<Currency>>
  protocolFeeBps: number | undefined
  withTimelineDot: boolean
  isLast?: boolean
  loading?: boolean
  detailRowStyle?: boolean
  waived?: boolean
  testId?: string
}

export function ProtocolFeeRow({
  protocolFeeAmount,
  protocolFeeUsd,
  protocolFeeBps,
  withTimelineDot,
  isLast = false,
  loading = false,
  detailRowStyle = false,
  waived = false,
  testId,
}: ProtocolFeeRowProps): ReactNode {
  const protocolFeeAsPercent = protocolFeeBps
    ? trimTrailingZeros(
        bpsToPercent(protocolFeeBps * PROTOCOL_FEE_SCALE)
          .divide(PROTOCOL_FEE_SCALE)
          .toSignificant(),
      )
    : null
  const hasAmount = !!protocolFeeAmount && !protocolFeeAmount.equalTo(0)

  if (!waived && (!hasAmount || !protocolFeeBps || !protocolFeeAsPercent)) {
    return null
  }

  return (
    <ReviewOrderModalAmountRow
      withTimelineDot={withTimelineDot}
      amount={waived ? undefined : protocolFeeAmount}
      fiatAmount={waived ? undefined : protocolFeeUsd}
      tooltip={<ProtocolFeeTooltip waived={waived} protocolFeeBps={protocolFeeBps} />}
      label={
        <>
          {t`Protocol fee`} {!loading && protocolFeeAsPercent && ` (${protocolFeeAsPercent}%)`}
        </>
      }
      isLast={isLast}
      loading={loading}
      detailRowStyle={detailRowStyle}
      testId={testId}
    >
      {waived && !loading && <WaivedProtocolFeeAmount amount={protocolFeeAmount} usd={protocolFeeUsd} />}
    </ReviewOrderModalAmountRow>
  )
}

function ProtocolFeeTooltip({
  waived,
  protocolFeeBps,
}: {
  waived: boolean
  protocolFeeBps: number | undefined
}): ReactNode {
  if (!protocolFeeBps) {
    return (
      <SimpleStyledText>
        <p>
          <Trans>This fee is waived with Wait & Save.</Trans>
        </p>
      </SimpleStyledText>
    )
  }

  return (
    <SimpleStyledText>
      <p>
        <Trans>
          This {protocolFeeBps} BPS fee incentivizes solvers to find better prices for users. It is only applied if the
          trade is executed.
        </Trans>
      </p>
      {waived && (
        <p>
          <Trans>This fee is waived with Wait & Save.</Trans>
        </p>
      )}
    </SimpleStyledText>
  )
}

function WaivedProtocolFeeAmount({
  amount,
  usd,
}: {
  amount: Nullish<CurrencyAmount<Currency>>
  usd: Nullish<CurrencyAmount<Currency>>
}): ReactNode {
  if (!amount || amount.equalTo(0)) {
    return (
      <FreeText>
        <Trans>FREE</Trans>
      </FreeText>
    )
  }

  return (
    <>
      <CoveredAmount data-testid="struck-amount">
        <TokenAmount amount={amount} tokenSymbol={amount.currency} />
        {usd && (
          <>
            &nbsp;
            <FiatAmount amount={usd} withParentheses />
          </>
        )}
      </CoveredAmount>
      &nbsp;
      <FreeText>
        <Trans>FREE</Trans>
      </FreeText>
    </>
  )
}
