import { isRejectRequestProviderError, normalizeError } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getIsOrderBookTypedError } from 'api/cowProtocol'

import { getSwapErrorMessage } from '../../utils/getSwapErrorMessage'

export type CancellationFailureUpdate = {
  error: string | null
  isPendingSignature: false
}

/**
 * Decides what the cancellation modal should show after `triggerCancellation` throws.
 * Returns null when this request no longer owns the pending modal, so a late failure cannot reopen it or overwrite a newer one.
 */
export function resolveCancellationFailure(
  isPendingSignature: boolean,
  err: unknown,
  chainId: SupportedChainId | null | undefined,
): CancellationFailureUpdate | null {
  if (!isPendingSignature) return null

  const error = normalizeError(err)

  if (isRejectRequestProviderError(err)) {
    return { error: null, isPendingSignature: false }
  }

  return {
    error: cancellationFailureMessage(err, error.message, chainId),
    isPendingSignature: false,
  }
}

function cancellationFailureMessage(
  err: unknown,
  fallbackMessage: string,
  chainId: SupportedChainId | null | undefined,
): string {
  if (chainId == null) return fallbackMessage

  if (err instanceof Error || getIsOrderBookTypedError(err)) {
    return getSwapErrorMessage(err, chainId)
  }

  return getSwapErrorMessage(normalizeError(err), chainId)
}
