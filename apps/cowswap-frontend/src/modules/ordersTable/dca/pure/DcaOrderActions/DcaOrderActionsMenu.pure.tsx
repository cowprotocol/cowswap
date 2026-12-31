import type { ReactNode } from 'react'

import { ContextMenuTooltip, ContextMenuItemButton, ContextMenuExternalLink, UI } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import { FileText, MoreVertical, Repeat, Trash2 } from 'react-feather'
import styled from 'styled-components/macro'

const Trigger = styled.button`
  display: flex;
  padding: 0;
  background: transparent;
  border: none;
  color: inherit;
  cursor: pointer;
`

const Menu = styled.div`
  width: 200px;
  svg {
    flex-shrink: 0;
  }
  hr {
    border: 0;
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
    margin: 4px;
  }
  button:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`

interface DcaOrderActionsMenuProps {
  link?: string
  repeat?: () => void
  cancel?: (() => void) | null
  onViewPastTrades: () => void
  pastTradesCount?: number
}

export function DcaOrderActionsMenu(props: DcaOrderActionsMenuProps): ReactNode {
  const { link, repeat, cancel, onViewPastTrades, pastTradesCount } = props
  const content = (
    <Menu>
      {pastTradesCount !== 0 && (
        <ContextMenuItemButton type="button" onClick={onViewPastTrades}>
          <FileText size={16} />
          <span>
            <Trans>View past trades</Trans>
            {pastTradesCount !== undefined && ` (${pastTradesCount})`}
          </span>
        </ContextMenuItemButton>
      )}
      {link && <ContextMenuExternalLink href={link} label={t`View on CoW Explorer`} />}
      <ContextMenuItemButton type="button" disabled={!repeat} onClick={repeat}>
        <Repeat size={16} />
        <Trans>Repeat plan</Trans>
      </ContextMenuItemButton>
      {cancel && (
        <>
          <hr />
          <ContextMenuItemButton type="button" variant="danger" onClick={cancel}>
            <Trash2 size={16} />
            <Trans>Cancel plan</Trans>
          </ContextMenuItemButton>
        </>
      )}
    </Menu>
  )
  return (
    <ContextMenuTooltip content={content}>
      <Trigger type="button" aria-label={t`Plan actions`}>
        <MoreVertical size={20} />
      </Trigger>
    </ContextMenuTooltip>
  )
}
