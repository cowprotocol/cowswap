import { useEffect } from 'react'

import { IS_SOLANA_WALLET_ENABLED } from '../constants'
import { connectWidgetSolanaWallet } from '../solana/connectWidgetSolanaWallet'
import { deactivateWidgetSolanaWallet, registerWidgetSolanaWallet } from '../solana/registerWidgetSolanaWallet'

interface WidgetSolanaDappModeUpdaterProps {
  standaloneMode: boolean | undefined
}

/**
 * `IS_SOLANA_WALLET_ENABLED` reflects the partner's opt-in, not whether a host wallet exists, so
 * this registers and connects even when the host has lent nothing; that connect then waits on the
 * host. Standalone never registers it: there the user picks their own wallet.
 */
export function WidgetSolanaDappModeUpdater({ standaloneMode }: WidgetSolanaDappModeUpdaterProps): null {
  useEffect(() => {
    if (!IS_SOLANA_WALLET_ENABLED || standaloneMode !== false) return undefined

    registerWidgetSolanaWallet()

    const stopWaitingForConnector = connectWidgetSolanaWallet()

    return () => {
      stopWaitingForConnector()
      deactivateWidgetSolanaWallet()
    }
  }, [standaloneMode])

  return null
}
