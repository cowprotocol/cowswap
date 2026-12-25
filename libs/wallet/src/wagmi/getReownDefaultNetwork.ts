import { VIEM_CHAINS } from '@cowprotocol/common-const'
import { EvmChains, isEvmChain, isSolanaChain } from '@cowprotocol/cow-sdk'

import { IS_SOLANA_WALLET_ENABLED } from '../constants'
import { SOLANA_NETWORK } from '../reown/solanaNetwork'
import { getInitialChainId } from '../utils/getInitialChainId'

import type { AppKitNetwork } from '@reown/appkit-common'

export function getReownDefaultNetwork(): AppKitNetwork {
  const chainId = getInitialChainId()

  if (IS_SOLANA_WALLET_ENABLED && isSolanaChain(chainId)) {
    return SOLANA_NETWORK
  }

  if (isEvmChain(chainId)) return VIEM_CHAINS[chainId]

  return VIEM_CHAINS[EvmChains.MAINNET]
}
