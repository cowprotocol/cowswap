import { type ReactNode } from 'react'

import { type Fraction } from '@cowprotocol/currency'
import { BannerOrientation, InlineBanner, StatusColorVariant } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'

export function DcaPriceSliderWarning({
  delta,
  isCap,
  hasValidPrice,
}: {
  delta: Fraction | undefined
  isCap: boolean
  hasValidPrice: boolean
}): ReactNode {
  if (!hasValidPrice) {
    return (
      <InlineBanner>
        <Trans>Enter a price above zero.</Trans>
      </InlineBanner>
    )
  }

  if (delta?.lessThan(0)) {
    return (
      <InlineBanner bannerType={StatusColorVariant.Warning} orientation={BannerOrientation.Horizontal}>
        {isCap ? (
          <Trans>Your maximum is below market. Buys will wait for the price to fall.</Trans>
        ) : (
          <Trans>Your minimum is above market. Sales will wait for the price to rise.</Trans>
        )}
      </InlineBanner>
    )
  }

  return null
}
