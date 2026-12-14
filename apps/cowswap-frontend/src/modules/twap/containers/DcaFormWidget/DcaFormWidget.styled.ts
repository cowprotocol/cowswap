import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Setup = styled.section`
  display: grid;
  gap: 8px;
`

export const AssetPair = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;

  #currency-arrow-separator {
    position: absolute;
    inset: 50% auto auto 50%;
    transform: translate(-50%, -50%);
    width: 26px;
    margin: 0;

    svg {
      rotate: -90deg;
    }
  }
`

export const Asset = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 8px 12px;
  background: var(${UI.COLOR_PAPER_DARKER});
  border-radius: 16px;

  > span {
    ${font('FONT_SMALL')};
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }

  .open-currency-select-button {
    min-width: 0;
    width: 100%;
    justify-content: flex-start;
    border-radius: 10px;
    box-shadow: none;

    &:not(:hover) {
      background: transparent;
    }

    > svg:last-child {
      margin-left: auto;
    }
  }

  @media (max-width: 380px) {
    padding-inline: 8px;
    gap: 2px;
  }

  &:last-child {
    padding-inline-start: 20px;
  }
`

export const Schedule = styled.div`
  padding: 6px 16px;
  border-radius: var(${UI.BORDER_RADIUS_NORMAL});
  background: var(${UI.COLOR_PAPER_DARKER});
`

export const ScheduleRow = styled.div`
  display: grid;
  grid-template-columns: 68px minmax(0, 1fr);
  align-items: center;
  gap: 8px;
  padding: 8px 0;

  & + & {
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
  }

  > span {
    ${font('FONT_SMALL')};
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }

  @media (max-width: 380px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }
`

export const Summary = styled.section`
  display: grid;
  gap: 8px;
`

export const SummaryText = styled.p`
  ${font('FONT_NORMAL')};
  margin: 0;
  padding: 14px 16px;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: var(${UI.BORDER_RADIUS_NORMAL});
  color: var(${UI.COLOR_TEXT_OPACITY_70});

  strong {
    color: var(${UI.COLOR_TEXT_PAPER});
  }
`
