import { BaseError } from 'viem'

import { isRejectRequestProviderError } from '@cowprotocol/common-utils'

import { t } from '@lingui/core/macro'

import { RestrictedAddressError } from 'modules/restrictedAddresses'

import { DcaSetupError } from './dcaSetupError'

const MAX_ERROR_DEPTH = 8

export function getErrorMessage(error: unknown, isDca = false, approving = false): string {
  const restrictedAddressError = findRestrictedAddressError(error)
  if (restrictedAddressError) return restrictedAddressError.shortMessage
  if (isDca) return getDcaErrorMessage(error, approving)
  if (isUserRejectionError(error)) return t`User rejected transaction`

  const flat = collectErrorMessages(error)
  return (
    getInvalidArgumentError(flat) ||
    getWalletRequestExpiredMessage(flat) ||
    flat ||
    t`Something went wrong creating your order`
  )
}

function collectErrorMessageFromObject(error: object): string {
  return 'message' in error ? String((error as { message: unknown }).message) : ''
}

/**
 * Flattens `Error` + nested `cause` messages (viem / WalletConnect often nest "Request expired" here).
 */
function collectErrorMessages(error: unknown, depth = 0): string {
  if (depth > MAX_ERROR_DEPTH) {
    return ''
  }
  if (error === null || error === undefined) {
    return ''
  }
  if (typeof error === 'string') {
    return error
  }
  if (error instanceof Error) {
    const nested = 'cause' in error && error.cause !== undefined ? collectErrorMessages(error.cause, depth + 1) : ''
    return [error.message, nested].filter(Boolean).join(' ')
  }
  if (typeof error === 'object') {
    return collectErrorMessageFromObject(error)
  }
  return ''
}

function findRestrictedAddressError(error: unknown): RestrictedAddressError | undefined {
  if (!(error instanceof BaseError)) return undefined

  const found = error.walk((e) => e instanceof RestrictedAddressError)

  return found instanceof RestrictedAddressError ? found : undefined
}

function getDcaErrorMessage(error: unknown, approving: boolean): string {
  if (isUserRejectionError(error)) {
    return approving
      ? t`You rejected the approval. Review the spending limit and try again.`
      : t`You rejected DCA setup. Review the plan and try again.`
  }
  if (approving) return t`Token approval failed. Check your wallet and retry approval before setting up DCA.`
  if (error instanceof DcaSetupError) return error.message
  return t`DCA setup failed. Look for your plan in Orders before you try again.`
}

function getInvalidArgumentError(flatMessage: string): string | undefined {
  if (flatMessage.includes('INVALID_ARGUMENT')) {
    const matches = flatMessage.match(/argument="([^"]+)"/)
    const invalidArgument = matches?.length ? matches[1] : ''

    if (invalidArgument) {
      return t`Invalid argument "${invalidArgument}" provided`
    }
  }
  return undefined
}

function getWalletRequestExpiredMessage(flatMessage: string): string | undefined {
  const lower = flatMessage.toLowerCase()
  if (lower.includes('request expired')) {
    return t`The wallet request timed out. Please try again and complete signing in your wallet before the session expires.`
  }
  return undefined
}

function isUserRejectionError(error: unknown, depth = 0): boolean {
  if (depth > MAX_ERROR_DEPTH || error === null || error === undefined) {
    return false
  }
  if (isRejectRequestProviderError(error)) {
    return true
  }
  if (error instanceof Error && 'cause' in error && error.cause !== undefined) {
    return isUserRejectionError(error.cause, depth + 1)
  }
  return false
}
