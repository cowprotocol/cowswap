import type { ReactNode } from 'react'

import { ContextMenuTooltip, ContextMenuItemButton, ContextMenuExternalLink, UI } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import { List, MoreVertical, Repeat, XCircle } from 'react-feather'
import styled from 'styled-components/macro'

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
  small {
    display: block;
    color: var(${UI.COLOR_TEXT_OPACITY_70});
    font-size: 11px;
    line-height: 1.35;
    margin-top: 3px;
  }
  button:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`

interface DcaActionMenuProps {
  link?: string
  repeat?: () => void
  cancel?: (() => void) | null
  onViewPastTrades: () => void
  pastTradesCount?: number
}

export function DcaActionMenu(props: DcaActionMenuProps): ReactNode {
  const { link, repeat, cancel, onViewPastTrades, pastTradesCount } = props
  const content = (
    <Menu>
      <ContextMenuItemButton type="button" onClick={onViewPastTrades}>
        <List size={16} />
        <span>
          <Trans>View past trades</Trans>
          {pastTradesCount !== undefined && ` (${pastTradesCount})`}
        </span>
      </ContextMenuItemButton>
      {link && <ContextMenuExternalLink href={link} label={t`View on CoW Explorer`} />}
      <ContextMenuItemButton type="button" disabled={!repeat} onClick={repeat}>
        <Repeat size={16} />
        <span>
          <Trans>Repeat plan</Trans>
          <small>
            {repeat ? (
              <Trans>Resets start, recipient and price protection.</Trans>
            ) : (
              <Trans>This schedule is unavailable.</Trans>
            )}
          </small>
        </span>
      </ContextMenuItemButton>
      {cancel && (
        <>
          <hr />
          <ContextMenuItemButton type="button" variant="danger" onClick={cancel}>
            <XCircle size={16} />
            <Trans>Cancel plan</Trans>
          </ContextMenuItemButton>
        </>
      )}
    </Menu>
  )
  return (
    <ContextMenuTooltip content={content}>
      <button type="button" aria-label={t`Plan actions`}>
        <MoreVertical size={20} />
      </button>
    </ContextMenuTooltip>
  )
}
