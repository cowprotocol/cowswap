import { ExternalLink, font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const ExplorerAnchor = styled(ExternalLink)`
  ${font('FONT_SMALL', 'medium')}
  display: block;
  width: 100%;
  text-align: center;
  color: ${({ theme }) => (theme.darkMode ? `var(${UI.COLOR_WHITE})` : `var(${UI.COLOR_LINK})`)};

  && {
    text-decoration: underline;
  }

  &:hover {
    color: var(${UI.COLOR_INFO});
  }
`

export const ActivePanel = styled.div`
  ${font('FONT_SMALL', 'regular')}
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  padding: 16px;
  color: var(${UI.COLOR_SUCCESS_TEXT});
  background: var(${UI.COLOR_SUCCESS_BG});
  border-radius: var(${UI.BORDER_RADIUS_NORMAL});

  > svg {
    background: var(${UI.COLOR_SUCCESS_BG});
    border-radius: 50%;
    padding: 5px;
  }

  strong {
    ${font('FONT_NORMAL', 'semibold')}
  }
`
