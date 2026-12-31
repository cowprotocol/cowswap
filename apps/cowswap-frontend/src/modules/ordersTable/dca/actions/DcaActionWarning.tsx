import type { ReactNode } from 'react'

import { getSafeWebUrl } from '@cowprotocol/core'
import { getAddressKey } from '@cowprotocol/cow-sdk'
import { CurrencyAmount } from '@cowprotocol/currency'
import { ExternalLink, UI } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import { SetupFallbackHandlerWarning } from 'modules/twap'

import { getDcaActionWarning, type DcaWarningParams } from './dcaActionWarning.utils'

import type { OrderActions } from '../../state/ordersTable.types'

const Warning = styled.div`
  font-size: 12px;
  line-height: 1.4;
  color: inherit;
  button {
    background: transparent;
    padding: 0;
    border: 0;
    font-size: inherit;
  }
  button,
  a {
    cursor: pointer;
    color: var(${UI.COLOR_PRIMARY_PAPER});
    font-weight: 600;
  }
`

interface DcaActionWarningProps extends DcaWarningParams {
  actions: OrderActions
}

export function DcaActionWarning(props: DcaActionWarningProps): ReactNode {
  const warning = getDcaActionWarning(props)
  const { order, parent, actions, balancesAndAllowances } = props
  const { inputToken } = parent
  const { symbol } = inputToken
  if (!warning) return null
  if (warning === 'safe')
    return (
      <Warning>
        <Trans>Safe settings changed</Trans> · <SetupFallbackHandlerWarning compact />
      </Warning>
    )
  if (warning === 'signatures' && order.safeTxParams) {
    const { confirmations, confirmationsRequired, safeTxHash } = order.safeTxParams
    const url = getSafeWebUrl(order.chainId, order.safeAddress, safeTxHash)
    return (
      <Warning>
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
      </Warning>
    )
  }
  const key = getAddressKey(inputToken.address)
  const amount = warning === 'approval' ? balancesAndAllowances.allowances[key] : balancesAndAllowances.balances[key]
  if (amount === undefined) return null
  const missing = CurrencyAmount.fromRawAmount(inputToken, BigInt(order.order.partSellAmount) - amount).toExact({
    groupSeparator: ',',
  })
  return (
    <Warning>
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
          <button type="button" onClick={() => actions.approveOrderToken(inputToken)}>
            <Trans>Approve {symbol}</Trans>
          </button>
        </span>
      )}
    </Warning>
  )
}
