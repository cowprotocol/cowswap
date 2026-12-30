import { memo, type ReactNode } from 'react'

import { type Token } from '@cowprotocol/currency'
import { TokenLogo } from '@cowprotocol/tokens'

import * as styledEl from './styles'

interface DcaPriceTokenProps {
  token?: Token
}

export const DcaPriceToken = memo(function DcaPriceToken(props: DcaPriceTokenProps): ReactNode {
  const { token } = props
  if (!token?.symbol) return null

  return (
    <styledEl.PriceToken>
      <span aria-hidden="true">
        <TokenLogo token={token} size={16} hideNetworkBadge />
      </span>
      {token.symbol}
    </styledEl.PriceToken>
  )
})
