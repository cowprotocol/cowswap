import { font, UI } from '@cowprotocol/ui'

import styled, { css } from 'styled-components/macro'

export const Container = styled.div`
  container: dca-order / inline-size;
  min-width: 0;
  width: 100%;
  color: var(${UI.COLOR_TEXT_PAPER});
  ${font('FONT_NORMAL')};
`

const columns = css`
  display: grid;
  --columns: 211fr 117fr 101fr 224fr;
  --toggle-width: 121px;
  &[data-history='true'] {
    --columns: 201fr 146fr 126fr 177fr;
    --toggle-width: 98px;
  }
  grid-template-columns: var(--columns) 132px var(--toggle-width) 32px;
  align-items: center;
  column-gap: 0;
  padding-inline: 24px;
  box-sizing: border-box;
`

export const Header = styled.div`
  ${columns};
  ${font('FONT_SMALL', 'medium')};
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  min-height: 36px;
  grid-template-columns: var(--columns) calc(164px + var(--toggle-width));
`

export const Card = styled.article`
  border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
  background: var(${UI.COLOR_PAPER});

  [data-recipient-copy],
  [data-mobile-approval] {
    display: none;
  }
  td:last-child button[aria-label],
  [data-actions] button[aria-label] {
    border: 0;
    background: transparent;
    color: var(${UI.COLOR_TEXT_OPACITY_70});
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 2px;
  }

  &[data-expanded='true'] {
    background: var(${UI.COLOR_PRIMARY_OPACITY_10});
    padding-bottom: 20px;
  }

  &[data-tone='warning'] {
    background: color-mix(in srgb, var(${UI.COLOR_ALERT_BG}) 38%, var(${UI.COLOR_PAPER}));
    box-shadow: inset 3px 0 var(${UI.COLOR_ALERT_TEXT});
  }

  &[data-tone='danger'] {
    background: color-mix(in srgb, var(${UI.COLOR_DANGER_BG}) 36%, var(${UI.COLOR_PAPER}));
    box-shadow: inset 3px 0 var(${UI.COLOR_DANGER});
  }
`

export const Summary = styled.div`
  ${columns};
  grid-template-areas: 'plan limit next progress status toggle actions';
  min-height: 78px;
  padding-block: 12px;
  overflow-wrap: anywhere;

  strong {
    ${font('FONT_NORMAL', 'semibold')};
  }
`

export const Plan = styled.div`
  grid-area: plan;
  padding-inline-end: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
`

export const Cell = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  gap: 2px;
`

export const Limit = styled(Cell)`
  grid-area: limit;
`
export const Next = styled(Cell)`
  grid-area: next;
  ${Card}[data-tone='danger'] & strong {
    color: var(${UI.COLOR_DANGER});
  }
`
export const Status = styled.div`
  grid-area: status;
`
export const Actions = styled.div`
  grid-area: actions;
  justify-self: end;
`
