import { useMemo } from 'react'

import type { SolanaProvider } from '@cowprotocol/widget-lib'

import { useAppKitAccount, useAppKitProvider } from '@reown/appkit/react'
import { useDisconnect } from '@reown/appkit-controllers/react'
import { VersionedTransaction } from '@solana/web3.js'

import { reownAppKit } from '../wagmiConfig'

import type { Provider as AppKitSolanaProvider } from '@reown/appkit-adapter-solana/react'

export interface HostSolanaWallet {
  address: string | null
  solanaProvider: SolanaProvider | undefined
}

const DISCONNECTED: HostSolanaWallet = { address: null, solanaProvider: undefined }

/**
 * Shapes the host's AppKit wallet as the `solanaProvider` the widget borrows. Exported so the
 * transaction round trip can be exercised without a DOM: @solana/web3.js rejects jsdom's `Buffer`,
 * which comes from another realm and so fails `instanceof Uint8Array`.
 */
export function toSolanaProvider(provider: AppKitSolanaProvider, address: string): SolanaProvider {
  return {
    connect: () => Promise.resolve([address]),
    disconnect: () => provider.disconnect(),
    signTransactions: async (transactionsBase64) => {
      const signed = await provider.signAllTransactions(transactionsBase64.map(decodeTransaction))

      return signed.map(encodeTransaction)
    },
  }
}

/**
 * The Solana wallet this page has connected, shaped as the widget's `solanaProvider`.
 *
 * Mirrors what a dapp-mode partner does: dapp mode means the host owns the wallet, so the widget
 * cannot sign Solana transactions itself and signs through this object over the iframe transport.
 */
export function useHostSolanaWallet(): HostSolanaWallet {
  const { address } = useAppKitAccount({ namespace: 'solana' })
  const { walletProvider } = useAppKitProvider<AppKitSolanaProvider>('solana')

  // The widget reloads its iframe whenever this object's identity changes, so it must stay stable
  // for as long as the underlying wallet does.
  return useMemo(() => {
    if (!walletProvider || !address) return DISCONNECTED

    return { address, solanaProvider: toSolanaProvider(walletProvider, address) }
  }, [walletProvider, address])
}

export function useHostSolanaWalletControls(): {
  openConnectModal: () => void
  disconnect: () => Promise<void>
} {
  const { disconnect } = useDisconnect()

  return useMemo(
    () => ({
      openConnectModal: () => void reownAppKit.open({ view: 'Connect', namespace: 'solana' }),
      disconnect: () => disconnect({ namespace: 'solana' }),
    }),
    [disconnect],
  )
}

/**
 * Deliberately the versioned reader for both wire formats, not `Transaction.from`: every Solana
 * order the app builds is a v0 transaction, and the legacy parser throws outright on the version
 * prefix its message carries. `VersionedMessage.deserialize` dispatches on that prefix, so a
 * legacy transaction still round-trips byte for byte.
 */
function decodeTransaction(transactionBase64: string): VersionedTransaction {
  return VersionedTransaction.deserialize(Buffer.from(transactionBase64, 'base64'))
}

function encodeTransaction(transaction: VersionedTransaction): string {
  // No signature check here, which is what this path needs: the sponsor's slot stays empty until
  // the back end fills it, and verifying would reject a transaction the user has correctly signed.
  return Buffer.from(transaction.serialize()).toString('base64')
}
