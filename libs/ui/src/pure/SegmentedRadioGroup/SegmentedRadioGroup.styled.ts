import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import styled, { css } from 'styled-components/macro'

import { UI } from '../../enum'
import { font } from '../../utils/font'

export const Option = styled(Radio.Root<string | number>)<{ $iconOnly: boolean }>`
  ${font('FONT_NORMAL', 'medium')};
  box-sizing: border-box;
  min-width: 0;
  height: 26px;
  padding: 3px 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border-radius: 999px;
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  cursor: pointer;
  transition:
    color 120ms ease,
    background 120ms ease;

  &:hover,
  &[data-checked] {
    color: var(${UI.COLOR_TEXT});
  }

  &[data-checked] {
    background: var(${UI.COLOR_PAPER});
  }

  &:focus-visible {
    outline: 2px solid var(${UI.COLOR_PRIMARY_PAPER});
    outline-offset: 1px;
    z-index: 1;
  }

  ${({ $iconOnly }) =>
    $iconOnly &&
    css`
      display: grid;
      place-items: center;
      width: 26px;
      padding: 4px;

      > svg {
        width: 18px;
        height: 18px;
      }
    `}
`

export const OptionLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  vertical-align: middle;
`

export const Group = styled(RadioGroup<string | number | null>)<{ $fullWidth: boolean }>`
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(${UI.COLOR_BORDER});
  border-radius: 999px;
  background: var(${UI.COLOR_PAPER_DARKER});

  ${({ $fullWidth }) =>
    $fullWidth &&
    css`
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: minmax(0, 1fr);
      align-items: stretch;
      border: 0;
      border-radius: 12px;
      background: var(${UI.COLOR_TEXT_OPACITY_10});

      ${Option} {
        ${font('FONT_SMALL', 'semibold')};
        display: grid;
        place-items: center;
        height: auto;
        min-height: 36px;
        padding: 4px;
        overflow: visible;
        overflow-wrap: anywhere;
        white-space: normal;
        text-align: center;
        border: 1px solid transparent;
        border-radius: 10px;

        &:hover {
          color: var(${UI.COLOR_TEXT_PAPER});
        }

        &[data-checked] {
          border-color: var(${UI.COLOR_PRIMARY_PAPER});
          color: var(${UI.COLOR_PRIMARY_PAPER});
        }
      }
    `}
`
