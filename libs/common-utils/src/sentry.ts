import * as Sentry from '@sentry/browser'

export enum ERROR_TYPES {
  ON_SWAP = 'onSwap',
  ON_APPROVE = 'onApprove',
}

export enum SentryTag {
  DISCONNECTED = 'DISCONNECTED',
  UNKNOWN = 'UNKNOWN',
}

// Both optional: flows can fail before the quote or the order exists.
interface OrderSentryParams {
  orderUid?: string
  quoteId?: number | string | null
}

export function captureError(
  error: Error,
  errorType?: ERROR_TYPES,
  params?: Record<string, unknown>,
  extraTags?: Record<string, string>,
  /**
   * Replaces Sentry's default stacktrace grouping. Needed when the same failure reaches us with a
   * different message and stack every time (third-party SDKs, wallets), which otherwise splits one
   * problem across dozens of issues and leaves nothing to threshold an alert on.
   */
  fingerprint?: string[],
): void {
  const tags = {
    captureType: 'manual',
    ...(errorType ? { errorType } : undefined),
    ...extraTags,
  }

  Sentry.captureException(error, {
    tags,
    contexts: {
      params,
    },
    ...(fingerprint ? { fingerprint } : undefined),
  })
}

export function getOrderSentryTags(
  { orderUid, quoteId }: OrderSentryParams,
  extra?: Record<string, string>,
): Record<string, string> {
  return {
    ...extra,
    ...(orderUid ? { orderUid } : undefined),
    ...(quoteId != null ? { quoteId: String(quoteId) } : undefined),
  }
}
reportPermitWithDefaultSigner

export function reportPermitWithDefaultSigner(params: object): void {
  // report this to sentry if we ever use the default signer in the permit
  Sentry.captureException('User signed the permit using PERMIT_SIGNER instead of their account', {
    tags: { errorType: 'permitWithDefaultSigner' },
    contexts: { params: params as Record<string, unknown> },
  })
}

export function reportPlaceOrderWithExpiredQuote(params: object): void {
  Sentry.captureException('Attempt to place order with expired quote', {
    tags: { errorType: 'placeOrderWithExpiredQuote' },
    contexts: { params: params as Record<string, unknown> },
  })
}
