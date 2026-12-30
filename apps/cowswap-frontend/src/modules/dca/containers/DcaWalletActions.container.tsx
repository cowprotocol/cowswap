import { useAtomValue } from 'jotai'
import { ReactNode } from 'react'

import type { CurrencyAmount, Token } from '@cowprotocol/currency'
import { isSafeWalletAtom } from '@cowprotocol/wallet'

import { Trans } from '@lingui/react/macro'

import { useFreezeWhileConfirming } from 'modules/trade'
import { getEoaTwapApprovalAmountLabel, type TwapApprovalPreview } from 'modules/twap'

import { useTokenAllowance } from 'common/hooks/useTokenAllowance'

interface DcaWalletActionsProps {
  sellAmount: CurrencyAmount<Token>
  approval: TwapApprovalPreview
}

export function DcaWalletActions(props: DcaWalletActionsProps): ReactNode {
  const { sellAmount, approval } = props
  const isSafe = useAtomValue(isSafeWalletAtom)
  const amount = isSafe ? undefined : approval.amount
  const { data: allowance } = useTokenAllowance(
    sellAmount.currency,
    undefined,
    isSafe ? undefined : approval.pollerAddress,
  )
  const needsApproval = allowance !== undefined && allowance < sellAmount.quotient
  const permit = !isSafe && approval.canUsePermit
  const action = getEoaTwapApprovalAmountLabel({
    action: permit ? 'permit' : 'approve',
    amountToApprove: amount,
    symbol: sellAmount.currency.symbol,
  })
  const summary = isSafe ? <Trans>Confirm setup in Safe</Trans> : <Trans>Confirm DCA</Trans>
  const withApproval = isSafe ? (
    <Trans>{action} and confirm setup in Safe</Trans>
  ) : (
    <Trans>{action}, then confirm DCA</Trans>
  )
  return useFreezeWhileConfirming(allowance === undefined ? '—' : !needsApproval ? summary : withApproval)
}
