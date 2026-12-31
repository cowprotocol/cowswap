import { UI } from '@cowprotocol/ui'

import { DesktopLabel, Toggle, Details, Metrics, MobileLabel, MobileUnit, PastTrades, MobileAction } from './details'
import { Header, Card, Summary, Status, Actions, Next } from './layout'
import { OpenTrade, ProgressBar } from './progress'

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
