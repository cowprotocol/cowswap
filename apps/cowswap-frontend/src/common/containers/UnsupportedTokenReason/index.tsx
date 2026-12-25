import { ReactNode } from 'react'

import { MessageDescriptor } from '@lingui/core'

import { bpsToPercent, formatPercent } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { Token } from '@cowprotocol/currency'

import { msg } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'

import { useSolanaTransferFeeBps } from 'common/hooks/useSolanaTransferFeeBps'

const KNOWN_REASONS = new Map<string, MessageDescriptor>([
  ['token is deny listed', msg({ message: '{symbol} is unsupported: the token is on the denylist.' })],
  [
    'not a mint of the SPL Token or Token-2022 program',
    msg({
      message: '{symbol} is unsupported: not a mint of the SPL Token or Token-2022 program',
    }),
  ],
  ['Token-2022 transfer fee', msg({ message: '{symbol} is unsupported: Token-2022 transfer fee' })],
  ['Token-2022 transfer hook program', msg({ message: '{symbol} is unsupported: Token-2022 transfer hook program' })],
  ['Token-2022 mint is paused', msg({ message: '{symbol} is unsupported: Token-2022 mint is paused' })],
  [
    'Token-2022 non-transferable extension',
    msg({
      message: '{symbol} is unsupported: Token-2022 non-transferable extension',
    }),
  ],
  ['new token accounts start frozen', msg({ message: '{symbol} is unsupported: new token accounts start frozen' })],
])

interface UnsupportedTokenReasonProps {
  chainId: SupportedChainId
  token: Token
  reason: string | undefined
}

export function UnsupportedTokenReason({ chainId, token, reason }: UnsupportedTokenReasonProps): ReactNode {
  const { i18n } = useLingui()
  const transferFeeBps = useSolanaTransferFeeBps(chainId, token.address)
  const symbol = token.symbol

  if (transferFeeBps) {
    const feePercent = formatPercent(bpsToPercent(transferFeeBps))

    return (
      <Trans>
        {symbol} charges a {feePercent}% fee on every transfer, which CoW Protocol does not support.
      </Trans>
    )
  }

  const knownReason = reason ? KNOWN_REASONS.get(reason) : undefined

  if (knownReason) {
    const message = { ...knownReason, values: { symbol } }

    return i18n._(message)
  }

  if (reason) {
    return (
      <Trans>
        {symbol} is unsupported: {reason}
      </Trans>
    )
  }

  return null
}
