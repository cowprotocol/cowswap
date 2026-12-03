// TODO: Don't use 'modules' import
import { useCallback } from 'react'

import { getChainInfo } from '@cowprotocol/common-const'
import { isRejectRequestProviderError } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { useAddSnackbar } from '@cowprotocol/snackbars'
import { useConnectWalletForChain, useSwitchNetwork } from '@cowprotocol/wallet'

import { Trans } from '@lingui/react/macro'

import { useCloseModal } from 'legacy/state/application/hooks'
import { ApplicationModal } from 'legacy/state/application/reducer'

import { CrossChainFamilySwitchState, useCrossChainFamilySwitch } from './useCrossChainFamilySwitch'
import { useLegacySetChainIdToUrl } from './useLegacySetChainIdToUrl'

/**
 * Resolves to whether the app ended up on `targetChain`. A caller that moved the URL there before
 * asking needs that answer to put the URL back when the wallet refuses.
 */
export function useOnSelectNetwork(): (chainId: SupportedChainId, skipClose?: boolean) => Promise<boolean> {
  const addSnackbar = useAddSnackbar()
  const closeModal = useCloseModal(ApplicationModal.NETWORK_SELECTOR)
  const setChainIdToUrl = useLegacySetChainIdToUrl()
  const switchNetwork = useSwitchNetwork()
  const connectWalletForChain = useConnectWalletForChain()
  const crossChainFamilySwitch = useCrossChainFamilySwitch()

  return useCallback(
    async (targetChain: SupportedChainId, skipClose?: boolean) => {
      let switched = false

      try {
        // A wallet that cannot sign on the target family is disconnected first, so the switch never
        // leaves the app showing an account that belongs to the other namespace.
        const familySwitchState = await crossChainFamilySwitch(targetChain)

        if (familySwitchState !== CrossChainFamilySwitchState.NOT_NEEDED) {
          if (!skipClose) closeModal()

          // Only FINISHED moved the app to the target chain; the other states left it where it was
          return familySwitchState === CrossChainFamilySwitchState.FINISHED
        }

        // A wallet that cannot change networks resolves without asking it anything
        switched = await switchNetwork(targetChain)

        setChainIdToUrl(targetChain)
        void connectWalletForChain(targetChain)
        // TODO: Replace any with proper type definitions
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (_error: any) {
        console.error('Failed to switch networks', _error)
        const error = _error.originalError ?? _error

        const causeIsRejection = !error.cause || isRejectRequestProviderError(error.cause)
        if (isRejectRequestProviderError(error) && causeIsRejection) {
          return false
        }

        const chainInfoLabel = getChainInfo(targetChain)?.label

        addSnackbar({
          id: 'failed-network-switch',
          icon: 'alert',
          content: (
            <Trans>
              Failed to switch networks from the CoW Swap Interface. In order to use CoW Swap on {chainInfoLabel}, you
              must change the network in your wallet.
            </Trans>
          ),
        })
      }

      if (!skipClose) {
        closeModal()
      }

      return switched
    },
    [switchNetwork, connectWalletForChain, crossChainFamilySwitch, addSnackbar, closeModal, setChainIdToUrl],
  )
}
