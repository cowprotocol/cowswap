import { ReactNode } from 'react'

import { Modal } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import { Check } from 'react-feather'

import { BaseTradeConfirmation } from 'modules/trade'

import * as styledEl from './EoaTwapSuccessContent.styled'

export interface EoaTwapSuccessContentProps {
  isDca?: boolean
  explorerUrl?: string
  onDismiss(): void
  onViewOrders?: () => void | Promise<void>
}

export interface EoaTwapSuccessHeadingProps {
  hasOrdersTable: boolean
}

export function EoaTwapSuccessContent({
  isDca,
  explorerUrl,
  onDismiss,
  onViewOrders,
}: EoaTwapSuccessContentProps): ReactNode {
  const explorerLink = explorerUrl ? (
    <styledEl.ExplorerAnchor href={explorerUrl}>{t`Open in CoW Explorer`} ↗</styledEl.ExplorerAnchor>
  ) : null

  return (
    <>
      {isDca ? (
        <styledEl.ActivePanel role="status">
          <Check size={28} aria-hidden />
          <strong>
            <Trans>Your DCA plan is set up</Trans>
          </strong>
          {onViewOrders && <Trans>Track its progress in Orders.</Trans>}
          {explorerLink}
        </styledEl.ActivePanel>
      ) : (
        explorerLink
      )}

      <Modal.FooterWithTwoButtons
        inline
        secondaryButton={
          onViewOrders
            ? { label: <Trans>View in Orders</Trans>, onClick: onViewOrders }
            : { label: <Trans>Close</Trans>, onClick: onDismiss }
        }
      />
    </>
  )
}

export function EoaTwapSuccessHeading({ hasOrdersTable }: EoaTwapSuccessHeadingProps): ReactNode {
  return (
    <BaseTradeConfirmation
      heading={{
        title: <Trans>Your TWAP is active</Trans>,
        subtitle: hasOrdersTable ? <Trans>Track its progress in Orders.</Trans> : undefined,
      }}
    />
  )
}
