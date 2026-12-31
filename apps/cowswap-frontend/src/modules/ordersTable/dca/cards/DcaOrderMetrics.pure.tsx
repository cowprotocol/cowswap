import type { ReactNode } from 'react'

import { NewTooltip } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'
import { Info } from 'react-feather'

import * as styledEl from './DcaOrderCard.styled'

interface DcaOrderMetricsProps {
  totalReceived?: ReactNode
  avgFill?: ReactNode
  surplus?: ReactNode
  recipient?: ReactNode
  surplusUsd?: string
}

export function DcaOrderMetrics(props: DcaOrderMetricsProps): ReactNode {
  const { totalReceived, avgFill, surplus, surplusUsd, recipient } = props
  const { t } = useLingui()
  return (
    <styledEl.Metrics data-compact={!recipient}>
      <div>
        <dt>
          <Trans>Total received</Trans>
        </dt>
        <dd>{totalReceived ?? '—'}</dd>
      </div>
      <div>
        <dt>
          <Trans>Avg. fill</Trans>
        </dt>
        <dd>{avgFill ?? '—'}</dd>
      </div>
      <div>
        <dt>
          <Trans>Surplus</Trans>
          <NewTooltip content={t`The extra tokens you received above your price limit.`}>
            <Info size={13} aria-label={t`About surplus`} />
          </NewTooltip>
        </dt>
        <dd>
          {surplus ? (
            <styledEl.Surplus>
              {surplusUsd ? (
                <>
                  +{surplusUsd} ({surplus})
                </>
              ) : (
                surplus
              )}
            </styledEl.Surplus>
          ) : (
            '—'
          )}
        </dd>
      </div>
      {recipient && (
        <div>
          <dt>
            <Trans>Recipient</Trans>
          </dt>
          <dd>{recipient}</dd>
        </div>
      )}
    </styledEl.Metrics>
  )
}
