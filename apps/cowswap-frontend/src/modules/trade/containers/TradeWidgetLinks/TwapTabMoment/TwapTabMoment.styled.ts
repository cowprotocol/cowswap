import svgStarShineSrc from '@cowprotocol/assets/cow-swap/star-shine.svg'
import { UI } from '@cowprotocol/ui'

import styled, { css } from 'styled-components/macro'

export const Moment = styled.span<{ $isDropdownVisible: boolean }>`
  display: contents;

  ${({ $isDropdownVisible }) =>
    $isDropdownVisible &&
    css`
      display: inline-block;
      position: relative;
      isolation: isolate;
      padding: 0 8px;
      margin: 0 -8px;
      border-radius: 999px;
    `}

  .label {
    display: inline-block;
    position: relative;
    z-index: 1;
  }

  &[data-running] .base {
    opacity: 0;
  }

  .pill,
  .ring,
  .word,
  .sparkle {
    position: absolute;
    pointer-events: none;
  }
  .pill,
  .ring {
    inset: ${({ $isDropdownVisible }) => ($isDropdownVisible ? '2px 0' : '0')};
    border-radius: 999px;
  }
  .pill {
    opacity: 0;
    overflow: hidden;
    background: var(${UI.COLOR_SUCCESS_BG});
  }
  .pill > i {
    position: absolute;
    inset: 0 auto 0 0;
    width: 45%;
    transform: translateX(-130%);
    background: linear-gradient(100deg, transparent, rgb(255 255 255 / 90%), transparent);
  }
  .word {
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
  }
  .new,
  .sparkle {
    color: var(${UI.COLOR_SUCCESS});
  }
  .word > span {
    display: inline-block;
  }
  .word:not(.leaving) > span {
    opacity: 0;
  }
  > .sparkle {
    opacity: 0;
    background: currentColor;
    mask: url(${svgStarShineSrc}) center / contain no-repeat;
    z-index: 2;
    width: 14px;
    height: 14px;
    top: -6px;
    right: -5px;
  }
  > .sparkle:last-child {
    inset: auto auto 0 0;
    width: 9px;
    height: 9px;
  }
`
