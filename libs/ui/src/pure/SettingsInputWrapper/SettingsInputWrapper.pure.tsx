import { ReactNode } from 'react'

import * as styledEl from './SettingsInputWrapper.styled'

import { SettingsLabel } from '../SettingsLabel/SettingsLabel.pure'

export interface SettingsInputWrapperProps {
  id: string
  label: string
  tooltip?: ReactNode
  children: ReactNode
  footerSlot?: ReactNode
  disabled?: boolean
}

export function SettingsInputWrapper({
  id,
  label,
  tooltip,
  children,
  footerSlot,
  disabled,
}: SettingsInputWrapperProps): ReactNode {
  return (
    <styledEl.WrapperLabel htmlFor={disabled ? undefined : id}>
      <SettingsLabel title={label} tooltip={tooltip} />
      <styledEl.Body>{children}</styledEl.Body>
      {footerSlot ? <styledEl.Footer>{footerSlot}</styledEl.Footer> : null}
    </styledEl.WrapperLabel>
  )
}
