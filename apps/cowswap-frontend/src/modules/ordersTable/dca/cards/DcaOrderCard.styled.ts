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
export const Progress = styled(Cell)`
  grid-area: progress;
  ${font('FONT_SMALL')};
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  strong {
    color: var(${UI.COLOR_TEXT_PAPER});
  }
  ${Card}[data-tone='warning'] & {
    color: var(${UI.COLOR_ALERT_TEXT});
  }
  ${Card}[data-tone='danger'] & {
    color: var(${UI.COLOR_DANGER});
  }
`

export const Surplus = styled.span`
  color: var(${UI.COLOR_SUCCESS});
`

export const OpenTrade = styled.button`
  display: none;
  border: none;
  background: transparent;
  padding: 0;
  color: var(${UI.COLOR_PRIMARY_PAPER});
  ${font('FONT_NORMAL', 'semibold')};
  cursor: pointer;
`

export const Secondary = styled.span`
  ${font('FONT_SMALL')};
  color: var(${UI.COLOR_TEXT_OPACITY_70});
`

export const ProgressBar = styled.div`
  display: flex;
  width: min(108px, 100%);
  height: 6px;
  border-radius: 6px;
  overflow: hidden;
  background: var(${UI.COLOR_TEXT_OPACITY_15});
  margin-block: 2px;

  span:first-child {
    background: var(${UI.COLOR_SUCCESS});
  }

  span + span {
    background: var(${UI.COLOR_ALERT_TEXT});
  }
`

export const Toggle = styled.button`
  grid-area: toggle;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 2px;
  svg {
    flex-shrink: 0;
  }
  background: var(${UI.COLOR_PAPER});
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
  border-radius: 12px;
  color: var(${UI.COLOR_PRIMARY_PAPER});
  ${font('FONT_SMALL', 'semibold')};
  cursor: pointer;

  &:hover {
    border-color: currentColor;
  }

  &[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }
`

export const Details = styled.div`
  margin-inline: 24px;
  overflow-wrap: anywhere;
  border-radius: 16px;
  background: var(${UI.COLOR_PAPER});
`

export const Metrics = styled.dl`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 16px 20px;
  border-radius: 16px 16px 0 0;
  background: var(${UI.COLOR_PAPER_DARKER});

  &[data-compact='true'] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  a::after {
    content: ' ↗';
  }
  dt {
    display: flex;
    align-items: center;
    gap: 4px;
    ${font('FONT_SMALL')};
    color: var(${UI.COLOR_TEXT_OPACITY_70});
  }

  dd {
    margin: 4px 0 0;
    ${font('FONT_NORMAL', 'semibold')};
  }
`

export const DesktopLabel = styled(Secondary)``
export const MobileLabel = styled(Secondary)`
  display: none;
`
export const MobileUnit = styled.span`
  display: none;
`
export const MobileAction = styled.div`
  display: none;
  grid-area: cta;
  && > button {
    width: 100%;
    height: 42px;
    min-height: 42px;
    border-radius: 12px;
    padding: 0 12px;
    ${font('FONT_NORMAL', 'semibold')};
  }
`

export const PastTrades = styled.button`
  grid-area: toggle;
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  cursor: pointer;
  padding: 14px 0 0;
  background: transparent;
  border: none;
  border-top: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
  color: var(${UI.COLOR_PRIMARY_PAPER});
  ${font('FONT_NORMAL', 'semibold')};
`

// Stylis 3 drops selectors inside @container. Emit this rule once in the table header.
export const responsive = `
@container dca-order (max-width: 809px) {
  ${Header}${Header}, ${DesktopLabel}${DesktopLabel}, ${Toggle}[data-past-link=true], ${Details}[data-past-link=true] { display: none; }
  ${Card}${Card} {
    border: 1px solid var(${UI.COLOR_TEXT_OPACITY_15});
    border-radius: 16px;
    margin: 0 12px 12px;
    box-shadow: none;
  }
  ${Summary}${Summary} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      'status actions'
      'plan plan'
      'progress progress'
      'next limit'
      'cta cta'
      'toggle toggle';
    gap: 0 8px;
    padding: 16px;
  }
  ${Summary} > :not(${Status}):not(${Actions}) { margin-top: 14px; }
  ${Summary} [data-recipient-copy], ${Summary} [data-mobile-approval] { display: inline; }
  ${Summary} [data-approval-action], ${Next} strong[data-open=true] { display: none; }
  ${OpenTrade}${OpenTrade} { display: inline; }
  ${Details}${Details} { margin-inline: 12px; }
  ${Metrics}${Metrics} { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 12px; }
  ${ProgressBar}${ProgressBar} { width: 100%; }
  ${MobileLabel}${MobileLabel}, ${MobileUnit}${MobileUnit} { display: inline; }
  ${PastTrades}${PastTrades}, ${MobileAction}${MobileAction} { display: flex; }
}
`

export const Empty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(${UI.COLOR_TEXT_OPACITY_70});
  ${font('FONT_NORMAL')};
  padding: 48px 24px;
  min-height: 260px;
  gap: 8px;

  span {
    max-width: 370px;
  }
  && button {
    height: 40px;
    min-height: 40px;
    padding: 0 20px;
    border-radius: 12px;
    ${font('FONT_NORMAL', 'semibold')};
    margin-top: 12px;
    width: auto;
  }
  strong {
    margin-top: 12px;
    color: var(${UI.COLOR_TEXT_PAPER});
    ${font('FONT_LARGE', 'semibold')};
  }
`
