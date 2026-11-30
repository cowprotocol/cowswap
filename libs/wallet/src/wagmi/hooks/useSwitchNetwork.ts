import { useAtomValue, useSetAtom } from 'jotai'
import { useCallback } from 'react'

import { useConnection } from 'wagmi'

import { delay } from '@cowprotocol/common-utils'
import { isSolanaChain, SupportedChainId } from '@cowprotocol/cow-sdk'

import { useSolanaAccount } from '../../api/hooks/useSolanaAccount'
import { walletInfoAtom } from '../../api/state'
import { getReownChainNamespace } from '../../reown/getReownChainNamespace'
import { getReownNetwork } from '../../reown/networks'
import { whenWidgetSolanaWalletSettled } from '../../solana/connectWidgetSolanaWallet'
import { appWalletContextAtom } from '../../state/appWalletContext.atom'
import { reownAppKit } from '../config'
import { isNetworkSwitchUnsupportedAtom } from '../state/walletMetadata.atoms'

import type { AppKitNetwork } from '@reown/appkit-common'

const HOST_WALLET_ANSWER_TIMEOUT = 3000

export function useSwitchNetwork(): (chainId: SupportedChainId) => Promise<void> {
  // wagmi only tracks the eip155 namespace, so a Solana-only session reads as disconnected here
  const { isConnected: isEvmConnected } = useConnection()
  const solanaAccount = useSolanaAccount()
  const networkSwitchUnsupported = useAtomValue(isNetworkSwitchUnsupportedAtom)
  const setWalletInfo = useSetAtom(walletInfoAtom)
  const isWidgetDappMode = useAtomValue(appWalletContextAtom)?.standaloneMode === false
  const isConnected = isEvmConnected || Boolean(solanaAccount)

  return useCallback(
    async (chainId: SupportedChainId) => {
      if (networkSwitchUnsupported) return

      // An EVM target already waits for the host further down: the namespace switch reaches its
      // provider as `wallet_switchEthereumChain` over the transport. Solana has no such call, so
      // the host's answer to the connection request is what there is to wait for.
      //
      // Bounded, because a host that was given no Solana wallet never answers at all —
      // `IframeSolanaProviderBridge` parks the request until one shows up. A host that has one
      // answers in milliseconds, so this only ever elapses when there was nothing to wait for, and
      // the widget then shows Solana the way it shows any network with no wallet behind it.
      if (isWidgetDappMode && isSolanaChain(chainId)) {
        await Promise.race([whenWidgetSolanaWalletSettled(), delay(HOST_WALLET_ANSWER_TIMEOUT)])
      }

      if (isConnected) {
        const network = getReownNetwork(chainId)

        if (!network) {
          console.error('Unknown network to switch on', chainId)
          return
        }
        const isSwitchingNamespace = reownAppKit.getActiveChainNamespace() !== getReownChainNamespace(chainId)
        const previousNetwork = reownAppKit.getCaipNetwork()

        await reownAppKit.switchNetwork(network, { throwOnFailure: true })

        // AppKit only activates the target namespace on a cross-namespace switch and does not ask the wallet
        // to change its chain, so a multi-namespace WalletConnect session would stay on its previous EVM chain
        if (isSwitchingNamespace) {
          await switchWalletChainOrRevert(network, previousNetwork)
        }
      } else {
        setWalletInfo((prev) => ({ ...prev, chainId }))
      }
    },
    [isConnected, networkSwitchUnsupported, setWalletInfo, isWidgetDappMode],
  )
}

async function switchWalletChainOrRevert(
  network: AppKitNetwork,
  previousNetwork: AppKitNetwork | undefined,
): Promise<void> {
  try {
    await reownAppKit.switchNetwork(network, { throwOnFailure: true })
  } catch (err: unknown) {
    // Switching back across namespaces does not involve the wallet, so AppKit returns to the chain the wallet is still on
    if (previousNetwork) {
      await reownAppKit.switchNetwork(previousNetwork)
    }

    throw err
  }
}
