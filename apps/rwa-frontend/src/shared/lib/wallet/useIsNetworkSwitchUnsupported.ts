'use client'

import { type Connector, useConnection } from 'wagmi'

import { useWalletProvider } from './useWalletProvider'

const WALLET_CONNECT_TYPE = 'walletConnect'

interface WalletConnectSession {
  session?: { peer?: { metadata?: { name?: string } } }
}

export function runIfNetworkSwitchSupported(connector: Connector | undefined, run: () => void): void {
  if (connector?.type !== WALLET_CONNECT_TYPE) {
    run()
    return
  }

  connector
    .getProvider()
    .then((provider) => {
      if (!isSafeSession(provider)) run()
    })
    .catch(() => undefined)
}

export function useIsNetworkSwitchUnsupported(): boolean {
  const { connector } = useConnection()
  const provider = useWalletProvider()

  return connector?.type === WALLET_CONNECT_TYPE && isSafeSession(provider)
}

function isSafeSession(provider: unknown): boolean {
  if (!provider) return false

  const { session } = provider as WalletConnectSession

  return session?.peer?.metadata?.name?.toLowerCase().includes('safe') ?? false
}
