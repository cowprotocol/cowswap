import './types.d.ts'

export * from './api/types'
export * from './assets'
export * from './constants'
export { COW_WIDGET_CONNECTOR_ID } from './reown/consts'
export { canSameWalletCoverNamespace, connectSameWalletForNamespace } from '@cowprotocol/reown-utils'
export { getReownChainNamespace } from './reown/getReownChainNamespace'

// Hooks
export * from './api/hooks'
export { useConnectWalletForChain } from './api/hooks/useConnectWalletForChain'
export { useOpenWalletConnectionModal } from './api/hooks/useOpenWalletConnectionModal'
export { useWidgetProviderMetaInfo } from './api/hooks/useWidgetProviderMetaInfo'
export { useWatchChainBlockNumber } from './api/hooks/useWatchChainBlockNumber'
export { useSolanaAccount } from './api/hooks/useSolanaAccount'
export { useSolanaNativeBalance } from './api/hooks/useSolanaNativeBalance'
export { useSolanaWalletProvider } from './api/hooks/useSolanaWalletProvider'
export { useSolanaWalletName } from './api/hooks/useSolanaWalletName'
export { useSendBatchTransactions } from './api/hooks/useSendBatchTransactions'
export type { SendBatchTxCallback } from './api/hooks/useSendBatchTransactions'
export { BatchNotSubmittedError } from './api/utils/batchNotSubmittedError'
export * from './wagmi/hooks/useWalletMetadata'
export * from './wagmi/hooks/useIsWalletConnect'
export * from './wagmi/hooks/useDisconnectWallet'
export * from './wagmi/hooks/useSwitchNetwork'
export * from './wagmi/hooks/useConnectionType'
export * from './wagmi/hooks/useIsRestoringConnection'
export { WidgetSolanaDappModeUpdater } from './updaters/WidgetSolanaDappMode.updater'
export { WidgetStandaloneModeUpdater } from './updaters/WidgetStandaloneMode.updater'
export { WidgetSafeApp } from './updaters/WidgetSafeApp.updater'
export { wagmiConfig, reownAppKit, wagmiAdapter, wagmiStorage, setWalletTransactionGuard } from './wagmi/config'
export type { GuardedTransaction, WalletTransactionGuard } from './wagmi/walletTransactionGuard'

// Updater
export { WalletUpdater } from './wagmi/updater'

// Components
export * from './api/container/Identicon'
export * from './api/pure/JazzIcon'
export { AccountIndexSelect, type AccountIndexSelectProps } from './pure/AccountIndexSelect'

// Utils
export * from './api/utils/connection'
export * from './wagmi/utils/isEip7702EOA.utils'
export * from './wagmi/utils/isSafeConnector.utils'
export {
  isEip1193Provider,
  getPublicClient,
  getPublicClientFromEIP1193Provider,
  getPublicClientFromProvider,
} from '@cowprotocol/common-utils'

export * from './utils/getIsSafeAppIframe'
export * from './utils/connectWalletById'

// Connectors and providers
export { WalletProvider } from './api/container/WalletProvider'
export { Web3Provider } from './wagmi/Web3Provider'

// State
// TODO: this export is discussable, however it's already used outside
export * from './api/state'
export {
  walletCapabilitiesAtom,
  isAtomicBatchSupportedAtom,
  isAtomicBatchSupportedLoadableAtom,
  type WalletCapabilities,
} from './api/state/walletCapabilitiesAtom'
export * from './wagmi/state/walletMetadata.atoms'
