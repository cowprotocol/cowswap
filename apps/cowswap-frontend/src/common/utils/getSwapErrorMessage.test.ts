import { NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { OrderBookApiError, SupportedChainId } from '@cowprotocol/cow-sdk'

import { getSwapErrorMessage, USER_SWAP_REJECTED_ERROR } from './getSwapErrorMessage'

const insufficientFundsError = { message: 'insufficient funds for gas * price + value: address 0x123 have 1 want 2' }

const BLOCKHASH_EXPIRED_MESSAGE = 'Transaction blockhash expired. Sign a new one.'

function createOrderBookApiError(errorType: string): OrderBookApiError {
  return new OrderBookApiError({ statusText: 'Bad Request' } as Response, { errorType, description: 'API error' })
}

describe('getSwapErrorMessage', () => {
  it('uses the ETH symbol for an insufficient-funds error on mainnet', () => {
    const message = getSwapErrorMessage(insufficientFundsError as unknown as Error, SupportedChainId.MAINNET)

    expect(message).toContain(NATIVE_CURRENCIES[SupportedChainId.MAINNET].symbol)
  })

  it('uses the chain-specific native symbol for an insufficient-funds error on a non-ETH chain', () => {
    const message = getSwapErrorMessage(insufficientFundsError as unknown as Error, SupportedChainId.GNOSIS_CHAIN)

    const gnosisSymbol = NATIVE_CURRENCIES[SupportedChainId.GNOSIS_CHAIN].symbol
    expect(message).toContain(gnosisSymbol)
    expect(gnosisSymbol).not.toBe(NATIVE_CURRENCIES[SupportedChainId.MAINNET].symbol)
    expect(message).not.toContain(NATIVE_CURRENCIES[SupportedChainId.MAINNET].symbol)
  })

  it('returns USER_SWAP_REJECTED_ERROR for a rejected signature regardless of chain', () => {
    const rejectedError = { code: 4001, message: 'User rejected the request' }

    expect(getSwapErrorMessage(rejectedError as unknown as Error, SupportedChainId.MAINNET)).toBe(
      USER_SWAP_REJECTED_ERROR,
    )
    expect(getSwapErrorMessage(rejectedError as unknown as Error, SupportedChainId.GNOSIS_CHAIN)).toBe(
      USER_SWAP_REJECTED_ERROR,
    )
  })

  it('rejection takes precedence over an insufficient-funds match on the same error', () => {
    // An error that would also match the insufficient-funds heuristics, but carries the
    // standard EIP-1193 rejection code — rejection must win.
    const rejectedButAlsoInsufficientFunds = {
      code: 4001,
      message: 'insufficient funds for gas * price + value',
    }

    expect(getSwapErrorMessage(rejectedButAlsoInsufficientFunds as unknown as Error, SupportedChainId.MAINNET)).toBe(
      USER_SWAP_REJECTED_ERROR,
    )
  })

  it('falls back to the provider message for unrelated errors', () => {
    const genericError = { message: 'Something else went wrong' }

    expect(getSwapErrorMessage(genericError as unknown as Error, SupportedChainId.MAINNET)).toBe(
      'Something else went wrong',
    )
  })

  it('returns the blockhash-expired message for a BlockhashExpired order book error', () => {
    const error = createOrderBookApiError('BlockhashExpired')

    expect(getSwapErrorMessage(error, SupportedChainId.MAINNET)).toBe(BLOCKHASH_EXPIRED_MESSAGE)
  })

  it('does not treat other order book error types as blockhash expired', () => {
    const error = createOrderBookApiError('InsufficientFee')

    expect(getSwapErrorMessage(error, SupportedChainId.MAINNET)).not.toBe(BLOCKHASH_EXPIRED_MESSAGE)
  })

  it('does not treat a non-OrderBookApiError with a BlockhashExpired body as blockhash expired', () => {
    const lookalikeError = { message: 'Bad Request', body: { errorType: 'BlockhashExpired' } }

    expect(getSwapErrorMessage(lookalikeError as unknown as Error, SupportedChainId.MAINNET)).toBe('Bad Request')
  })

  it('shows the backend description for an order book error type with no copy of its own', () => {
    const error = new OrderBookApiError({ statusText: 'Bad Request' } as Response, {
      errorType: 'InvalidTransaction',
      description: 'a preparation step names a token program that does not own its mint',
    })

    expect(getSwapErrorMessage(error, SupportedChainId.MAINNET)).toBe(
      'A preparation step names a token program that does not own its mint',
    )
  })

  it('shows readable copy for an InsufficientAllowance order book error', () => {
    const error = new OrderBookApiError({ statusText: 'Bad Request' } as Response, {
      errorType: 'InsufficientAllowance',
      description:
        'the sell token account delegates too little of the sell token to the settlement state PDA once the creation runs',
    })

    expect(getSwapErrorMessage(error, SupportedChainId.MAINNET)).toBe(
      'The account needs to approve the selling token in order to trade.',
    )
  })

  it('keeps the backend description for an InsufficientBalance order book error', () => {
    const error = new OrderBookApiError({ statusText: 'Bad Request' } as Response, {
      errorType: 'InsufficientBalance',
      description: 'the sell token account holds too little of the sell token',
    })

    expect(getSwapErrorMessage(error, SupportedChainId.MAINNET)).toBe(
      'The sell token account holds too little of the sell token',
    )
  })

  // Browsers report an empty statusText over HTTP/2, which leaves the raw error stringifying
  // to a bare "Error" — the description is the only thing left to show.
  it('shows the backend description even when the response carries no status text', () => {
    const error = new OrderBookApiError({ statusText: '' } as Response, {
      errorType: 'InvalidTransaction',
      description: 'a preparation step names a token program that does not own its mint',
    })

    expect(getSwapErrorMessage(error, SupportedChainId.MAINNET)).not.toBe('Error')
  })
})
