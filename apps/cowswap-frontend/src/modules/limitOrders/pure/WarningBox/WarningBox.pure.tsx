import { ReactNode } from 'react'

import { AlertTriangle } from 'react-feather'

import * as styledEl from './WarningBox.styled'

export interface WarningBoxProps {
  withAcknowledge: boolean
  children: ReactNode
}

export function WarningBox({ withAcknowledge, children }: WarningBoxProps): ReactNode {
  return (
    <styledEl.Wrapper $withAcknowledge={withAcknowledge}>
      <div>
        <AlertTriangle size={32} />
      </div>
      <div>{children}</div>
    </styledEl.Wrapper>
  )
}
