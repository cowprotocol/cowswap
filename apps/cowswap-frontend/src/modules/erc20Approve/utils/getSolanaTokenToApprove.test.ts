import {
  getIsToken2022,
  NATIVE_CURRENCIES,
  TOKEN_2022_TAG,
  TokenWithLogo,
  WRAPPED_NATIVE_CURRENCIES,
} from '@cowprotocol/common-const'
import { getAddressKey, SupportedChainId } from '@cowprotocol/cow-sdk'

import { getSolanaTokenToApprove } from './getSolanaTokenToApprove'

const MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'

const orderToken = new TokenWithLogo(undefined, SupportedChainId.SOLANA, MINT, 6, 'TKN', 'Token')
const taggedToken = new TokenWithLogo(undefined, SupportedChainId.SOLANA, MINT, 6, 'TKN', 'Token', [TOKEN_2022_TAG])
const taggedTokens = { [getAddressKey(MINT)]: taggedToken }

describe('getSolanaTokenToApprove', () => {
  it('recovers the Token-2022 tag from the active tokens', () => {
    expect(getIsToken2022(orderToken)).toBe(false)
    expect(getIsToken2022(getSolanaTokenToApprove(orderToken, taggedTokens, {}))).toBe(true)
  })

  it('recovers the Token-2022 tag from a disabled list', () => {
    expect(getIsToken2022(getSolanaTokenToApprove(orderToken, {}, taggedTokens))).toBe(true)
  })

  it('falls back to the given token when no list has it', () => {
    expect(getSolanaTokenToApprove(orderToken, {}, {})).toBe(orderToken)
  })

  it('approves wrapped SOL for a native sell', () => {
    const native = NATIVE_CURRENCIES[SupportedChainId.SOLANA]

    expect(getSolanaTokenToApprove(native, {}, {})).toBe(WRAPPED_NATIVE_CURRENCIES[SupportedChainId.SOLANA])
  })
})
