import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

import { shortenAddress } from '@cowprotocol/common-utils'

import { GnosisSafeInfo, WalletDetails, WalletInfo } from './types'

import { getInitialChainId } from '../utils/getInitialChainId'

export const walletInfoAtom = atom<WalletInfo>({ chainId: getInitialChainId() })

export const walletDetailsAtom = atom<WalletDetails>({
  // Account details
  isSmartContractWallet: false,
  ensName: undefined,

  // Provider details
  walletName: undefined,
  icon: undefined,
  isSupportedWallet: false,

  // Feature Support
  allowsOffchainSigning: false,
  isSafeApp: false,
})

export const gnosisSafeInfoAtom = atom<GnosisSafeInfo | undefined>(undefined)
export const isKnownNotSafeAtom = atom(false)

export const walletDisplayedAddress = atom((get) => {
  const { account } = get(walletInfoAtom)
  const { ensName } = get(walletDetailsAtom)

  return ensName || (account ? shortenAddress(account) : '')
})

export const hwAccountIndexAtom = atomWithStorage<number>('hw-account-index:v1', 0)

// Tracks the number of ongoing eager-connect operations.
// A derived selector can expose a boolean for "is eager connect in progress".
export const eagerConnectPendingOpsAtom = atom(0)
export const isEagerConnectInProgressAtom = atom((get) => get(eagerConnectPendingOpsAtom) > 0)
