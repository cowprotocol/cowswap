import type { ReactNode } from 'react'

import { useMediaQuery } from '@cowprotocol/common-hooks'
import { Media } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'
import { ArrowUpRight, X } from 'react-feather'

import { DcaPastTradesSummary } from './DcaPastTradesSummary.pure'
import { DcaTradeList } from './DcaTradeList.pure'
import * as styledEl from './styles'

import { DcaPartActionsMenu } from '../DcaOrderParts/DcaPartActionsMenu.pure'
import { DcaBadge } from '../shared/DcaBadge.pure'

import type { DcaPastTrade, DcaPastTradesPlan } from '../../dcaPastTrades.types'

export interface DcaPastTradesDialogProps {
  plan?: DcaPastTradesPlan
  trades?: DcaPastTrade[]
  failed?: boolean
  onRetry?(): void
  onDismiss(): void
}

export function DcaPastTradesDialog(props: DcaPastTradesDialogProps): ReactNode {
  const { plan, trades, failed, onRetry, onDismiss } = props
  const { t } = useLingui()
  const isDrawer = useMediaQuery(Media.upToSmall(false))
  const title = isDrawer ? t`Trades` : t`Past trades`
  const recipient = plan?.recipient
  const { number, until, amount } = plan?.current ?? {}
  return (
    <styledEl.Surface
      isDrawer={isDrawer}
      isOpen
      onOpenChange={(open) => {
        if (!open) onDismiss()
      }}
      a11yTitle={title}
    >
      <styledEl.Panel>
        <styledEl.Header>
          <h2>{title}</h2>
          <button type="button" onClick={onDismiss} aria-label={t`Close`}>
            <X size={20} />
          </button>
        </styledEl.Header>
        {plan && (
          <>
            <styledEl.Description>
              {plan.partSellAmount} {plan.sellSymbol} → {plan.buySymbol} · {plan.cadence}
              {plan.recipient && (
                <>
                  {' '}
                  ·{' '}
                  <Trans>
                    to{' '}
                    <a href={plan.recipientUrl} target="_blank" rel="noreferrer">
                      {recipient} <ArrowUpRight size={12} />
                    </a>
                  </Trans>
                </>
              )}
            </styledEl.Description>
            <DcaPastTradesSummary plan={plan} />
            {isDrawer && plan.current && (
              <styledEl.OpenTrade>
                <div>
                  <strong>
                    {amount} {plan.sellSymbol} → {plan.buySymbol}
                  </strong>
                  <span>
                    <Trans>
                      Trade #{number} · Open until {until}
                    </Trans>
                  </span>
                </div>
                <DcaBadge tone="active">
                  <Trans>Open</Trans>
                </DcaBadge>
                <DcaPartActionsMenu trade={plan.current} />
              </styledEl.OpenTrade>
            )}
          </>
        )}
        {failed && (
          <styledEl.Message role="alert">
            <Trans>Could not load all past trades.</Trans>
            {onRetry && (
              <button type="button" onClick={onRetry}>
                <Trans>Try again</Trans>
              </button>
            )}
          </styledEl.Message>
        )}
        {trades && plan ? (
          <DcaTradeList plan={plan} trades={trades} />
        ) : (
          !failed && (
            <styledEl.Message role="status">
              <Trans>Loading...</Trans>
            </styledEl.Message>
          )
        )}
      </styledEl.Panel>
    </styledEl.Surface>
  )
}
