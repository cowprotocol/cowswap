import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Request = styled.div`
  display: grid;
  gap: 16px;
  padding: 24px;
  color: var(${UI.COLOR_TEXT_PAPER});
  ${font('FONT_NORMAL')};
  overflow-wrap: anywhere;
  header,
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  header {
    ${font('FONT_LARGER', 'semibold')};
  }
  header button {
    background: transparent;
    border: 0;
    padding: 0;
    margin-block: -7px;
  }
  footer button {
    flex: 1;
    min-height: 42px;
    padding: 0 8px;
    ${font('FONT_NORMAL_PLUS', 'semibold')};
    border-radius: 12px;
    &:first-child {
      background: var(${UI.COLOR_PAPER_DARKER});
      color: var(${UI.COLOR_TEXT_PAPER});
    }
  }
  p {
    margin: 0;
  }
`
export const Summary = styled.div`
  display: grid;
  gap: 8px;
  border-radius: 14px;
  padding: 16px;
  background: var(${UI.COLOR_PAPER_DARKER});
  p {
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
    padding-top: 10px;
  }
`
