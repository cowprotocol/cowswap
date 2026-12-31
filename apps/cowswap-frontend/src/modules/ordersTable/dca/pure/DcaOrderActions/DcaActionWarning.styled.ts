import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Warning = styled.div`
  ${font('FONT_SMALL')};
  color: inherit;
  button,
  a {
    color: var(${UI.COLOR_PRIMARY_PAPER});
    ${font('FONT_SMALL', 'semibold')};
  }
`
