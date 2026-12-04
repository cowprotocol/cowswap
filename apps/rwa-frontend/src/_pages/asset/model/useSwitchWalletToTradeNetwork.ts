import { useEffect, useRef } from 'react'

import { useQueryClient } from '@tanstack/react-query'
import { useConnection, useSwitchChain } from 'wagmi'

import { runIfNetworkSwitchSupported } from '@/shared/lib/wallet'

/** wagmi's `useSwitchChain` mutation key, shared by every switch request on the page */
export const SWITCH_CHAIN_MUTATION_KEY = ['switchChain']

/**
 * Asks a wallet connected on another network than `tradeChainId` to switch to it, once per asset page, when it first
 * reads as connected there. The widget only loads on the trade network, so a rejected switch leaves the switch prompt.
 * It waits for the page's other effects and leaves the wallet alone when one of them already asked for a switch.
 * A Safe over WalletConnect is never asked: the switch prompt tells the user to switch it.
 */
export function useSwitchWalletToTradeNetwork(ticker: string, tradeChainId: number | undefined): void {
  const { status, chainId: walletChainId, connector } = useConnection()
  const { mutate: switchChain } = useSwitchChain()
  const queryClient = useQueryClient()
  const checkedTickerRef = useRef<string | null>(null)

  useEffect(() => {
    if (status !== 'connected' || !tradeChainId || checkedTickerRef.current === ticker) return

    let isCancelled = false

    queueMicrotask(() => {
      if (isCancelled || checkedTickerRef.current === ticker) return

      checkedTickerRef.current = ticker

      if (walletChainId === tradeChainId) return

      runIfNetworkSwitchSupported(connector, () => {
        if (queryClient.isMutating({ mutationKey: SWITCH_CHAIN_MUTATION_KEY }) > 0) return

        switchChain({ chainId: tradeChainId })
      })
    })

    return () => {
      isCancelled = true
    }
  }, [ticker, tradeChainId, status, walletChainId, connector, switchChain, queryClient])
}
