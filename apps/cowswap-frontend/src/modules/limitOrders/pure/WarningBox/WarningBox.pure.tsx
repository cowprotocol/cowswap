import { ReactNode } from 'react'

import { AlertTriangle } from 'react-feather'

import { WARNING_BOX_ICON_SIZE_PX } from './WarningBox.constants'
import * as styledEl from './WarningBox.styled'

export interface WarningBoxProps {
  withAcknowledge: boolean
  children: ReactNode
}

export function WarningBox({ withAcknowledge, children }: WarningBoxProps): ReactNode {
  return (
    <styledEl.Wrapper $withAcknowledge={withAcknowledge}>
      <div>
        <AlertTriangle size={WARNING_BOX_ICON_SIZE_PX} />
      </div>
      <div>{children}</div>
    </styledEl.Wrapper>
  )
}
