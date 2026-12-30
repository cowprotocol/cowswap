import { useCallback } from 'react'

import { CHAIN_INFO } from '@cowprotocol/common-const'
import { isSameChainFamily } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import {
  canSameWalletCoverNamespace,
  getReownChainNamespace,
  useDisconnectWallet,
  useOpenWalletConnectionModal,
  useWalletInfo,
} from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import { useInjectedWidgetParams } from 'entities/injectedWidget'

import { useConfirmationRequest } from './useConfirmationRequest'
import { useLegacySetChainIdToUrl } from './useLegacySetChainIdToUrl'

export enum CrossChainFamilySwitchState {
  NOT_NEEDED = 'NOT_NEEDED',
  NOT_CONFIRMED = 'NOT_CONFIRMED',
  DISCONNECT_FAILED = 'DISCONNECT_FAILED',
  FINISHED = 'FINISHED',
}

/**
 * Takes over a switch to a network in the other chain family (EVM ↔ Solana) when the connected
 * wallet cannot sign there — Rabby has no Solana connector, Squads has no EVM one. Those cannot be
 * carried across, so the switch confirms the user's intent, disconnects, and opens the connection
 * modal for a wallet that fits the target network.
 *
 * A wallet that covers both families is left alone: `NOT_NEEDED` sends the caller down the seamless
 * path, where the same wallet is connected to the target namespace without disconnecting anything.
 */
export function useCrossChainFamilySwitch(): (targetChainId: SupportedChainId) => Promise<CrossChainFamilySwitchState> {
  const { chainId: currentChainId, account } = useWalletInfo()
  const { standaloneMode } = useInjectedWidgetParams()
  const setChainIdToUrl = useLegacySetChainIdToUrl()
  const disconnectWallet = useDisconnectWallet()
  const openWalletConnectionModal = useOpenWalletConnectionModal()
  const triggerConfirmation = useConfirmationRequest({})

  return useCallback(
    async (targetChainId: SupportedChainId) => {
      if (!account || isSameChainFamily(currentChainId, targetChainId)) {
        return CrossChainFamilySwitchState.NOT_NEEDED
      }

      // A widget in dapp mode does not own the wallet: the host lends it, holds both namespaces
      // side by side, and the widget's own connect modal must never open there.
      if (standaloneMode === false) {
        return CrossChainFamilySwitchState.NOT_NEEDED
      }

      const targetNamespace = getReownChainNamespace(targetChainId)

      if (!targetNamespace || canSameWalletCoverNamespace(targetNamespace)) {
        return CrossChainFamilySwitchState.NOT_NEEDED
      }

      const sourceChainLabel = CHAIN_INFO[currentChainId].label
      const targetChainLabel = CHAIN_INFO[targetChainId].label

      const confirmed = await triggerConfirmation({
        confirmWord: t`confirm`,
        title: t`Switching network type`,
        description: (
          <>
            <p>
              <Trans>
                You're switching from {sourceChainLabel} to {targetChainLabel}.
              </Trans>
            </p>
            <p>
              <Trans>
                Your current wallet can't sign on {targetChainLabel}, so it will be disconnected and you can connect one
                that can.
              </Trans>
            </p>
          </>
        ),
        action: t`switch network type`,
        callToAction: t`Connect wallet`,
        skipInput: true,
        bottomContent: null,
      })

      if (!confirmed) {
        return CrossChainFamilySwitchState.NOT_CONFIRMED
      }

      try {
        // Only change the URL after the wallet is actually disconnected, so URL and wallet
        // stay in sync if the disconnect fails.
        await disconnectWallet()
      } catch (error) {
        console.error('Failed to disconnect wallet while switching network type', error)
        return CrossChainFamilySwitchState.DISCONNECT_FAILED
      }

      setChainIdToUrl(targetChainId)
      openWalletConnectionModal()

      return CrossChainFamilySwitchState.FINISHED
    },
    [
      account,
      currentChainId,
      standaloneMode,
      triggerConfirmation,
      disconnectWallet,
      openWalletConnectionModal,
      setChainIdToUrl,
    ],
  )
}
