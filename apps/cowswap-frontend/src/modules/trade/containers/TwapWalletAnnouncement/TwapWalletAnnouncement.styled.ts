import { font, UI } from '@cowprotocol/ui'

import { Link } from 'react-router'
import styled, { css, keyframes } from 'styled-components/macro'

const badgeBump = keyframes`40% { transform: scale(1.18); }`
const wordHop = keyframes`45% { transform: translateY(-3px); color: var(${UI.COLOR_SUCCESS}); }`
const buttonLift = keyframes`40% { transform: translateY(-2px); }`
const arrowNudge = keyframes`50% { transform: translateX(3px); }`
const glint = keyframes`
  from { transform: rotate(0turn); opacity: 1; }
  85% { opacity: 1; }
  to { transform: rotate(1turn); opacity: 0; }
`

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

  @media (prefers-reduced-motion: no-preference) {
    ${Banner}[data-wave] & {
      animation: ${badgeBump} 500ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }
  }
`

export const Word = styled.span`
  display: inline-block;

  @media (prefers-reduced-motion: no-preference) {
    ${Banner}[data-wave] & {
      animation: ${wordHop} 500ms cubic-bezier(0.3, 0.7, 0.4, 1) calc(120ms + var(--word) * 70ms);
    }
  }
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
    transition: transform 200ms;
  }

  &:hover {
    color: inherit;
    background: var(${UI.COLOR_PAPER_DARKER});
    text-decoration: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    &:hover svg {
      transform: translateX(2px);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    ${Banner}[data-wave] & {
      animation: ${buttonLift} 500ms cubic-bezier(0.34, 1.56, 0.64, 1) 800ms;
      svg {
        animation: ${arrowNudge} 600ms ease-in-out 1.8s 2;
      }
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

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    translate: -50% -50%;
    width: 150%;
    aspect-ratio: 1;
    opacity: 0;
    background: conic-gradient(transparent 0 60%, var(${UI.COLOR_SUCCESS}) 82%, transparent 98%);
  }

  @media (prefers-reduced-motion: no-preference) {
    ${Banner}[data-wave] & {
      &::before {
        animation: ${glint} 1.2s linear 1s;
      }
    }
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
  opacity: 0.65;
  ${font('FONT_LARGE', 'regular')}
  line-height: 1;

  &:hover,
  &:focus-visible {
    opacity: 1;
    background: var(${UI.COLOR_SUCCESS_BG});
  }
`
