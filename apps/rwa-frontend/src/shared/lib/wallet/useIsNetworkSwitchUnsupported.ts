'use client'

import { useConnection } from 'wagmi'

import { useWalletProvider } from './useWalletProvider'

const WALLET_CONNECT_TYPE = 'walletConnect'

interface WalletConnectSession {
  session?: { peer?: { metadata?: { name?: string } } }
}

export function useIsNetworkSwitchUnsupported(): boolean {
  const { connector } = useConnection()
  const provider = useWalletProvider()

  if (connector?.type !== WALLET_CONNECT_TYPE || !provider) return false

  const { session } = provider as WalletConnectSession

  return session?.peer?.metadata?.name?.toLowerCase().includes('safe') ?? false
}
