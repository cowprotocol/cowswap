import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Container = styled.div`
  overflow-x: auto;
`

export const Table = styled.table`
  min-width: 650px;
  width: 100%;
  table-layout: fixed;
  ${font('FONT_NORMAL')};
  text-align: left;
  border-collapse: collapse;
  th,
  td {
    box-sizing: border-box;
    padding: 10px 16px;
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
    overflow-wrap: anywhere;
  }
  th,
  small {
    ${font('FONT_SMALL')};
    font-weight: 400;
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }
  th:first-child {
    width: max(186px, 23%);
  }
  th:nth-child(2) {
    width: 30%;
  }
  th:nth-child(3) {
    width: 27%;
  }
  th:last-child,
  tbody td:last-child {
    width: 48px;
    padding-inline: 4px 16px;
  }
  small {
    display: block;
    margin-top: 3px;
  }
  tfoot button {
    float: right;
    border: 0;
    background: transparent;
    padding: 0;
    color: var(${UI.COLOR_PRIMARY_PAPER});
    font-weight: 600;
    cursor: pointer;
  }
  td:nth-child(3) small {
    color: var(${UI.COLOR_SUCCESS});
  }
  tfoot td {
    color: var(${UI.COLOR_TEXT_OPACITY_70});
    border-radius: 0 0 16px 16px;
    background: var(${UI.COLOR_PAPER_DARKER});
  }
`
