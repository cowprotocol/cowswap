import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { TWAP_FIELD_ROW_STACK_MAX_WIDTH } from './twapFieldRowStack.constants'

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

export const Price = styled.div`
  border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
`

export const PriceNote = styled.p`
  ${font('FONT_SMALL')};
  margin: 4px 0 8px;
  color: var(${UI.COLOR_TEXT_OPACITY_70});

  ${Price} > & {
    padding-inline-start: 76px;
  }

  strong {
    color: var(${UI.COLOR_TEXT_PAPER});
  }
`

export const CustomFields = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 172px), 1fr));
  gap: 8px;
  margin-bottom: 8px;

  label {
    display: grid;
    gap: 6px;
    min-width: 0;
    padding: 10px 14px;
    border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
    border-radius: 12px;
    background: var(${UI.COLOR_PAPER});
    color: var(${UI.COLOR_TEXT_OPACITY_70});
    ${font('FONT_SMALL')};
  }

  input {
    width: 100%;
    min-width: 0;
    font: inherit;
    color: var(${UI.COLOR_TEXT_PAPER});
  }

  label:focus-within {
    border-color: var(${UI.COLOR_PRIMARY_PAPER});
  }
`

export const PriceInput = styled.div`
  display: flex;
  align-items: baseline;
  gap: 6px;
  ${font('FONT_LARGE')};
  font-weight: 600;
`

export const PriceSlider = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin-bottom: 8px;
  border-radius: 12px;
  background: var(${UI.COLOR_TEXT_OPACITY_10});
  ${font('FONT_SMALL')};

  input {
    flex: 1;
    min-width: 0;
    accent-color: var(${UI.COLOR_PRIMARY_PAPER});
  }
`

// Use plain CSS for container queries, as in TWAP's field rows.
export const dcaFieldRowStackCss = `
@container trade-form (max-width: ${TWAP_FIELD_ROW_STACK_MAX_WIDTH}) {
  ${ScheduleRow}${ScheduleRow} {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }

  ${Price} > ${PriceNote} {
    padding-inline-start: 0;
  }

  ${Asset}${Asset} {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }

  ${Asset} .open-currency-select-button {
    padding-inline: 0;
    gap: 4px;
  }
}
`
