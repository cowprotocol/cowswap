import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Price = styled.div`
  border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
`

export const CustomPriceCard = styled.div`
  margin-bottom: 8px;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: 12px;
  background: var(${UI.COLOR_PAPER});
  overflow: hidden;

  &:focus-within {
    border-color: var(${UI.COLOR_PRIMARY_PAPER});
  }
`

export const CustomPriceField = styled.div`
  display: grid;
  gap: 6px;
  padding: 10px 14px;
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  ${font('FONT_SMALL')};
`

export const PriceToken = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  vertical-align: middle;
  ${font('FONT_SMALL', 'semibold')};
  color: var(${UI.COLOR_TEXT_PAPER});
`

export const PriceSymbol = styled.label`
  flex: 1;
  cursor: text;
  ${font('FONT_SMALL_PLUS', 'semibold')};
`

export const PriceInput = styled.div<{ $stable: boolean }>`
  display: flex;
  min-width: 0;
  align-items: ${({ $stable }) => ($stable ? 'baseline' : 'center')};
  gap: 6px;
  ${font('FONT_LARGEST', 'semibold')};

  > span:first-child {
    margin-inline-end: -6px;
  }

  input {
    flex: ${({ $stable }) => ($stable ? '0 1 auto' : '1')};
    field-sizing: content;
    min-width: 0;
    font: inherit;
    color: var(${UI.COLOR_TEXT_PAPER});
  }

  [role='radiogroup'] {
    flex-shrink: 0;
    grid-auto-columns: max-content;
  }

  [role='radio'] {
    min-height: 26px;
    padding: 2px 8px;
  }
`

export const PriceEquivalent = styled.span`
  min-height: 1lh;
`
