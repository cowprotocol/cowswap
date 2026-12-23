import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { useIsTxBundlingSupported } from '@cowprotocol/wallet'

import { Nullish } from 'types'

import { useNeedsApproval } from './useNeedsApproval'

export function useIsSafeApprovalBundle(
  amount: Nullish<CurrencyAmount<Currency>>,
  options?: { allowUpgrade?: boolean },
): boolean {
  const needsApproval = useNeedsApproval(amount)
  const isBundlingSupported = useIsTxBundlingSupported(options)

  return Boolean(isBundlingSupported && needsApproval)
}
