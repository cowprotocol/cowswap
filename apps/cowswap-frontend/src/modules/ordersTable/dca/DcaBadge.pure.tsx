import type { ReactNode } from 'react'

import { UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

interface DcaBadgeProps {
  children: ReactNode
  tone?: 'success' | 'warning' | 'danger' | 'neutral' | 'active'
}

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.2;
  font-weight: 600;
  background: var(${UI.COLOR_PAPER_DARKER});
  &[data-tone='active'] {
    color: var(${UI.COLOR_PRIMARY_PAPER});
    background: var(${UI.COLOR_PRIMARY_OPACITY_10});
  }
  &[data-tone='success'] {
    color: var(${UI.COLOR_SUCCESS});
    background: color-mix(in srgb, var(${UI.COLOR_SUCCESS}) 14%, transparent);
  }
  &[data-tone='danger'] {
    color: var(${UI.COLOR_DANGER});
    background: var(${UI.COLOR_DANGER_BG});
  }
  &[data-tone='warning'] {
    color: var(${UI.COLOR_ALERT_TEXT});
    background: var(${UI.COLOR_WARNING_BG});
  }
`

export function DcaBadge(props: DcaBadgeProps): ReactNode {
  return <Badge data-tone={props.tone}>{props.children}</Badge>
}
