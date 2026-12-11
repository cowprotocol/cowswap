import { ButtonOutlined, font, Media, UI } from '@cowprotocol/ui'

import styled, { css } from 'styled-components/macro'

import Input from 'legacy/components/NumericalInput'

const shortcutStyles = css`
  ${font('FONT_SMALL_PLUS', 'medium')}
  padding: 3px 7px;
  border: 2px solid transparent;
  border-radius: 8px;
  background: var(${UI.COLOR_PAPER});
  color: var(${UI.COLOR_TEXT});

  ${Media.upToExtraSmall()} {
    ${font('FONT_MEDIUM', 'medium')}
    padding: 5px 12px;
  }
`

export const Shortcuts = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 0 0 16px;
`

export const Shortcut = styled(ButtonOutlined)`
  ${shortcutStyles}
  min-width: 60px;
  gap: 0;

  &:not(:disabled):hover {
    background: var(${UI.COLOR_PRIMARY_OPACITY_10});
  }

  &:hover,
  &:focus,
  &:active {
    box-shadow: none;
  }

  &:hover {
    border: 2px solid transparent;
  }

  &:disabled:hover {
    background: var(${UI.COLOR_PAPER});
  }

  &:focus-visible {
    outline: 2px solid var(${UI.COLOR_PRIMARY});
    outline-offset: 2px;
  }

  &[aria-pressed='true'] {
    border-color: var(${UI.COLOR_PRIMARY});
    background: var(${UI.COLOR_PRIMARY_OPACITY_10});
  }
`

export const CustomPercentage = styled.div<{ $selected: boolean; $invalid: boolean; $disabled: boolean }>`
  ${shortcutStyles}
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 84px;
  flex-shrink: 0;
  border-color: ${({ $selected, $invalid }) =>
    $invalid ? `var(${UI.COLOR_DANGER})` : $selected ? `var(${UI.COLOR_PRIMARY})` : 'transparent'};
  background: ${({ $selected }) => `var(${$selected ? UI.COLOR_PRIMARY_OPACITY_10 : UI.COLOR_PAPER})`};
  color: ${({ $invalid }) => `var(${$invalid ? UI.COLOR_DANGER : UI.COLOR_TEXT})`};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'text')};
  opacity: ${({ $disabled }) => ($disabled ? 0.4 : 1)};

  ${({ $disabled }) =>
    !$disabled &&
    css`
      &:hover {
        background: var(${UI.COLOR_PRIMARY_OPACITY_10});
      }
    `}

  &:focus-within {
    border-color: ${({ $invalid }) => `var(${$invalid ? UI.COLOR_DANGER : UI.COLOR_PRIMARY})`};
  }

  ${Media.upToExtraSmall()} {
    width: 110px;
  }
`

export const CustomAffix = styled.span`
  flex-shrink: 0;
  user-select: none;
  pointer-events: none;
`

export const CustomInputSizer = styled.span<{ $hasValue: boolean }>`
  display: inline-grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  flex: ${({ $hasValue }) => ($hasValue ? '0 1 auto' : '1 1 auto')};
  min-width: 0;
  overflow: hidden;

  ${({ $hasValue }) =>
    $hasValue &&
    css`
      &::after {
        content: attr(data-value);
        grid-area: 1 / 1;
        visibility: hidden;
        white-space: pre;
        padding-right: 1px;
        font: inherit;
        font-feature-settings: inherit;
        font-variant-numeric: inherit;
        letter-spacing: inherit;
        pointer-events: none;
      }
    `}
`

export const CustomInput = styled(Input)<{ $hasValue: boolean }>`
  grid-area: 1 / 1;
  width: ${({ $hasValue }) => ($hasValue ? '0' : '100%')};
  min-width: ${({ $hasValue }) => ($hasValue ? '100%' : '0')};
  border: 0;
  padding: 0;
  margin: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-feature-settings: inherit;
  font-variant-numeric: inherit;
  letter-spacing: inherit;
  text-align: ${({ $hasValue }) => ($hasValue ? 'left' : 'center')};
  text-overflow: clip;
  outline: none;

  &::placeholder {
    color: var(${UI.COLOR_TEXT_OPACITY_50});
  }

  &:disabled {
    cursor: not-allowed;
  }
`
