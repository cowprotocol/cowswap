import { createStorage } from 'wagmi'

import { WALLET_STORAGE_KEY } from '@cowprotocol/common-const/wallet'
import { normalizeError } from '@cowprotocol/common-utils/errors'

import { createAppKit } from '@reown/appkit/react'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { ChainController, ConnectorController, OptionsController, RouterController } from '@reown/appkit-controllers'

import { injectedNetworkApproval, isWalletSwitchView } from './injectedNetworkApproval'
import { DEFAULT_NETWORK, SUPPORTED_NETWORKS } from './networks'
import { forgetUnsupportedStoredNetwork } from './storedNetwork'

import { WALLET_CONNECT_PROJECT_ID } from '@/shared/config'

export const wagmiAdapter = new WagmiAdapter({
  networks: SUPPORTED_NETWORKS,
  projectId: WALLET_CONNECT_PROJECT_ID,
  storage: createStorage({
    key: WALLET_STORAGE_KEY,
    storage: typeof window === 'undefined' ? undefined : window.localStorage,
  }),
  // Defers reconnecting from localStorage until after hydration, the static HTML is always rendered disconnected
  ssr: true,
})

export const wagmiConfig = wagmiAdapter.wagmiConfig

// CoW Swap has no generic `injected` connector on desktop, so a `recentConnectorId` of `injected` saved here
// can't be reconnected there. AppKit 1.8.19 does not copy createAppKit({ enableInjected }) into
// OptionsController.state, which WagmiAdapter reads before adding its default injected connector.
OptionsController.setOptions({ ...OptionsController.state, enableInjected: false })

if (typeof window !== 'undefined') forgetUnsupportedStoredNetwork(SUPPORTED_NETWORKS)

export const appKit = createAppKit({
  adapters: [wagmiAdapter],
  networks: SUPPORTED_NETWORKS,
  defaultNetwork: DEFAULT_NETWORK,
  enableInjected: false,
  projectId: WALLET_CONNECT_PROJECT_ID,
  metadata: {
    name: 'CoW Swap',
    description: 'Tokenized stocks, ETFs and commodities, with swaps powered by CoW Protocol',
    url: 'https://swap.cow.fi',
    icons: ['https://swap.cow.fi/favicon.png'],
  },
  features: {
    analytics: false,
    email: false,
    socials: false,
    swaps: false,
    onramp: false,
    send: false,
  },
})

const EVM_NAMESPACE = 'eip155'

function syncInjectedNetworkApproval(): void {
  if (ChainController.getAccountData(EVM_NAMESPACE)?.status !== 'connected') return

  const approval = injectedNetworkApproval(
    ConnectorController.getConnectorId(EVM_NAMESPACE),
    SUPPORTED_NETWORKS.flatMap((network) => (typeof network.id === 'number' ? [network.id] : [])),
  )

  if (!approval) return

  ChainController.setApprovedCaipNetworksData(EVM_NAMESPACE, approval)
}

ChainController.subscribeAccountStateProp(
  'status',
  (status) => {
    if (status === 'connected') syncInjectedNetworkApproval()
  },
  EVM_NAMESPACE,
)
ConnectorController.subscribeKey('activeConnectorIds', syncInjectedNetworkApproval)
syncInjectedNetworkApproval()

const switchActiveNetwork = ChainController.switchActiveNetwork.bind(ChainController)

// The add-chain prompt sits behind this modal until it closes, so close before the wallet is asked
ChainController.switchActiveNetwork = async (network, options) => {
  if (isWalletSwitchView(RouterController.state.view)) {
    try {
      await appKit.close()
    } catch (err: unknown) {
      normalizeError(err)
    }
  }

  return switchActiveNetwork(network, options)
}

// After a switch from its network list, AppKit 1.8.19 goes back to that list, as if the switch had not applied
ChainController.subscribeKey('activeCaipNetwork', () => {
  if (isWalletSwitchView(RouterController.state.view)) void appKit.close()
})
