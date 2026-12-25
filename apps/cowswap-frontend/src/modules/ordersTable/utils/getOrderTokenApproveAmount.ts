import { maxUint256 } from 'viem'

import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { CurrencyAmount, Token } from '@cowprotocol/currency'

interface OrderTokenApproveAmountParams {
  token: Token
  sellAmount: string | undefined
  isInfiniteApproveDisabled: boolean
}

export function getOrderTokenApproveAmount({
  token,
  sellAmount,
  isInfiniteApproveDisabled,
}: OrderTokenApproveAmountParams): CurrencyAmount<Token> {
  const isExactAmountRequired = isInfiniteApproveDisabled && isSolanaChain(token.chainId)

  return CurrencyAmount.fromRawAmount(
    token,
    isExactAmountRequired && sellAmount !== undefined ? sellAmount : maxUint256.toString(),
  )
}
