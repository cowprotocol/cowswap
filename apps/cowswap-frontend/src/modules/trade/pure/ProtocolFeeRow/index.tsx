import { ReactNode } from 'react'

import { bpsToPercent, trimTrailingZeros } from '@cowprotocol/common-utils'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { FiatAmount, SimpleStyledText, TokenAmount, UI } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import styled, { keyframes } from 'styled-components/macro'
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

const waivedFeeShimmer = keyframes`
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -100% 0;
  }
`

const WaivedFeeSkeleton = styled.span`
  display: inline-block;
  width: 4.5em;
  height: 1em;
  vertical-align: -0.15em;
  border-radius: 4px;
  background-color: color-mix(in srgb, var(${UI.COLOR_PAPER_DARKER}) 48%, transparent);
  background-image: linear-gradient(
    105deg,
    transparent 28%,
    color-mix(in srgb, var(${UI.COLOR_TEXT}) 12%, transparent) 50%,
    transparent 72%
  );
  background-size: 220% 100%;
  animation: ${waivedFeeShimmer} 2.8s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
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
  const hasPositiveFee = isPositiveProtocolFee(protocolFeeAmount, protocolFeeBps)
  const protocolFeeAsPercent =
    hasPositiveFee && protocolFeeBps
      ? trimTrailingZeros(
          bpsToPercent(protocolFeeBps * PROTOCOL_FEE_SCALE)
            .divide(PROTOCOL_FEE_SCALE)
            .toSignificant(),
        )
      : null

  if (!waived && !hasPositiveFee) {
    return null
  }

  return (
    <ReviewOrderModalAmountRow
      withTimelineDot={withTimelineDot}
      amount={waived ? undefined : protocolFeeAmount}
      fiatAmount={waived ? undefined : protocolFeeUsd}
      tooltip={<ProtocolFeeTooltip waived={waived} protocolFeeBps={hasPositiveFee ? protocolFeeBps : undefined} />}
      label={
        <>
          {t`Protocol fee`} {protocolFeeAsPercent && ` (${protocolFeeAsPercent}%)`}
        </>
      }
      isLast={isLast}
      loading={!waived && loading}
      detailRowStyle={detailRowStyle}
      testId={testId}
    >
      {waived ? (
        <WaivedProtocolFeeAmount
          amount={hasPositiveFee ? protocolFeeAmount : undefined}
          usd={protocolFeeUsd}
          showPlaceholder={!hasPositiveFee && loading}
        />
      ) : null}
    </ReviewOrderModalAmountRow>
  )
}

function isPositiveProtocolFee(
  amount: Nullish<CurrencyAmount<Currency>>,
  bps: number | undefined,
): amount is CurrencyAmount<Currency> {
  return !!amount && !!bps && bps > 0 && !amount.equalTo(0)
}

function ProtocolFeeTooltip({
  waived,
  protocolFeeBps,
}: {
  waived: boolean
  protocolFeeBps: number | undefined
}): ReactNode {
  return (
    <SimpleStyledText>
      {protocolFeeBps ? (
        <p>
          <Trans>
            This {protocolFeeBps} BPS fee incentivizes solvers to find better prices for users. It is only applied if
            the trade is executed.
          </Trans>
        </p>
      ) : null}
      {waived ? (
        <p>
          <Trans>This fee is waived with Wait & Save.</Trans>
        </p>
      ) : null}
    </SimpleStyledText>
  )
}

function WaivedProtocolFeeAmount({
  amount,
  usd,
  showPlaceholder,
}: {
  amount: CurrencyAmount<Currency> | undefined
  usd: Nullish<CurrencyAmount<Currency>>
  showPlaceholder: boolean
}): ReactNode {
  return (
    <>
      {amount && !showPlaceholder ? (
        <CoveredAmount data-testid="struck-amount">
          <TokenAmount amount={amount} tokenSymbol={amount.currency} />
          {usd && (
            <>
              &nbsp;
              <FiatAmount amount={usd} withParentheses />
            </>
          )}
        </CoveredAmount>
      ) : showPlaceholder ? (
        <WaivedFeeSkeleton aria-hidden data-testid="waived-fee-skeleton" />
      ) : null}
      {(amount || showPlaceholder) && <>&nbsp;</>}
      <FreeText>
        <Trans>FREE</Trans>
      </FreeText>
    </>
  )
}
