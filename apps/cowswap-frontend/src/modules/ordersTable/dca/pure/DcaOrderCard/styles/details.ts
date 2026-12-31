import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { Secondary } from './progress'

export const Toggle = styled.button`
  grid-area: toggle;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 2px;
  svg {
    flex-shrink: 0;
  }
  background: var(${UI.COLOR_PAPER});
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: 12px;
  color: var(${UI.COLOR_PRIMARY_PAPER});
  ${font('FONT_SMALL', 'semibold')};
  cursor: pointer;

  &:hover {
    border-color: currentColor;
  }

  &[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }
`

export const Details = styled.div`
  margin-inline: 24px;
  overflow-wrap: anywhere;
  border-radius: 16px;
  background: var(${UI.COLOR_PAPER});
`

export const Metrics = styled.dl`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 16px 20px;
  border-radius: 16px 16px 0 0;
  background: var(${UI.COLOR_PAPER_DARKER});

  &[data-compact='true'] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  a::after {
    content: ' ↗';
  }
  dt {
    display: flex;
    align-items: center;
    gap: 4px;
    ${font('FONT_SMALL')};
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }

  dd {
    margin: 4px 0 0;
    ${font('FONT_NORMAL', 'semibold')};
  }
`

export const DesktopLabel = styled(Secondary)``
export const MobileLabel = styled(Secondary)`
  display: none;
`
export const MobileUnit = styled.span`
  display: none;
`
export const MobileAction = styled.div`
  display: none;
  grid-area: cta;
  && > button {
    width: 100%;
    height: 42px;
    min-height: 42px;
    border-radius: 12px;
    padding: 0 12px;
    ${font('FONT_NORMAL', 'semibold')};
  }
`

export const PastTrades = styled.button`
  grid-area: toggle;
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  cursor: pointer;
  padding: 14px 0 0;
  background: transparent;
  border: none;
  border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
  color: var(${UI.COLOR_PRIMARY_PAPER});
  ${font('FONT_NORMAL', 'semibold')};
`
