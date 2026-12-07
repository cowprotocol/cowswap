import { useEffect, useMemo, useState } from 'react'

import { Config, useConnection, UseConnectionReturnType } from 'wagmi'

import { getCurrentChainIdFromUrl } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { UseAppKitAccountReturn } from '@reown/appkit'

import { CAIP_TO_SUPPORTED_CHAIN_ID } from '../../constants'
import { reownAppKit } from '../config'
import { isNetworkSwitchPendingFor, subscribeNetworkSwitchSettled } from '../networkSwitchInFlight'

import type { CaipNetworkId } from '@reown/appkit-common'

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

    const applyNetwork = (caipNetworkId: CaipNetworkId | undefined): void => {
      if (!caipNetworkId) return

      const supportedChainId = CAIP_TO_SUPPORTED_CHAIN_ID[caipNetworkId]
      if (supportedChainId) {
        setChainId(supportedChainId)
      }
    }

    subscriptions.push(
      reownAppKit.subscribeState((state) => {
        // Following the chain a switch asked for before the wallet has agreed to it would move the
        // whole app — header, URL, trade state — to a chain the wallet can still refuse, and back
        // again when it does. The settled read below applies it once the wallet has answered.
        if (state.selectedNetworkId && isNetworkSwitchPendingFor(state.selectedNetworkId)) return

        applyNetwork(state.selectedNetworkId)
      }),
    )

    subscriptions.push(subscribeNetworkSwitchSettled(() => applyNetwork(reownAppKit.getCaipNetwork()?.caipNetworkId)))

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
