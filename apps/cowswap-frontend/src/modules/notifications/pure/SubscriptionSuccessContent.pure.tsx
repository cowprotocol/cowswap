import { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'

export function SubscriptionSuccessContent({ username }: { username: string }): ReactNode {
  return (
    <div>
      <strong>
        <Trans>Trade alerts enabled successfully</Trans>
      </strong>
      <br />
      <Trans>Telegram trade alerts enabled for user @{username}</Trans>
    </div>
  )
}
