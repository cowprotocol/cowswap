import { useAtomValue } from 'jotai'
import { useCallback } from 'react'

import { useConnection } from 'wagmi'

import { isRejectRequestProviderError, logWallet, normalizeError } from '@cowprotocol/common-utils'
import { isEvmChain, SupportedChainId } from '@cowprotocol/cow-sdk'

import { useAppKit } from '@reown/appkit/react'

import { useSolanaAccount } from './useSolanaAccount'

import { connectSameWalletForNamespace } from '../../reown/connectSameWalletForNamespace'
import { getReownChainNamespace } from '../../reown/getReownChainNamespace'
import { appWalletContextAtom } from '../../state/appWalletContext.atom'

/**
 * Gets a wallet that can sign on `chainId` when the connected one belongs to another chain family.
 * A multi-chain wallet is connected to the new family directly; otherwise the wallet list opens for
 * it. Either way the other family's wallet stays connected, so switching back needs no reconnect.
 *
 * Does nothing when no wallet is connected at all: the trade form's own "Connect wallet" covers
 * that, and a modal opening on plain navigation would be in the way.
 *
 * Does nothing in the widget's dapp mode either: the host decides which families it lends a wallet
 * for, and its two bridged connectors are not one multi-chain wallet, so the only thing left to
 * reach would be the widget's own wallet list — inside an iframe, in front of a user whose wallet
 * lives in the page around it.
 */
export function useConnectWalletForChain(): (chainId: SupportedChainId) => Promise<void> {
  const { isConnected: isEvmConnected } = useConnection()
  const solanaAccount = useSolanaAccount()
  const { open } = useAppKit()
  const isWidgetDappMode = useAtomValue(appWalletContextAtom)?.standaloneMode === false

  return useCallback(
    async (chainId: SupportedChainId) => {
      if (isWidgetDappMode) return

      const isEvmTarget = isEvmChain(chainId)
      const hasAccountForChain = isEvmTarget ? isEvmConnected : Boolean(solanaAccount)
      const hasAccountInOtherFamily = isEvmTarget ? Boolean(solanaAccount) : isEvmConnected

      if (hasAccountForChain || !hasAccountInOtherFamily) return

      const namespace = getReownChainNamespace(chainId)

      if (!namespace) return

      try {
        if (await connectSameWalletForNamespace(namespace)) return
      } catch (err: unknown) {
        const error = normalizeError(err)

        logWallet.debug(`Could not connect the current wallet to ${namespace}`, error)

        // Turning the wallet's prompt down is an answer: offering the wallet list instead ignores it
        if (isRejectRequestProviderError(error)) return
      }

      void open({ view: 'Connect', namespace })
    },
    [isEvmConnected, solanaAccount, open, isWidgetDappMode],
  )
}
