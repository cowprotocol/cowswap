import { ReactNode } from 'react'

import { Icon, IconType, UI } from '@cowprotocol/ui'

import { WARNING_BOX_ICON_SIZE_PX } from './WarningBox.constants'
import * as styledEl from './WarningBox.styled'

export interface WarningBoxProps {
  withAcknowledge: boolean
  children: ReactNode
}

export function WarningBox({ withAcknowledge, children }: WarningBoxProps): ReactNode {
  return (
    <styledEl.Wrapper $withAcknowledge={withAcknowledge}>
      <Icon image={IconType.DANGER} size={WARNING_BOX_ICON_SIZE_PX} color={UI.COLOR_DANGER_TEXT} padding="0" />
      <div>{children}</div>
    </styledEl.Wrapper>
  )
}
