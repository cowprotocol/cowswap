import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Diagram = styled.div`
  margin-top: 8px;
  color: var(${UI.COLOR_PRIMARY_PAPER});

  svg {
    display: block;
    width: 100%;
  }
`

export const Captions = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 8px;
  margin-top: 6px;
  text-align: center;
  ${font('FONT_SMALL')};

  span {
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }
`
