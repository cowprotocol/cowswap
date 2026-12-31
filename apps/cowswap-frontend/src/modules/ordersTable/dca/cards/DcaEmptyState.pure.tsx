import type { ReactNode } from 'react'

import { ButtonPrimary } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'

import * as styledEl from './DcaOrderCard.styled'

interface DcaEmptyStateProps {
  history: boolean
  onCreate?(): void
}

export function DcaEmptyState(props: DcaEmptyStateProps): ReactNode {
  const { history, onCreate } = props
  return (
    <styledEl.Empty>
      <strong>{history ? <Trans>No plan history yet</Trans> : <Trans>No open DCA plans</Trans>}</strong>
      <span>
        {history ? (
          <Trans>
            Completed, partially filled, and cancelled DCA plans appear here with your average fill price and total
            amounts.
          </Trans>
        ) : (
          <Trans>Create a recurring trade to get started. Your funds stay in your wallet until each trade fills.</Trans>
        )}
      </span>
      {!history && onCreate && (
        <ButtonPrimary onClick={onCreate}>
          <Trans>Create DCA plan</Trans>
        </ButtonPrimary>
      )}
    </styledEl.Empty>
  )
}
