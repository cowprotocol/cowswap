import { font, LinkStyledButton, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Summary = styled.section`
  display: grid;
  gap: 8px;
`

export const SummaryText = styled.p`
  ${font('FONT_NORMAL')};
  margin: 0;
  padding: 14px 16px;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: var(${UI.BORDER_RADIUS_NORMAL});
  color: var(${UI.COLOR_TEXT_OPACITY_70});

  strong {
    color: var(${UI.COLOR_TEXT_PAPER});
  }
`

export const FundingStrip = styled.div`
  padding: 10px 16px;
  overflow-wrap: anywhere;
  background: var(${UI.COLOR_INFO_BG});
  color: var(${UI.COLOR_INFO_TEXT});
  ${font('FONT_SMALL')};

  &[data-tone='warning'] {
    background: var(${UI.COLOR_ALERT_BG});
    color: var(${UI.COLOR_ALERT_TEXT});
  }

  &[data-tone='error'] {
    background: var(${UI.COLOR_DANGER_BG});
    color: var(${UI.COLOR_DANGER_TEXT});
  }
`

export const StripAction = styled(LinkStyledButton)`
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;

  &:focus-visible {
    outline: 2px solid currentColor;
  }
`

export const NativeActions = styled.div`
  margin-top: 6px;
`

export const FeeConsent = styled.label`
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 4px auto 0;
  cursor: pointer;
`
