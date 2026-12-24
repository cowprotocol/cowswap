import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { WARNING_BOX_GAP_PX, WARNING_BOX_PADDING_PX } from './WarningBox.constants'

export const Wrapper = styled.div<{ $withAcknowledge: boolean }>`
  display: flex;
  align-items: flex-start;
  border-radius: ${({ $withAcknowledge }) => ($withAcknowledge ? '18px 18px 0 0' : '18px')};
  padding: ${WARNING_BOX_PADDING_PX}px;
  gap: ${WARNING_BOX_GAP_PX}px;
  color: var(${UI.COLOR_DANGER_TEXT});
  background: var(${UI.COLOR_DANGER_BG});
  ${font('FONT_NORMAL', 'medium')}
`
