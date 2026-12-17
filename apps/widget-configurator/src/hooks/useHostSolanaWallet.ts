import { useMemo } from 'react'

import type { SolanaProvider } from '@cowprotocol/widget-lib'

import { useAppKitAccount, useAppKitProvider } from '@reown/appkit/react'
import { VersionedTransaction } from '@solana/web3.js'

import type { Provider as AppKitSolanaProvider } from '@reown/appkit-adapter-solana/react'

export interface HostSolanaWallet {
  address: string | null
  solanaProvider: SolanaProvider | undefined
}

const DISCONNECTED: HostSolanaWallet = { address: null, solanaProvider: undefined }

/**
 * Exported so the round trip can be exercised without a DOM: @solana/web3.js rejects jsdom's
 * `Buffer`, which comes from another realm and fails `instanceof Uint8Array`.
 */
export function toSolanaProvider(provider: AppKitSolanaProvider, address: string): SolanaProvider {
  return {
    connect: () => Promise.resolve([address]),
    disconnect: () => provider.disconnect(),
    signTransactions: async (transactionsBase64, requestedAddress) => {
      // The connected account can change while a request crosses the transport, and this provider
      // signs with whichever one it holds — so refuse rather than return bytes for another signer.
      if (requestedAddress !== address) {
        throw new Error(`The host wallet can no longer sign for ${requestedAddress}.`)
      }

      const signed = await provider.signAllTransactions(transactionsBase64.map(decodeTransaction))

      return signed.map(encodeTransaction)
    },
  }
}

/**
 * The page's Solana wallet, shaped as the widget's `solanaProvider` — the host owns it, and the
 * widget signs through this over the iframe transport. What a dapp-mode partner does.
 */
export function useHostSolanaWallet(): HostSolanaWallet {
  const { address } = useAppKitAccount({ namespace: 'solana' })
  const { walletProvider } = useAppKitProvider<AppKitSolanaProvider>('solana')

  // The widget reloads its iframe on every identity change here, so this has to stay stable.
  return useMemo(() => {
    if (!walletProvider || !address) return DISCONNECTED

    return { address, solanaProvider: toSolanaProvider(walletProvider, address) }
  }, [walletProvider, address])
}

/**
 * The versioned reader for both wire formats, not `Transaction.from`: the legacy parser throws on a
 * v0 version prefix, while this one dispatches on it and still round-trips a legacy transaction.
 */
function decodeTransaction(transactionBase64: string): VersionedTransaction {
  return VersionedTransaction.deserialize(Buffer.from(transactionBase64, 'base64'))
}

function encodeTransaction(transaction: VersionedTransaction): string {
  // No signature check here, which is what this path needs: the sponsor's slot stays empty until
  // the back end fills it, and verifying would reject a transaction the user has correctly signed.
  return Buffer.from(transaction.serialize()).toString('base64')
}
