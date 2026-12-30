import type { ReactNode } from 'react'

import { BannerOrientation, InfoTooltip, InlineBanner, StatusColorVariant } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaSummary.styled'

interface DcaFeeConsentProps {
  percent: string
  accepted: boolean
  onAccept(accepted: boolean): void
}

export function DcaFeeConsent(props: DcaFeeConsentProps): ReactNode {
  const { percent, accepted, onAccept } = props
  const { t } = useLingui()
  return (
    <InlineBanner
      orientation={BannerOrientation.Vertical}
      noWrapContent
      bannerType={StatusColorVariant.Alert}
      customContent={
        <styledEl.FeeConsent>
          <input type="checkbox" checked={accepted} onChange={(event) => onAccept(event.target.checked)} />{' '}
          <strong>
            <Trans>Continue anyway</Trans>
          </strong>
        </styledEl.FeeConsent>
      }
    >
      <span>
        <Trans>Costs are at least {percent}% of each buy</Trans>
      </span>
      <InfoTooltip content={t`Larger, less frequent buys can reduce the share spent on network costs.`} />
    </InlineBanner>
  )
}
