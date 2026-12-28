import { font, UI } from '@cowprotocol/ui'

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
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: var(${UI.COLOR_INFO_BG});
  color: var(${UI.COLOR_INFO_TEXT});
  ${font('FONT_SMALL')};
`
