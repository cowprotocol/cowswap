import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { resolveCancellationFailure } from './resolveCancellationFailure'

import { getSwapErrorMessage } from '../../utils/getSwapErrorMessage'

describe('resolveCancellationFailure', () => {
  it('ignores a failure after the modal was dismissed', () => {
    expect(resolveCancellationFailure(false, new Error('rpc failed'), SupportedChainId.MAINNET)).toBeNull()
  })

  it('returns to the confirm step when the wallet rejects the signature', () => {
    const err = Object.assign(new Error('User rejected the request'), { code: 4001 })

    expect(resolveCancellationFailure(true, err, SupportedChainId.MAINNET)).toEqual({
      error: null,
      isPendingSignature: false,
    })
  })

  it('keeps the modal open with the swap error message', () => {
    const err = new Error('rpc failed')

    expect(resolveCancellationFailure(true, err, SupportedChainId.MAINNET)).toEqual({
      error: getSwapErrorMessage(err, SupportedChainId.MAINNET),
      isPendingSignature: false,
    })
  })

  it('uses the order-book description when the thrown value is not an Error', () => {
    const err = { body: { errorType: 'DuplicateOrder', description: 'already cancelled' } }

    expect(resolveCancellationFailure(true, err, SupportedChainId.MAINNET)).toEqual({
      error: 'Already cancelled',
      isPendingSignature: false,
    })
  })

  it('falls back to the normalized message when the chain is unknown', () => {
    expect(resolveCancellationFailure(true, 'rpc failed', null)).toEqual({
      error: 'rpc failed',
      isPendingSignature: false,
    })
  })
})
