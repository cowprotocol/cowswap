import { UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Request = styled.div`
  display: grid;
  gap: 16px;
  padding: 24px;
  color: var(${UI.COLOR_TEXT_PAPER});
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  header,
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  header {
    font-weight: 600;
    font-size: 20px;
  }
  header button {
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  && footer button {
    flex: 1;
    height: 42px;
    min-height: 42px;
    padding: 0 8px;
    font-size: 15px;
    border: 0;
    border-radius: 12px;
    &:first-child {
      background: var(${UI.COLOR_PAPER_DARKER});
      color: var(${UI.COLOR_TEXT_PAPER});
    }
    &:hover {
      opacity: 0.85;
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
export const Fee = styled.div`
  border-radius: 12px;
  padding: 12px;
  color: var(${UI.COLOR_ALERT_TEXT});
  background: var(${UI.COLOR_ALERT_BG});
`
