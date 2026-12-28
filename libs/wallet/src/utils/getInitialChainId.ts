import { getIsSafeAppIframe, getRawCurrentChainIdFromUrl } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { IS_SOLANA_WALLET_ENABLED } from '../constants'

/** The chain the app boots on: the URL's, then the one the remembered wallet is on, then Mainnet. */
export function getInitialChainId(): SupportedChainId {
  const urlChainId = getRawCurrentChainIdFromUrl()

  if (urlChainId) return urlChainId

  return isSolanaWalletRemembered() ? SupportedChainId.SOLANA : SupportedChainId.MAINNET
}

function isSolanaWalletRemembered(): boolean {
  if (!IS_SOLANA_WALLET_ENABLED || getIsSafeAppIframe() || typeof localStorage === 'undefined') return false
  if (!localStorage.getItem('@appkit/solana:connected_connector_id')) return false

  // wagmi keeps `recentConnectorId` after a disconnect, AppKit clears its own key
  const isEvmWalletRemembered = Boolean(localStorage.getItem('@appkit/eip155:connected_connector_id'))

  return !isEvmWalletRemembered || localStorage.getItem('@appkit/active_namespace') === 'solana'
}
