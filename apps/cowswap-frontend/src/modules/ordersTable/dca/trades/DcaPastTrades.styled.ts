import { BottomDrawerOrDialog, font, Media, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { ProgressBar } from '../cards/DcaOrderCard.styled'

export const Surface = styled(BottomDrawerOrDialog)`
  ${Media.SmallAndUp()} {
    max-width: 470px;
    border-radius: 24px;
  }
`
export const Panel = styled.section`
  display: flex;
  flex-direction: column;
  padding: 24px;
  gap: 12px;
  min-height: 0;
  overflow-y: auto;
  color: var(${UI.COLOR_TEXT_PAPER});
  ${font('FONT_SMALL')};
  & button,
  & a,
  & summary {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    cursor: pointer;
    background: transparent;
    color: inherit;
    border: 0;
    padding: 0;
    font: inherit;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  a {
    color: var(${UI.COLOR_PRIMARY_PAPER});
    text-decoration: none;
  }
  a:hover {
    text-decoration: underline;
  }
  button:not(:disabled):hover,
  summary:hover {
    color: var(${UI.COLOR_PRIMARY_PAPER});
  }
  ${Media.upToSmall()} {
    padding: 12px 16px 20px;
    gap: 10px;
  }
`
export const Line = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  flex-wrap: wrap;
  overflow-wrap: anywhere;
  min-width: 0;
`
export const Header = styled(Line)`
  h2 {
    margin: 0;
    ${font('FONT_LARGE', 'bold')};
  }
  button {
    width: 26px;
    height: 26px;
  }
`
export const Description = styled.div`
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  margin-top: -8px;
  overflow-wrap: anywhere;
`
export const Summary = styled.div`
  display: grid;
  gap: 8px;
  padding: 16px;
  border-radius: 14px;
  background: var(${UI.COLOR_PAPER_DARKER});
  ${ProgressBar} {
    width: 100%;
  }
  > span,
  ${Line}>span {
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }
  strong {
    ${font('FONT_SMALL_PLUS', 'semibold')};
  }
  && dl[data-compact] {
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
    padding: 12px 0 0;
    margin-top: 4px;
    border-radius: 0;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    overflow-wrap: anywhere;
  }
  dd {
    ${font('FONT_SMALL_PLUS', 'semibold')};
  }
  ${Media.upToSmall()} {
    padding: 12px;
  }
`
export const Toolbar = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
  button {
    padding: 7px 10px;
    border-radius: 24px;
    background: var(${UI.COLOR_PAPER_DARKER});
    ${font('FONT_SMALL', 'semibold')};
  }
  button[aria-pressed='true'] {
    background: var(${UI.COLOR_PRIMARY_OPACITY_10});
    color: var(${UI.COLOR_PRIMARY_PAPER});
    box-shadow: inset 0 0 0 1px currentColor;
  }
  a {
    margin-left: auto;
    ${font('FONT_SMALL', 'semibold')};
  }
  ${Media.upToSmall()} {
    gap: 4px;
    button {
      padding: 6px 8px;
    }
  }
`
export const Controls = styled.div`
  position: relative;
  display: flex;
  gap: 8px;
  > button {
    padding: 8px 12px;
    border-radius: 24px;
    background: var(${UI.COLOR_PAPER_DARKER});
    ${font('FONT_SMALL', 'semibold')};
  }
  > button:first-child {
    min-width: 0;
    flex: 1;
    justify-content: space-between;
    border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
    border-radius: 10px;
    background: transparent;
    color: var(${UI.COLOR_TEXT_OPACITY_70});
    text-align: left;
  }
`
export const List = styled.div`
  overflow-y: auto;
  overscroll-behavior: contain;
  min-height: 76px;
  max-height: 452px;
  flex: 1 1 auto;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: 14px;
`
export const Row = styled.div`
  padding: 12px 14px;
  min-height: 75px;
  display: grid;
  align-content: center;
  gap: 4px;
  box-sizing: border-box;
  & + & {
    border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
  }
  strong {
    ${font('FONT_NORMAL', 'semibold')};
  }
  ${Line}:last-child {
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }
  ${Media.upToSmall()} {
    padding: 10px;
  }
`
export const Badge = styled.span`
  margin-left: auto;
  border-radius: 16px;
  padding: 3px 8px;
  background: var(${UI.COLOR_ALERT_BG});
  color: var(${UI.COLOR_ALERT_TEXT});
  ${font('FONT_SMALL', 'semibold')};
  &[data-filled='true'] {
    background: var(${UI.COLOR_SUCCESS_BG});
    color: var(${UI.COLOR_SUCCESS_TEXT});
  }
`
export const Surplus = styled.span`
  color: var(${UI.COLOR_SUCCESS_TEXT});
  ${font('FONT_SMALL', 'semibold')};
`
export const Menu = styled.details`
  position: relative;
  summary {
    list-style: none;
    padding: 4px;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  a {
    position: absolute;
    z-index: 1;
    right: 0;
    top: 100%;
    padding: 10px 14px;
    border-radius: 10px;
    white-space: nowrap;
    box-shadow: var(${UI.BOX_SHADOW});
    background: var(${UI.COLOR_PAPER});
  }
`
export const Footer = styled(Line)`
  justify-content: flex-end;
  gap: 8px;
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  span:first-child {
    margin-right: auto;
  }
  button {
    padding: 6px;
    border-radius: 8px;
    background: var(${UI.COLOR_PAPER_DARKER});
  }
`
export const Message = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  min-height: 75px;
  button {
    color: var(${UI.COLOR_PRIMARY_PAPER});
  }
`
export const Jump = styled.form`
  position: absolute;
  z-index: 2;
  inset-inline-start: 0;
  top: calc(100% + 6px);
  width: min(100%, 340px);
  max-height: 65dvh;
  overflow-y: auto;
  box-sizing: border-box;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  padding: 12px;
  display: grid;
  gap: 10px;
  border-radius: 12px;
  box-shadow: var(${UI.BOX_SHADOW});
  background: var(${UI.COLOR_PAPER});
  label {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
  }
  input {
    padding: 8px;
    min-width: 0;
    width: 100%;
    border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
    border-radius: 8px;
    background: var(${UI.COLOR_PAPER});
    color: inherit;
  }
  button[type='submit'] {
    padding: 10px 16px;
    border-radius: 10px;
    background: var(${UI.COLOR_PRIMARY_PAPER});
    color: var(${UI.COLOR_PAPER});
  }
  button[type='submit']:hover {
    color: var(${UI.COLOR_PAPER});
  }
`
export const Calendar = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  gap: 3px;
  button {
    height: 30px;
    border-radius: 20px;
  }
  button[aria-pressed='true'] {
    background: var(${UI.COLOR_PRIMARY_OPACITY_10});
    color: var(${UI.COLOR_PRIMARY_PAPER});
  }
`
