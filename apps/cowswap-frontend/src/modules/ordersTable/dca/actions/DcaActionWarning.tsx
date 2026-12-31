import { useState, type ReactNode } from 'react'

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
  color: var(${UI.COLOR_ALERT_TEXT});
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
  const [showSetup, setShowSetup] = useState(false)
  const { order, parent, actions, balancesAndAllowances } = props
  const { inputToken } = parent
  const { symbol } = inputToken
  if (!warning) return null
  if (warning === 'safe')
    return (
      <Warning>
        <Trans>Safe settings changed</Trans> ·{' '}
        <button type="button" aria-expanded={showSetup} onClick={() => setShowSetup(!showSetup)}>
          <Trans>Fix Safe setup</Trans>
        </button>
        {showSetup && <SetupFallbackHandlerWarning />}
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
  const balance = balancesAndAllowances.balances[getAddressKey(inputToken.address)]
  const missing =
    warning === 'approval' || balance === undefined
      ? null
      : CurrencyAmount.fromRawAmount(inputToken, BigInt(order.order.partSellAmount) - balance).toExact()
  return (
    <Warning>
      {missing ? (
        <Trans>
          Add {missing} {symbol}
        </Trans>
      ) : (
        <Trans>Approval needed</Trans>
      )}
      {warning === 'both' && <Trans> &amp; approve</Trans>}
      {warning !== 'funding' && (
        <>
          {' '}
          ·{' '}
          <button type="button" onClick={() => actions.approveOrderToken(inputToken)}>
            <Trans>Approve {symbol}</Trans>
          </button>
        </>
      )}
    </Warning>
  )
}
