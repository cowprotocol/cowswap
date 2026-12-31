import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaOrderCard.styled'

import type { DcaOrderCardProps } from './DcaOrderCard.pure'

export function DcaOrderTerms(props: DcaOrderCardProps): ReactNode {
  const {
    buySymbol,
    sellSymbol,
    partSellAmount,
    cadence,
    recipient,
    tokenPair,
    priceProtectionKind,
    priceLimit,
    next,
    nextDetail,
    history,
    surplus,
  } = props
  const { t } = useLingui()
  const isCap = priceProtectionKind === 'cap'
  return (
    <>
      <styledEl.Plan>
        {tokenPair}
        <styledEl.Cell>
          <strong>
            {partSellAmount} {sellSymbol} → {buySymbol}
          </strong>
          <styledEl.Secondary>
            {cadence}
            {props.safe && (
              <>
                {' '}
                · <Trans>Safe</Trans>
              </>
            )}
            {recipient && (
              <>
                {' '}
                · <Trans>to {recipient}</Trans>
              </>
            )}
          </styledEl.Secondary>
        </styledEl.Cell>
      </styledEl.Plan>
      {history ? (
        <styledEl.Limit>
          <styledEl.MobileLabel>
            <Trans>Avg. fill</Trans>
          </styledEl.MobileLabel>
          <strong>{props.avgFill ?? '—'}</strong>
          <styledEl.Secondary>
            {props.filled === 0 ? (
              <Trans>No fills</Trans>
            ) : (
              surplus && (
                <styledEl.Surplus>
                  <Trans>{surplus} surplus</Trans>
                </styledEl.Surplus>
              )
            )}
          </styledEl.Secondary>
        </styledEl.Limit>
      ) : (
        <styledEl.Limit>
          <styledEl.MobileLabel>{isCap ? t`Max buy price` : t`Min sell price`}</styledEl.MobileLabel>
          <strong>
            {priceLimit ? priceLimit + ' ' + (isCap ? sellSymbol : buySymbol) : '—'}
            {priceLimit && <styledEl.MobileUnit>/{isCap ? buySymbol : sellSymbol}</styledEl.MobileUnit>}
          </strong>
          <styledEl.DesktopLabel>
            {isCap ? t`Max buy per ${buySymbol}` : t`Min sell per ${sellSymbol}`}
          </styledEl.DesktopLabel>
        </styledEl.Limit>
      )}
      <styledEl.Next>
        <styledEl.MobileLabel>{history ? <Trans>Ended</Trans> : <Trans>Next</Trans>}</styledEl.MobileLabel>
        <strong data-open={!!props.onOpenTrade}>{next ?? '—'}</strong>
        {props.onOpenTrade && (
          <styledEl.OpenTrade type="button" onClick={props.onOpenTrade}>
            {next} →
          </styledEl.OpenTrade>
        )}
        {nextDetail && <styledEl.Secondary>{nextDetail}</styledEl.Secondary>}
      </styledEl.Next>
    </>
  )
}
