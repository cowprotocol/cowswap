import { Currency } from '@cowprotocol/currency'
import { TokenSymbol } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import { LOW_RATE_THRESHOLD_PERCENT } from 'modules/limitOrders/const/trade'

import { WarningAcknowledgement } from '../WarningAcknowledgement/WarningAcknowledgement.pure'
import { WarningBox } from '../WarningBox/WarningBox.pure'

export interface RateImpactWarningProps extends Partial<RateImpactAcknowledge> {
  rateImpact: number
  inputCurrency: Currency
  className?: string
}

interface RateImpactAcknowledge {
  withAcknowledge: boolean
  isAccepted: boolean
  onAcknowledgeChange(checked: boolean): void
}

const ReadMoreLink = styled.a`
  display: block;
  color: inherit;
  margin: 16px 0 0;
  text-decoration: underline;

  &:hover {
    color: inherit;
  }
`

// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function RateImpactWarning({
  withAcknowledge = false,
  onAcknowledgeChange,
  isAccepted,
  rateImpact,
  inputCurrency,
  className,
}: RateImpactWarningProps) {
  const isTooLowRate = rateImpact < LOW_RATE_THRESHOLD_PERCENT

  if (!isTooLowRate) return null

  const absoluteRateImpact = Math.abs(rateImpact)

  return (
    <div className={className}>
      <WarningBox withAcknowledge={withAcknowledge}>
        <Trans>
          Your limit price is {absoluteRateImpact}% lower than current market price. You could be selling your{' '}
          <TokenSymbol token={inputCurrency} /> at a loss (although CoW Swap will always try to give you the best price
          regardless).
        </Trans>
        <ReadMoreLink target="_blank" href="https://www.investopedia.com/terms/l/limitorder.asp">
          <Trans>Read more about limit orders</Trans>
        </ReadMoreLink>
      </WarningBox>
      {withAcknowledge && onAcknowledgeChange && (
        <WarningAcknowledgement isAccepted={!!isAccepted} onAcknowledgeChange={onAcknowledgeChange}>
          <Trans>I acknowledge the high price impact</Trans>
        </WarningAcknowledgement>
      )}
    </div>
  )
}
