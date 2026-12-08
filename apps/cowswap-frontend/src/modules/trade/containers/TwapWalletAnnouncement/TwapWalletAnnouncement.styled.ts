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
  font-size: var(${UI.FONT_SIZE_SMALLER});
  line-height: 1;
  flex: none;
  padding: 4px 6px;
  border-radius: 999px;
  text-transform: uppercase;
  letter-spacing: 0.2px;
  color: var(${UI.COLOR_PAPER});
  background: var(${UI.COLOR_SUCCESS});
`

export const Word = styled.span`
  display: inline-block;
`

export const Message = styled.span`
  ${font('FONT_SMALL_PLUS', 'regular')}
  line-height: 1.35;
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;

  strong {
    font-weight: 600;
  }

  > span {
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
  line-height: 1.35;
  padding: 6px 11px;
  gap: 5px;
  border-radius: 999px;
  background: var(${UI.COLOR_PAPER});
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(${UI.COLOR_SUCCESS}) 30%, transparent),
    0 2px 8px color-mix(in srgb, var(${UI.COLOR_SUCCESS}) 16%, transparent);
  white-space: nowrap;
  text-decoration: none;

  svg {
    display: block;
    translate: calc(var(--nudge-progress, 0) * var(--nudge-distance, 3px));
    transition: transform 200ms;
  }

  &:hover {
    color: inherit;
    background: var(${UI.COLOR_PAPER_DARKER});
    text-decoration: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    &:hover svg {
      --nudge-distance: 1px;
      transform: translateX(2px);
    }
  }
`

export const Glint = styled.span`
  position: absolute;
  inset: 0;
  padding: 1.5px;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;

  opacity: 0;
  background: conic-gradient(
    from var(--glint-angle, 0deg),
    transparent 0 60%,
    var(${UI.COLOR_SUCCESS}) 82%,
    transparent 98%
  );
`

export const Dismiss = styled.button`
  ${control}
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  opacity: 0.65;

  &:hover,
  &:focus-visible {
    opacity: 1;
    background: var(${UI.COLOR_SUCCESS_BG});
  }
`
