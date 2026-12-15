import { isHash, keccak256, toHex, type Hex } from 'viem'
import type { Config } from 'wagmi'
import { getTransactionReceipt } from 'wagmi/actions'

import { getAddressKey, type SupportedChainId } from '@cowprotocol/cow-sdk'

import type { DcaReview } from '../../utils/dcaReview.utils'

const inFlight = new Set<string>()
const submitted = new Map<string, Hex>()

interface DcaPlacement {
  previousStatus(config: Config): Promise<PreviousPlacement | undefined>
  onSubmitted(hash: Hex | null): void
  release(): void
}

type PreviousPlacement = 'pending' | 'success' | { safeTxHash: Hex }

// A refreshed quote may change the minimum. It must not bypass a pending setup for this plan.
export function reserveDcaPlacement(
  chainId: SupportedChainId,
  account: string,
  order: DcaReview['order'],
  isEoa: boolean,
): DcaPlacement | undefined {
  const { sellAmount, buyAmount, receiver, numOfParts, timeInterval, startTime, span } = order
  const fields = [
    chainId,
    isEoa,
    getAddressKey(account),
    getAddressKey(receiver),
    getAddressKey(sellAmount.currency.address),
    getAddressKey(buyAmount.currency.address),
    sellAmount.quotient,
    numOfParts,
    timeInterval,
    startTime,
    span,
  ]
  const key = 'dca-setup:' + keccak256(toHex(fields.join(':')))
  if (inFlight.has(key)) return undefined
  inFlight.add(key)

  function onSubmitted(hash: Hex | null): void {
    if (hash) submitted.set(key, hash)
    else submitted.delete(key)
    try {
      if (hash) sessionStorage.setItem(key, hash)
      else sessionStorage.removeItem(key)
    } catch {
      // The in-memory guard still works in embeds that block storage.
    }
  }

  return {
    onSubmitted,
    release: () => inFlight.delete(key),
    async previousStatus(config) {
      const hash = submitted.get(key) ?? readSetupHash(key)
      if (!hash) return undefined
      // A Safe submission is a proposal, not a transaction receipt.
      if (!isEoa) return { safeTxHash: hash }

      const receipt = await getTransactionReceipt(config, { chainId, hash }).catch(() => null)
      if (!receipt) return 'pending'
      if (receipt.status === 'success') return 'success'
      onSubmitted(null)
      return undefined
    },
  }
}

function readSetupHash(key: string): Hex | undefined {
  try {
    const hash = sessionStorage.getItem(key)
    return hash && isHash(hash) ? hash : undefined
  } catch {
    return undefined
  }
}
