import { UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Warning = styled.div`
  font-size: 12px;
  line-height: 1.4;
  color: inherit;
  button {
    background: transparent;
    padding: 0;
    border: 0;
    font-size: inherit;
  }
  button,
  a {
    cursor: pointer;
    color: var(${UI.COLOR_PRIMARY_PAPER});
    font-weight: 600;
  }
`
