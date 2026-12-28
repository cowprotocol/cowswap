import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { QuoteBridgeRequest } from '@cowprotocol/sdk-bridging'

import jsonStringify from 'json-stringify-deterministic'
import { Nullish } from 'types'

import type { AppDataInfo, CowHook } from 'modules/appData'

import { isSolanaQuoteAndPost } from '../types'

import type { TradeQuoteState } from '../state/tradeQuoteAtom'

/**
 * Checks if the parameters for the current quote are correct
 *
 * Quotes are only valid for a given token-pair and amount. If any of these parameter change, the fee needs to be re-fetched
 */
export function quoteUsingSameParameters(
  currentQuote: TradeQuoteState,
  nextParams: Nullish<QuoteBridgeRequest>,
  currentAppData: AppDataInfo['doc'] | undefined,
  appData: AppDataInfo['doc'] | undefined,
  hasSmartSlippage: boolean | undefined,
): boolean {
  const currentParams = currentQuote.quote?.quoteResults.tradeParameters
  if (!currentParams || !nextParams) return false

  const slippageCheck = isSameSlippage(currentQuote, nextParams, hasSmartSlippage)

  if (currentQuote.bridgeQuote) {
    const bridgeTradeParams = currentQuote.bridgeQuote.tradeParameters
    const bridgePostHook = currentQuote.bridgeQuote.bridgeCallDetails?.preAuthorizedBridgingHook?.postHook

    const { isEqual: isAppDataEqual, diff: appDataDiff } = compareAppDataWithoutQuoteData(
      removeBridgePostHook(currentAppData, bridgePostHook),
      removeBridgePostHook(appData, bridgePostHook),
    )

    const cases = [
      [isAppDataEqual, 'appData', appDataDiff],
      [currentParams.owner === nextParams.owner, 'owner'],
      [currentParams.kind === nextParams.kind, 'kind'],
      [currentParams.amount === nextParams.amount.toString(), 'amount'],
      [bridgeTradeParams.validFor === nextParams.validFor, 'validFor'],
      [bridgeTradeParams.receiver === nextParams.receiver, 'receiver'],
      [bridgeTradeParams.bridgeRecipient === nextParams.bridgeRecipient, 'bridgeRecipient'],
      // Use currentParams.slippageBps since bridgeTradeParams doesn't preserve slippageBps when auto-slippage is enabled
      [slippageCheck, 'slippageBps', currentParams.slippageBps, nextParams.swapSlippageBps],
      [isSignedSlippageWithinQuote(currentParams.slippageBps, appData), 'signedSlippageBps'],
      [areAddressesEqual(currentParams.sellToken, nextParams.sellTokenAddress), 'sellToken'],
      [bridgeTradeParams.sellTokenChainId === nextParams.sellTokenChainId, 'sellTokenChainId'],
      [areAddressesEqual(bridgeTradeParams.buyTokenAddress, nextParams.buyTokenAddress), 'buyTokenAddress'],
      [bridgeTradeParams.buyTokenChainId === nextParams.buyTokenChainId, 'buyTokenChainId'],
    ]

    const changes = cases.filter((i) => !Boolean(i[0]))

    if (changes.length) {
      console.debug('[QUOTE FETCHING] bridge quote params has changes: ', changes)
    }

    return changes.length === 0
  }

  // The SDK deducts a Solana quote's partner fee from the amounts it signs, and building the order
  // keeps those amounts, so a fee change must requote. The rest of the app data does not affect them.
  const { isEqual: isAppDataEqual, diff: appDataDiff } = isSolanaQuoteAndPost(currentQuote.quote)
    ? comparePartnerFee(currentAppData, appData)
    : compareAppDataWithoutQuoteData(currentAppData, appData)

  const cases = [
    [isAppDataEqual, 'appData', appDataDiff],
    [currentParams.owner === nextParams.owner, 'owner'],
    [currentParams.kind === nextParams.kind, 'kind'],
    [currentParams.amount === nextParams.amount.toString(), 'amount'],
    [currentParams.validFor === nextParams.validFor, 'validFor'],
    [currentParams.receiver === nextParams.receiver, 'receiver'],
    [!!currentParams.partiallyFillable === !!nextParams.partiallyFillable, 'partiallyFillable'],
    /**
     * Check slippage only if it is set in nextParams
     * Because we should refetch quote only when a user changed slippage
     * Auto-slippage should not trigger quote refetching
     * See how slippageBps is defined in `useQuoteParams()`
     */
    [slippageCheck, 'slippageBps', currentParams.slippageBps, nextParams.swapSlippageBps],
    [areAddressesEqual(currentParams.sellToken, nextParams.sellTokenAddress), 'sellToken'],
    [areAddressesEqual(currentParams.buyToken, nextParams.buyTokenAddress), 'buyToken'],
  ]

  const changes = cases.filter((i) => !Boolean(i[0]))

  if (changes.length) {
    console.debug('[QUOTE FETCHING] swap quote params has changes: ', changes)
  }

  return changes.length === 0
}

