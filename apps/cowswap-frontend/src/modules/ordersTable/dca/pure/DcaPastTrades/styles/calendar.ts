import { font, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { Toolbar } from './trades'

export const Jump = styled.form`
  position: absolute;
  z-index: 2;
  inset-inline-start: 0;
  top: calc(100% + 6px);
  width: 100%;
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
  input[type='number'] {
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
  span {
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }
  button {
    justify-self: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
  }
  button[data-latest='true'] {
    box-shadow: inset 0 0 0 1px var(${UI.COLOR_PRIMARY_PAPER});
    background: var(${UI.COLOR_PRIMARY_OPACITY_10});
    color: var(${UI.COLOR_PRIMARY_PAPER});
  }
  && button[aria-pressed='true'] {
    background: var(${UI.COLOR_PRIMARY_PAPER});
    color: var(${UI.COLOR_PAPER});
  }
`
export const Quick = styled(Toolbar)`
  border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
  padding-top: 10px;
  && button {
    padding: 7px 8px;
    border-radius: 8px;
    ${font('FONT_SMALL', 'medium')};
  }
  && button[type='submit'] {
    margin-left: auto;
  }
`
