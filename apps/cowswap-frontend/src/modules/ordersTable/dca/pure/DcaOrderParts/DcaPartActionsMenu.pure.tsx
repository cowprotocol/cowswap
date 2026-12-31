import type { ReactNode } from 'react'

import { ContextMenuTooltip, ContextMenuExternalLink } from '@cowprotocol/ui'

import { useLingui } from '@lingui/react/macro'
import { MoreVertical } from 'react-feather'

import type { DcaPastTrade } from '../../dcaPastTrades.types'

interface DcaPartActionsMenuProps {
  trade: Pick<DcaPastTrade, 'explorerUrl' | 'number'>
}

export function DcaPartActionsMenu(props: DcaPartActionsMenuProps): ReactNode {
  const { number, explorerUrl } = props.trade
  const { t } = useLingui()
  if (!explorerUrl) return null
  return (
    <ContextMenuTooltip content={<ContextMenuExternalLink href={explorerUrl} label={t`View on CoW Explorer`} />}>
      <button type="button" aria-label={t`Trade #${number} actions`}>
        <MoreVertical size={18} />
      </button>
    </ContextMenuTooltip>
  )
}
