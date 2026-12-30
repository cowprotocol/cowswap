import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const PriceSlider = styled.div`
  --thumb-inset: 34px;

  &[data-wide='true'] {
    --thumb-inset: 42px;
  }

  --split: calc(var(--thumb-inset) + (100% - 2 * var(--thumb-inset)) * var(--price-slider-position));
  position: relative;
  min-height: 44px;
  margin-bottom: 8px;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: 12px;
  ${font('FONT_SMALL', 'semibold')};

  input {
    position: absolute;
    inset-block: 0;
    inset-inline: calc(var(--thumb-inset) - 8px);
    width: calc(100% - 2 * (var(--thumb-inset) - 8px));
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: ew-resize;
  }

  &:focus-within {
    outline: 2px solid var(${UI.COLOR_PRIMARY_PAPER});
    outline-offset: 2px;
  }

  &[data-floor='true'] {
    direction: rtl;
  }

  &[data-all-skipped='true'] {
    > div[aria-hidden='true'] {
      grid-template-columns: 0 minmax(0, 1fr);

      span:first-child {
        display: none;
      }

      span:last-child {
        grid-column: 2;
      }
    }
  }

  &[data-blocked='true'] {
    background: var(${UI.COLOR_TEXT_OPACITY_10});

    > div {
      visibility: hidden;
    }

    input {
      cursor: default;
    }
  }

  &[data-disabled] {
    opacity: 0.55;

    input {
      cursor: default;
    }
  }
`

export const PriceSliderTrack = styled.div<{ $warn: boolean; $aboveRange: boolean }>`
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: ${({ $aboveRange }) => ($aboveRange ? '100%' : 'var(--split)')} minmax(0, 1fr);
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;

  span {
    display: grid;
    place-items: center;
    overflow: hidden;
  }

  span:first-child {
    padding-inline-end: 34px;
    background: var(${({ $warn }) => ($warn ? UI.COLOR_ALERT_BG : UI.COLOR_SUCCESS_BG)});
    color: var(${({ $warn }) => ($warn ? UI.COLOR_ALERT_TEXT : UI.COLOR_SUCCESS_TEXT)});
  }

  span:last-child {
    padding-inline-start: 34px;
    background: repeating-linear-gradient(-45deg, var(${UI.COLOR_TEXT_OPACITY_10}) 0 1px, transparent 1px 5px);
  }
`

export const PriceSliderThumb = styled.span`
  position: absolute;
  inset-block-start: 50%;
  left: var(--split);
  display: inline-flex;
  align-items: center;
  gap: 1px;
  padding: 4px;
  border: 1px solid var(${UI.COLOR_PRIMARY_PAPER});
  border-radius: 999px;
  background: var(${UI.COLOR_PAPER});
  color: var(${UI.COLOR_PRIMARY_PAPER});
  transform: translate(-50%, -50%);
  white-space: nowrap;
  pointer-events: none;

  [data-floor='true'] & {
    right: var(--split);
    left: auto;
    direction: ltr;
    transform: translate(50%, -50%);
  }
`
