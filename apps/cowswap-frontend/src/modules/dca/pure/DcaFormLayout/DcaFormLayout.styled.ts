import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { TWAP_FIELD_ROW_STACK_MAX_WIDTH } from 'modules/twap'

import { Price } from '../DcaPrice/DcaPrice.styled'

export const Setup = styled.section`
  display: grid;
  gap: 8px;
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
