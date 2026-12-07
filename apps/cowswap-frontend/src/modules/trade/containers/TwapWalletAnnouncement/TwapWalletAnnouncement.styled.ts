import { font, UI } from '@cowprotocol/ui'

import { Link } from 'react-router'
import styled, { css } from 'styled-components/macro'

export const Banner = styled.aside`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 6px 7px 10px;
  border-radius: 12px;
  color: var(${UI.COLOR_SUCCESS_TEXT});
  background: var(${UI.COLOR_SUCCESS_BG});

  @media (max-width: 360px) {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    row-gap: 4px;

    > a {
      grid-area: 2 / 2;
      justify-self: start;
    }

    > button {
      grid-area: 1 / 3;
    }
  }
`

export const Badge = styled.span`
  ${font('FONT_OVERLINE', 'semibold')}
  flex: none;
  padding: 4px 6px;
  border-radius: 999px;
  text-transform: uppercase;
  letter-spacing: 0.2px;
  color: var(${UI.COLOR_PAPER});
  background: var(${UI.COLOR_SUCCESS});
`

export const Message = styled.span`
  ${font('FONT_SMALL_PLUS', 'regular')}
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;

  strong {
    font-weight: 600;
  }

  span {
    white-space: nowrap;
  }
`

const control = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  color: inherit;
  cursor: pointer;
  position: relative;

  @media (pointer: coarse) {
    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: max(100%, 44px);
      height: max(100%, 44px);
      transform: translate(-50%, -50%);
    }
  }

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
`

export const TryLink = styled(Link)`
  ${control}
  ${font('FONT_SMALL', 'semibold')}
  padding: 6px 11px;
  gap: 5px;
  border-radius: 999px;
  background: var(${UI.COLOR_PAPER});
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 28%, transparent);
  white-space: nowrap;
  text-decoration: none;

  &:hover {
    color: inherit;
    text-decoration: underline;
  }
`

export const Dismiss = styled.button`
  ${control}
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;

  &:hover {
    background: var(${UI.COLOR_SUCCESS_BG});
  }
`
