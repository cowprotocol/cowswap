import type { ReactNode } from 'react'

import { getSafeWebUrl } from '@cowprotocol/core'
import { getAddressKey } from '@cowprotocol/cow-sdk'
import { CurrencyAmount } from '@cowprotocol/currency'
import { ExternalLink, LinkStyledButton } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'

import { SetupFallbackHandlerWarning } from 'modules/twap'

import * as styledEl from '../pure/DcaOrderActions/DcaActionWarning.styled'

import type { OrderActions } from '../../state/ordersTable.types'
import type { DcaWarningParams, DcaActionWarningKind } from '../utils/dcaActionWarning.utils'

interface DcaActionWarningProps extends DcaWarningParams {
  warning: DcaActionWarningKind
  actions: OrderActions
}

export function DcaActionWarning(props: DcaActionWarningProps): ReactNode {
  const { warning, order, parent, actions, balancesAndAllowances } = props
  const { inputToken } = parent
  const { symbol } = inputToken
  if (warning === 'safe')
    return (
      <styledEl.Warning>
        <Trans>Safe settings changed</Trans> · <SetupFallbackHandlerWarning compact />
      </styledEl.Warning>
    )
  if (warning === 'signatures' && order.safeTxParams) {
    const { confirmations, confirmationsRequired, safeTxHash } = order.safeTxParams
    const url = getSafeWebUrl(order.chainId, order.safeAddress, safeTxHash)
    return (
      <styledEl.Warning>
        <Trans>
          {confirmations} of {confirmationsRequired} signed
        </Trans>
        {url && (
          <>
            {' '}
            ·{' '}
            <ExternalLink href={url}>
              <Trans>Open in Safe</Trans> ↗
            </ExternalLink>
          </>
        )}
      </styledEl.Warning>
    )
  }
  const key = getAddressKey(inputToken.address)
  const amount = warning === 'approval' ? balancesAndAllowances.allowances[key] : balancesAndAllowances.balances[key]
  if (amount === undefined) return null
  const missing = CurrencyAmount.fromRawAmount(inputToken, BigInt(order.order.partSellAmount) - amount).toExact({
    groupSeparator: ',',
  })
  return (
    <styledEl.Warning>
      {warning === 'funding' ? (
        <Trans>
          Needs {missing} more {symbol} for next trade
        </Trans>
      ) : warning === 'both' ? (
        <Trans>
          Add {missing} {symbol} &amp; approve
        </Trans>
      ) : (
        <>
          <span data-approval-action>
            <Trans>Approval needed</Trans>
          </span>
          <span data-mobile-approval>
            <Trans>
              Needs {missing} more {symbol} approved
            </Trans>
          </span>
        </>
      )}
      {warning !== 'funding' && (
        <span data-approval-action>
          {' · '}
          <LinkStyledButton type="button" onClick={() => actions.approveOrderToken(inputToken)}>
            <Trans>Approve {symbol}</Trans>
          </LinkStyledButton>
        </span>
      )}
    </styledEl.Warning>
  )
}
