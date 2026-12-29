import { font, UI } from '@cowprotocol/ui'

import styled, { css } from 'styled-components/macro'

import { TradeNumberInput } from 'modules/trade'

export const Schedule = styled.div`
  padding: 6px 16px;
  border-radius: var(${UI.BORDER_RADIUS_NORMAL});
  background: var(${UI.COLOR_PAPER_DARKER});
`

export const CustomFields = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr));
  align-items: start;
  gap: 8px;
  margin-bottom: 8px;
`

const customScheduleField = css`
  display: grid;
  grid-template-rows: auto auto;
  grid-template-columns: minmax(0, 1fr);
  gap: 4px;
  min-width: 0;
  min-height: 64px;
  padding: 8px 12px;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: 12px;
  background: var(${UI.COLOR_PAPER});
  color: var(${UI.COLOR_TEXT_PAPER});

  &:focus-within {
    border-color: var(${UI.COLOR_PRIMARY_PAPER});
  }

  > :first-child {
    ${font('FONT_SMALL')};
    color: var(${UI.COLOR_TEXT_OPACITY_70});
    opacity: 1;
  }
`

export const CustomStartField = styled.div`
  ${customScheduleField}
`

export const StartControls = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
`

export const StartDate = styled.div`
  position: relative;
  flex: 1;
  min-width: 0;
  ${font('FONT_NORMAL', 'semibold')};

  input {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    pointer-events: none;

    &:focus {
      opacity: 1;
      pointer-events: auto;
      ${font('FONT_SMALL')};
      color: inherit;
      background: var(${UI.COLOR_PAPER});
    }

    &::-webkit-calendar-picker-indicator {
      display: none;
    }

    &:focus + button {
      visibility: hidden;
    }
  }

  > button {
    display: block;
    padding: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    white-space: nowrap;
    cursor: pointer;
  }
`

export const ResetStart = styled.button`
  padding: 0;
  background: transparent;
  color: var(${UI.COLOR_PRIMARY_PAPER});
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
`

export const CustomLengthField = styled(TradeNumberInput)`
  && {
    ${customScheduleField}
  }

  > div > span {
    width: 100%;
    ${font('FONT_NORMAL', 'semibold')};

    input {
      width: 3ch;
      min-width: 2ch;
      flex: 0 1 auto;
      field-sizing: content;
      font: inherit;
      text-align: start;
    }

    input + span {
      margin-inline-start: 4px;
      opacity: 1;
    }
  }
`
