import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { Cell, Card } from './layout'

export const Progress = styled(Cell)`
  grid-area: progress;
  ${font('FONT_SMALL')};
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  strong {
    color: var(${UI.COLOR_TEXT_PAPER});
  }
  ${Card}[data-tone='warning'] & {
    color: var(${UI.COLOR_ALERT_TEXT});
  }
  ${Card}[data-tone='danger'] & {
    color: var(${UI.COLOR_DANGER});
  }
`

export const Surplus = styled.span`
  color: var(${UI.COLOR_SUCCESS});
`

export const OpenTrade = styled.button`
  display: none;
  border: none;
  background: transparent;
  padding: 0;
  color: var(${UI.COLOR_PRIMARY_PAPER});
  ${font('FONT_NORMAL', 'semibold')};
  cursor: pointer;
`

export const Secondary = styled.span`
  ${font('FONT_SMALL')};
  color: var(${UI.COLOR_TEXT_OPACITY_70});
`

export const ProgressBar = styled.div`
  display: flex;
  width: min(108px, 100%);
  height: 6px;
  border-radius: 6px;
  overflow: hidden;
  background: var(${UI.COLOR_TEXT_OPACITY_15});
  margin-block: 2px;

  span:first-child {
    background: var(${UI.COLOR_SUCCESS});
  }

  span + span {
    background: var(${UI.COLOR_ALERT_TEXT});
  }
`
