import { BottomDrawerOrDialog, font, Media, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { ProgressBar } from '../../DcaOrderCard/styles'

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
  & :where(button:not([role='radio'])),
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
  button {
    font-size: var(--size);
    margin-block: -9px;
  }
  h2 {
    margin: 0;
    ${font('FONT_LARGE', 'bold')};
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