function areHooksEqual(hookA: CowHook | undefined, hookB: CowHook | undefined): boolean {
  return hookA?.callData === hookB?.callData && hookA?.gasLimit === hookB?.gasLimit && hookA?.target === hookB?.target
}

/**
 * Compares appData without taking into account the `quote` metadata
 */
function compareAppDataWithoutQuoteData(
  a: AppDataInfo['doc'] | undefined,
  b: AppDataInfo['doc'] | undefined,
): { isEqual: boolean; diff?: string[] } {
  if (a === b) return { isEqual: true }

  if (!a || !b) {
    return { isEqual: a === b }
  }

  const aMetaData = removeQuoteMetadata(a)
  const bMetaData = removeQuoteMetadata(b)

  return { isEqual: aMetaData === bMetaData, diff: [aMetaData, bMetaData] }
}

function comparePartnerFee(
  a: AppDataInfo['doc'] | undefined,
  b: AppDataInfo['doc'] | undefined,
): { isEqual: boolean; diff?: string[] } {
  const aFee = jsonStringify(a?.metadata.partnerFee ?? null)
  const bFee = jsonStringify(b?.metadata.partnerFee ?? null)

  return { isEqual: aFee === bFee, diff: [aFee, bFee] }
}

/**
 * Compares slippage values only if they are set in both current and next params
 *
 */
function compareSlippage(currentSlippage: number | undefined, nextSlippage: number | undefined): boolean {
  return !nextSlippage || !currentSlippage || currentSlippage === nextSlippage
}

// Do not compare slippage if the request contains smart slippage.
// A Solana quote signs the slippage it was fetched with (its own suggestion when none was passed),
// so switching between an explicit and an omitted slippage must requote.
function isSameSlippage(
  currentQuote: TradeQuoteState,
  nextParams: QuoteBridgeRequest,
  hasSmartSlippage: boolean | undefined,
): boolean {
  const currentSlippageBps = currentQuote.quote?.quoteResults.tradeParameters.slippageBps

  if (isSolanaQuoteAndPost(currentQuote.quote)) return currentSlippageBps === nextParams.swapSlippageBps

  return !!hasSmartSlippage || compareSlippage(currentSlippageBps, nextParams.swapSlippageBps)
}

// The SDK signs the bridge hook with the quote's slippage, so the order must not allow more
function isSignedSlippageWithinQuote(
  quoteSlippageBps: number | undefined,
  appData: AppDataInfo['doc'] | undefined,
): boolean {
  return (appData?.metadata.quote?.slippageBips ?? 0) <= (quoteSlippageBps ?? 0)
}

function readEnableWaitForCow(metadata: AppDataInfo['doc']['metadata']): boolean | undefined {
  if (!('enableWaitForCow' in metadata)) return undefined

  const value = (metadata as { enableWaitForCow?: unknown }).enableWaitForCow
  return typeof value === 'boolean' ? value : undefined
}

function removeBridgePostHook(
  appData: AppDataInfo['doc'] | undefined,
  postHook: CowHook | undefined,
): AppDataInfo['doc'] | undefined {
  if (!appData) return appData

  const copy = { ...appData }

  if (copy.metadata.hooks?.post) {
    copy.metadata.hooks.post = copy.metadata.hooks.post.filter((hook) => !areHooksEqual(hook, postHook))

    if (!copy.metadata.hooks.post.length) {
      copy.metadata.hooks.post = undefined
    }

    if (!copy.metadata.hooks.pre?.length) {
      copy.metadata.hooks.pre = undefined
    }
  }

  if (copy.metadata.hooks && !copy.metadata.hooks.post && !copy.metadata.hooks.pre) {
    copy.metadata.hooks = undefined
  }

  return copy
}

/**
 * If appData is set and is valid, remove `quote` metadata from it
 */
function removeQuoteMetadata(appData: AppDataInfo['doc']): string {
  const { metadata: fullMetadata, ...rest } = appData
  const { partnerFee, hooks, referrer, replacedOrder, orderClass } = fullMetadata

  const obj = {
    ...rest,
    metadata: {
      orderClass: orderClass ?? undefined,
      partnerFee: partnerFee ?? undefined,
      hooks: hooks ?? undefined,
      referrer: referrer ?? undefined,
      replacedOrder: replacedOrder ?? undefined,
      enableWaitForCow: readEnableWaitForCow(fullMetadata),
    },
  }
  return jsonStringify(obj)
}
