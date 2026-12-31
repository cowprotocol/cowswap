import type { ReactNode } from 'react'

import { zeroAddress } from 'viem'

import { shortenAddress, getEtherscanLink } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { useENS } from '@cowprotocol/ens'
import { CopyButton, ExternalLink } from '@cowprotocol/ui'

import type { TwapOrderItem } from 'modules/twap'

export function useDcaRecipient(
  receiver: string | null | undefined,
  { chainId, resolvedOwner }: TwapOrderItem,
): { display?: ReactNode; recipient?: string; recipientUrl?: string } {
  const address =
    receiver && !areAddressesEqual(receiver, resolvedOwner) && !areAddressesEqual(receiver, zeroAddress)
      ? receiver
      : undefined
  const { name } = useENS(address as `0x${string}` | undefined)
  if (!address) return {}
  const label = name || shortenAddress(address)
  const url = getEtherscanLink(chainId, 'address', address)
  const display = (
    <span title={address}>
      <ExternalLink href={url}>{label}</ExternalLink>
      <span data-recipient-copy>
        {' '}
        <CopyButton value={address} iconSize={12} iconOnly />
      </span>
    </span>
  )
  return { display, recipient: label, recipientUrl: url }
}
