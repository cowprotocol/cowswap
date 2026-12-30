import { ReactNode } from 'react'

import { SimpleStyledText } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'

import { WAIT_AND_SAVE_DOCS_HREF } from './waitAndSaveRow.constants'
import * as styledEl from './WaitAndSaveRow.styled'

export interface WaitAndSaveTooltipContentProps {
  saveAmount?: string
  batchIntervalLabel?: string
}

export function WaitAndSaveTooltipContent({
  saveAmount,
  batchIntervalLabel,
}: WaitAndSaveTooltipContentProps): ReactNode {
  return (
    <SimpleStyledText>
      <p>
        {batchIntervalLabel ? (
          <Trans>
            <strong>What happens?</strong> Your order is grouped with others in the next batch (every{' '}
            {batchIntervalLabel}).
          </Trans>
        ) : (
          <Trans>
            <strong>What happens?</strong> Your order is grouped with others in the next batch.
          </Trans>
        )}
      </p>
      <p>
        {saveAmount ? (
          <Trans>
            <strong>What do I save?</strong> At least {saveAmount}, because CoW Swap doesn’t take a protocol fee on Wait
            & save trades. Batching may get you an even better price.
          </Trans>
        ) : (
          <Trans>
            <strong>What do I save?</strong> CoW Swap doesn’t take a protocol fee on Wait & save trades. Batching may
            get you an even better price.
          </Trans>
        )}
      </p>
      <p>
        <Trans>
          <strong>Any risk?</strong> The price can move while you wait, but your order won’t go through beyond your
          slippage limit.
        </Trans>
      </p>
      <p>
        <styledEl.DocsLink href={WAIT_AND_SAVE_DOCS_HREF}>
          <Trans>How Wait & save works</Trans> ↗
        </styledEl.DocsLink>
      </p>
    </SimpleStyledText>
  )
}
