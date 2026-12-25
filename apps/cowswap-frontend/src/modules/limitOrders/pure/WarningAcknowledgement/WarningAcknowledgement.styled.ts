import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import {
  WARNING_BOX_GAP_PX,
  WARNING_BOX_ICON_SIZE_PX,
  WARNING_BOX_PADDING_PX,
} from '../WarningBox/WarningBox.constants'

const WARNING_TEXT_OFFSET_PX = WARNING_BOX_PADDING_PX + WARNING_BOX_ICON_SIZE_PX + WARNING_BOX_GAP_PX

export const AcknowledgeBox = styled.div`
  color: var(${UI.COLOR_DANGER_TEXT});
  background: var(${UI.COLOR_DANGER_BG});
  ${font('FONT_SMALL', 'medium')}
  text-align: left;
  padding: 12px ${WARNING_BOX_PADDING_PX}px 16px ${WARNING_TEXT_OFFSET_PX}px;
  border-radius: 0 0 16px 16px;

  label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }

  input {
    margin-left: 0;
  }
`
