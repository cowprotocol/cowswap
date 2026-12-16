import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { TWAP_FIELD_ROW_STACK_MAX_WIDTH } from './twapFieldRowStack.constants'

export const Setup = styled.section`
  display: grid;
  gap: 8px;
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

export const CustomPriceField = styled.div`
  display: grid;
  gap: 6px;
  margin-bottom: 8px;
  padding: 10px 14px;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: 12px;
  background: var(${UI.COLOR_PAPER});
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  ${font('FONT_SMALL')};

  &:focus-within {
    border-color: var(${UI.COLOR_PRIMARY_PAPER});
  }
`

export const PriceInput = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  ${font('FONT_LARGE', 'semibold')};

  input {
    flex: 1;
    width: 100%;
    min-width: 0;
    font: inherit;
    color: var(${UI.COLOR_TEXT_PAPER});
  }

  [role='radiogroup'] {
    flex-shrink: 0;
  }
`

export const PriceEquivalent = styled.span`
  min-height: 1lh;
`

export const PriceSlider = styled.div`
  --thumb-inset: 38px;
  --split: calc(var(--thumb-inset) + (100% - 2 * var(--thumb-inset)) * var(--price-slider-position));
  position: relative;
  min-height: 44px;
  margin-bottom: 8px;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: 12px;
  ${font('FONT_SMALL', 'semibold')};

  input {
    position: absolute;
    inset: 0 30px;
    width: calc(100% - 60px);
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: ew-resize;
  }

  &:focus-within {
    outline: 2px solid var(${UI.COLOR_PRIMARY_PAPER});
    outline-offset: 2px;
  }

  &[data-disabled] {
    opacity: 0.55;

    input {
      cursor: default;
    }
  }
`

export const PriceSliderTrack = styled.div`
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: var(--split) minmax(0, 1fr);
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;

  span {
    display: grid;
    place-items: center;
    overflow: hidden;
  }

  span:first-child {
    padding-inline-end: 22px;
    background: var(${UI.COLOR_SUCCESS_BG});
    color: var(${UI.COLOR_SUCCESS_TEXT});
  }

  span:last-child {
    padding-inline-start: 22px;
    background: repeating-linear-gradient(-45deg, var(${UI.COLOR_TEXT_OPACITY_10}) 0 1px, transparent 1px 5px);
  }
`

export const PriceSliderThumb = styled.span`
  position: absolute;
  inset-block-start: 50%;
  left: var(--split);
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px 5px;
  border: 1px solid var(${UI.COLOR_PRIMARY_PAPER});
  border-radius: 999px;
  background: var(${UI.COLOR_PAPER});
  color: var(${UI.COLOR_PRIMARY_PAPER});
  transform: translate(-50%, -50%);
  white-space: nowrap;
  pointer-events: none;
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

}
`
