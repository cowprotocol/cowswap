import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const PriceWarning = styled.div`
  label {
    display: block;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  }

  padding: 8px 14px;
  background: var(${UI.COLOR_ALERT_BG});
  color: var(${UI.COLOR_ALERT_TEXT});
  ${font('FONT_SMALL')};
`

export const PriceWarningAction = styled.button<{ $ownLine: boolean }>`
  display: ${({ $ownLine }) => ($ownLine ? 'block' : 'inline')};
  padding: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
`
