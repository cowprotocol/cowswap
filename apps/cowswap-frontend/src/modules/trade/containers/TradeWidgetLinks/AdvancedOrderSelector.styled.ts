import { BasePopover, font, UI } from '@cowprotocol/ui'

import styled, { css, keyframes } from 'styled-components/macro'

export const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1.5px solid var(${UI.COLOR_TEXT_PAPER});
  background: var(${UI.COLOR_PRIMARY_OPACITY_10});
  color: inherit;
  cursor: pointer;
  ${font('FONT_NORMAL', 'semibold')};
  svg {
    flex-shrink: 0;
    transition: transform 160ms ease;
  }

  @media (prefers-reduced-motion: reduce) {
    svg {
      transition: none;
    }
  }

  &[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }
`

export const TriggerLabel = styled.span`
  display: inline-grid;
  justify-items: center;
  overflow: hidden;

  > span,
  &::before {
    grid-area: 1 / 1;
  }

  &::before {
    content: 'TWAP';
    visibility: hidden;
  }

  @keyframes reveal-mode {
    from {
      opacity: 0;
      transform: translateX(6px);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    > span {
      animation: reveal-mode 180ms ease-out both;
    }
  }
`

const easeOut = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

const enterChoice = keyframes`
  from {
    opacity: 0;
    translate: 0 -4px;
  }
`

export const Positioner = styled(BasePopover.Positioner)`
  z-index: 3;
`

export const Chooser = styled(BasePopover.Popup)`
  box-sizing: border-box;
  width: min(var(--anchor-width), var(--available-width));
  max-height: min(65dvh, 30rem, var(--available-height));
  overflow: auto;
  display: grid;
  gap: 12px;
  padding: 16px;
  color: var(${UI.COLOR_TEXT_PAPER});
  background: var(${UI.COLOR_PAPER});
  border-radius: 24px;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
  box-shadow: 0 18px 50px var(${UI.COLOR_TEXT_OPACITY_25});

  transform-origin: var(--transform-origin);
  transition:
    opacity 160ms ease,
    transform 160ms cubic-bezier(0.2, 0.9, 0.3, 1);

  &[data-starting-style],
  &[data-ending-style] {
    opacity: 0;
    transform: translateY(-6px) scale(0.97);
  }

  h2 {
    margin: 0 2px;
    ${font('FONT_MEDIUM', 'bold')};
  }

  @media (prefers-reduced-motion: reduce) {
    &[data-starting-style],
    &[data-ending-style] {
      transform: none;
    }

    transition: none;
  }
`

export const Choices = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 380px) {
    grid-template-columns: minmax(0, 1fr);
  }
`

export const Choice = styled.button`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  padding: 12px 12px 16px;
  text-align: left;
  color: inherit;
  background: var(${UI.COLOR_PAPER});
  border: 0;
  border-radius: 20px;
  box-shadow: inset 0 0 0 1.5px var(${UI.COLOR_TEXT_OPACITY_10});
  cursor: pointer;
  transition:
    box-shadow 180ms ease,
    background-color 180ms ease,
    transform 180ms ${easeOut};

  ${Chooser}[data-open] & {
    animation: ${enterChoice} 300ms ${easeOut} backwards;
  }

  ${Chooser}[data-open] &:nth-of-type(2) {
    animation-delay: 40ms;
  }

  &:hover {
    box-shadow:
      inset 0 0 0 1.5px var(${UI.COLOR_TEXT_OPACITY_25}),
      0 10px 22px var(${UI.COLOR_TEXT_OPACITY_10});
    transform: translateY(-1px);
  }

  &[data-checked] {
    background: color-mix(in srgb, var(${UI.COLOR_PRIMARY}) 4%, var(${UI.COLOR_PAPER}));
    box-shadow: inset 0 0 0 2px var(${UI.COLOR_PRIMARY_PAPER});
  }

  &:focus-visible {
    outline: 2px solid var(${UI.COLOR_PRIMARY_PAPER});
    outline-offset: -4px;
  }

  @media (max-width: 380px) {
    display: grid;
    grid-template-columns: minmax(0, 76px) minmax(0, 1fr);
    gap: 4px 10px;
    align-items: center;
    padding: 10px;
  }

  @media (prefers-reduced-motion: reduce) {
    && {
      transition: none;
      transform: none;
    }

    ${Chooser}[data-open] & {
      animation: none;
    }
  }
`

export const Art = styled.span`
  width: 100%;
  height: 78px;
  display: grid;
  place-items: center;
  position: relative;
  margin-bottom: 14px;
  border-radius: 14px;
  background: var(${UI.COLOR_PRIMARY_OPACITY_10});
  color: var(${UI.COLOR_PRIMARY_PAPER});

  @media (max-width: 380px) {
    grid-row: span 3;
    height: 62px;
    margin: 0;
  }
`

const stagger = css`
  i {
    background: currentColor;
    border-radius: 999px;
    transition:
      translate 350ms ${easeOut},
      scale 350ms ${easeOut};
    transition-delay: calc(var(--mark-index) * 35ms);
  }
`

export const Parts = styled.span`
  position: relative;
  box-sizing: border-box;
  width: 82%;
  height: 75%;
  padding: 13px 9%;
  background: color-mix(in srgb, currentColor 10%, transparent);
  border-radius: 15px;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 7%;

  &::after {
    content: '';
    position: absolute;
    inset: auto 9% 4px;
    border-bottom: 2px dotted currentColor;
    opacity: 0.3;
  }

  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    ${Choice}:hover & i {
      translate: 0 -4px;
    }
  }

  ${stagger};
`

export const Calendar = styled.span`
  box-sizing: border-box;
  width: 70%;
  height: 75%;
  padding: 9px 5% 6px;
  border-radius: 12px;
  border-top: 19px solid currentColor;
  background: var(${UI.COLOR_PAPER});
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  align-items: center;
  justify-items: center;

  i {
    width: clamp(4px, 1.6cqw, 8px);
    aspect-ratio: 1;
  }

  i:nth-child(n + 8) {
    opacity: 0.18;
  }

  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    ${Choice}:hover & i:nth-child(-n + 7) {
      scale: 1.25;
    }
  }

  ${stagger};

  @media (max-width: 380px) {
    width: 86%;
    border-top-width: 10px;
    padding-inline: 3%;
  }
`

export const Check = styled.span`
  position: absolute;
  right: 8px;
  top: 8px;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  color: var(${UI.COLOR_PAPER});
  background: var(${UI.COLOR_PRIMARY_PAPER});
`

export const VariantName = styled.span`
  ${font('FONT_SMALL', 'bold')};
  margin: 0 4px 7px;
  padding: 1px 9px;
  border-radius: 999px;
  letter-spacing: 0.05em;
  color: var(${UI.COLOR_PRIMARY_PAPER});
  background: var(${UI.COLOR_PRIMARY_OPACITY_10});

  ${Choice}[data-checked] & {
    background: var(${UI.COLOR_PAPER});
  }

  @media (max-width: 380px) {
    justify-self: start;
    margin: 0;
  }
`

export const ChoiceTitle = styled.strong`
  ${font('FONT_MEDIUM', 'bold')};
  padding: 0 4px;
`

export const ChoiceCopy = styled.span`
  ${font('FONT_SMALL', 'medium')};
  padding: 4px 4px 0;
  color: var(${UI.COLOR_TEXT_OPACITY_70});
`
