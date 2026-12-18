import { type ReactNode } from 'react'

import { type Token } from '@cowprotocol/currency'
import { TokenLogo } from '@cowprotocol/tokens'

import * as styledEl from './DcaPrice.styled'

export function DcaPriceToken({ token }: { token?: Token }): ReactNode {
  if (!token?.symbol) return null

  return (
    <styledEl.PriceToken>
      <span aria-hidden="true">
        <TokenLogo token={token} size={16} hideNetworkBadge />
      </span>
      {token.symbol}
    </styledEl.PriceToken>
  )
}
