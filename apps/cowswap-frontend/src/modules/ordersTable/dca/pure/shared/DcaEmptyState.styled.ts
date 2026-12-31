import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Empty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  ${font('FONT_NORMAL')};
  padding: 48px 24px;
  min-height: 260px;
  gap: 8px;

  span {
    max-width: 370px;
  }
  && button {
    height: 40px;
    min-height: 40px;
    padding: 0 20px;
    border-radius: 12px;
    ${font('FONT_NORMAL', 'semibold')};
    margin-top: 12px;
    width: auto;
  }
  strong {
    margin-top: 12px;
    color: var(${UI.COLOR_TEXT_PAPER});
    ${font('FONT_LARGE', 'semibold')};
  }
`
