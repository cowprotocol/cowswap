import { useEffect, useMemo, useState } from 'react'

import { Config, useConnection, UseConnectionReturnType } from 'wagmi'

import { getCurrentChainIdFromUrl } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { UseAppKitAccountReturn } from '@reown/appkit'

import { CAIP_TO_SUPPORTED_CHAIN_ID } from '../../constants'
import { reownAppKit } from '../config'

export type AccountState = EvmOrBitcoinAccountState | SolanaAccountState

type EvmOrBitcoinAccountState = Omit<UseConnectionReturnType<Config>, 'chainId'> & {
  chainId: SupportedChainId
}

type SolanaAccountState = UseAppKitAccountReturn & {
  chainId: SupportedChainId.SOLANA
  connector?: never
}

const DISCONNECTED_ACCOUNT: UseAppKitAccountReturn = {
  allAccounts: [],
  caipAddress: undefined,
  address: undefined,
  isConnected: false,
  status: 'disconnected',
}

export function useAccountState(): AccountState {
  const [chainId, setChainId] = useState<SupportedChainId>(getCurrentChainIdFromUrl())
  const [solanaAccountState, setSolanaAccountState] = useState<UseAppKitAccountReturn | null>(null)

  const evmState = useConnection()

  useEffect(() => {
    if (!reownAppKit) return

    const subscriptions: Array<() => void> = []

    // subscribeAccount only fires on later changes, so a session restored before this mount
    // would otherwise never be reported and Solana would read as disconnected forever
    setSolanaAccountState(reownAppKit.getAccount('solana') ?? null)

    subscriptions.push(reownAppKit.subscribeAccount(setSolanaAccountState, 'solana'))

    subscriptions.push(
      reownAppKit.subscribeState((state) => {
        if (state.selectedNetworkId) {
          const supportedChainId = CAIP_TO_SUPPORTED_CHAIN_ID[state.selectedNetworkId]
          if (supportedChainId) {
            setChainId(supportedChainId)
          }
        }
      }),
    )

    return () => {
      subscriptions.forEach((s) => s())
    }
  }, [])

  return useMemo(() => {
    // An EVM wallet can stay connected while Solana is active. It is not an account on Solana,
    // so the namespace with no wallet reads as disconnected instead of borrowing the other one's.
    if (chainId === SupportedChainId.SOLANA) {
      return {
        ...(solanaAccountState ?? DISCONNECTED_ACCOUNT),
        chainId,
      }
    }
    return {
      ...evmState,
      chainId,
    }
  }, [chainId, evmState, solanaAccountState])
}
