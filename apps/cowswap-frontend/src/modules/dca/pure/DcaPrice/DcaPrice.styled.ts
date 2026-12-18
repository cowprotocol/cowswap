import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Price = styled.div`
  border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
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

export const PriceToken = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  vertical-align: middle;
  ${font('FONT_SMALL', 'semibold')};
  color: var(${UI.COLOR_TEXT_PAPER});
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
