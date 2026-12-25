import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { useIsOnline } from '@cowprotocol/common-hooks'
import { getIsNativeToken } from '@cowprotocol/common-utils'
import { Nullish } from '@cowprotocol/cow-sdk'
import { Currency, Token } from '@cowprotocol/currency'
import { useENSAddress } from '@cowprotocol/ens'
import { useIsTradeUnsupported, useIsXstockToken, useTryFindToken } from '@cowprotocol/tokens'
import {
  isAnySafeAtom,
  isSafeWalletAtom,
  useGnosisSafeInfo,
  useIsRestoringConnection,
  useIsTxBundlingSupported,
  useWalletDetails,
  useWalletInfo,
} from '@cowprotocol/wallet'

import { useHasHookBridgeProvidersEnabled } from 'entities/bridgeProvider'
import { captchaCanQuoteAtom } from 'entities/captcha/state/captchaCanQuoteAtom'
import { captchaInteractionRequiredAtom } from 'entities/captcha/state/captchaInteractionRequiredAtom'
import { useInjectedWidgetParams, useIsWidgetParamsPending } from 'entities/injectedWidget'

import { useCurrentAccountProxy } from 'modules/accountProxy'
import { useTokensBalancesCombined } from 'modules/combinedBalances'
import {
  ApproveRequiredReason,
  useApproveState,
  useGetAmountToSignApprove,
  useIsApprovalOrPermitRequired,
} from 'modules/erc20Approve'
import { RwaTokenStatus, useRwaTokenStatus } from 'modules/rwa'
import {
  canonicalBatchScheduleQueryAtom,
  isCanonicalBatchScheduleErrorAtom,
  useDerivedTradeState,
  useGetReceiveAmountInfo,
  useIsWaitAndSaveAvailable,
  useIsWrapOrUnwrap,
  useNonEvmReceiverConfirmed,
  useTradePriceImpact,
  waitAndSaveEnabledAtom,
} from 'modules/trade'
import { useTradeQuote } from 'modules/tradeQuote'

import { useIsProviderNetworkDeprecated } from 'common/hooks/useIsProviderNetworkDeprecated'
import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'
import { TradeType } from 'common/modules/tradeNavigation'
import { featureFlagsStatusAtom } from 'common/state/featureFlagsState'
import { getBridgeIntermediateTokenAddress } from 'common/utils/getBridgeIntermediateTokenAddress'

import { useSolanaNativeShortfall } from './useSolanaNativeShortfall'
import { useTokenCustomTradeError } from './useTokenCustomTradeError'

import { TradeFormValidationCommonContext } from '../types'
import { getSwapMaximumSellAmount } from '../utils/getSwapMaximumSellAmount.utils'
import { isUnsupportedTokenInQuote } from '../utils/isUnsupportedTokenInQuote.utils'

// eslint-disable-next-line max-lines-per-function, complexity
export function useTradeFormValidationContext(): TradeFormValidationCommonContext | null {
  const { account } = useWalletInfo()
  const derivedTradeState = useDerivedTradeState()
  const tradeQuote = useTradeQuote()
  const injectedWidgetParams = useInjectedWidgetParams()
  const tradePriceImpact = useTradePriceImpact()
  const isProviderNetworkUnsupported = useIsProviderNetworkUnsupported()
  const isWidgetParamsPending = useIsWidgetParamsPending()
  const isProviderNetworkDeprecated = useIsProviderNetworkDeprecated()
  const isOnline = useIsOnline()
  const featureFlagsStatus = useAtomValue(featureFlagsStatusAtom)
  const canQuote = useAtomValue(captchaCanQuoteAtom)
  const captchaInteractionRequired = useAtomValue(captchaInteractionRequiredAtom)
  const { isLoading: isBalancesLoading, hasFirstLoad, error: balancesError } = useTokensBalancesCombined()
  const isRestoringConnection = useIsRestoringConnection()

  const { inputCurrency, outputCurrency, recipient, tradeType } = derivedTradeState || {}
  const customTokenError = useTokenCustomTradeError(inputCurrency, outputCurrency, tradeQuote.error)
  const amountToApprove = useGetAmountToSignApprove()
  const { state: approvalState } = useApproveState(amountToApprove)
  const { address: recipientEnsAddress } = useENSAddress(recipient)
  const isSwapUnsupported =
    useIsTradeUnsupported(inputCurrency, outputCurrency) ||
    isUnsupportedTokenInQuote(tradeQuote, inputCurrency, outputCurrency)
  const isInputCurrencyXstock = useIsXstockToken(getNonNativeCurrency(inputCurrency))
  const isOutputCurrencyXstock = useIsXstockToken(getNonNativeCurrency(outputCurrency))

  const isBundlingSupported = useIsTxBundlingSupported()
  const isSafeWallet = useAtomValue(isSafeWalletAtom)
  const isWrapUnwrap = useIsWrapOrUnwrap()
  const { allowsOffchainSigning, isSupportedWallet } = useWalletDetails()
  const gnosisSafeInfo = useGnosisSafeInfo()
  const hasHookBridgeProvidersEnabled = useHasHookBridgeProvidersEnabled()
  const { isLoading, data: proxyAccount } = useCurrentAccountProxy()
  const isAccountProxyLoading = hasHookBridgeProvidersEnabled ? isLoading : false
  const isProxySetupValid = hasHookBridgeProvidersEnabled ? !!proxyAccount?.isProxySetupValid : true

  const isNonEvmReceiverConfirmed = useNonEvmReceiverConfirmed()

  const isSafeReadonlyUser = gnosisSafeInfo?.isReadOnly === true

  // Temporary: keep limit-order bundles Safe-only until EIP-5792 order lifecycle tracking lands.
  const isBundlingSupportedForContext =
    tradeType === TradeType.LIMIT_ORDER ? isSafeWallet && isBundlingSupported : isBundlingSupported

  const rawApprovalReason = useIsApprovalOrPermitRequired({
    isBundlingSupportedOrEnabledForContext: isBundlingSupportedForContext,
    allowsOffchainSigning,
  }).reason

  const isAnySafe = useAtomValue(isAnySafeAtom)
  const waitAndSaveEnabled = useAtomValue(waitAndSaveEnabledAtom)
  const isNativeSellApproval = !!inputCurrency && getIsNativeToken(inputCurrency)

  // safeBundleApprovalFlow posts orders with SigningScheme.PRESIGN, so Wait & save won't work unless we do a separate approval and swap
  const isApproveRequired =
    waitAndSaveEnabled &&
    !isAnySafe &&
    !isNativeSellApproval &&
    rawApprovalReason === ApproveRequiredReason.BundleApproveRequired
      ? ApproveRequiredReason.Required
      : rawApprovalReason

  const isInsufficientBalanceOrderAllowed = tradeType === TradeType.LIMIT_ORDER

  const receiveAmountInfo = useGetReceiveAmountInfo()
  const swapMaximumSellAmount = tradeType === TradeType.SWAP ? getSwapMaximumSellAmount(receiveAmountInfo) : null

  const { token: intermediateBuyToken, toBeImported } = useTryFindToken(
    getBridgeIntermediateTokenAddress(tradeQuote.bridgeQuote),
  )

  const { status: rwaStatus } = useRwaTokenStatus({
    inputCurrency,
    outputCurrency,
  })
  const isRestrictedForCountry = rwaStatus === RwaTokenStatus.Restricted

  const solanaNativeShortfall = useSolanaNativeShortfall()
  const isWaitAndSaveAvailable = useIsWaitAndSaveAvailable()
  const isWaitAndSaveEnabled = useAtomValue(waitAndSaveEnabledAtom)
  const canonicalBatchSchedule = useAtomValue(canonicalBatchScheduleQueryAtom)
  const isCanonicalBatchScheduleError = useAtomValue(isCanonicalBatchScheduleErrorAtom)
  const isCanonicalBatchScheduleLoading =
    tradeType === TradeType.SWAP &&
    isWaitAndSaveAvailable &&
    isWaitAndSaveEnabled &&
    !isCanonicalBatchScheduleError &&
    canonicalBatchSchedule.data?.nextBatchValidTo == null

  return useMemo(() => {
    if (!derivedTradeState) return null

    return {
      account,
      isWrapUnwrap,
      isBundlingSupported,
      isSupportedWallet,
      isSwapUnsupported,
      isSafeReadonlyUser,
      recipientEnsAddress,
      approvalState,
      tradeQuote,
      isApproveRequired,
      isInsufficientBalanceOrderAllowed,
      isProviderNetworkUnsupported,
      isProviderNetworkDeprecated,
      isOnline,
      derivedTradeState,
      intermediateTokenToBeImported: !!intermediateBuyToken && toBeImported,
      isAccountProxyLoading,
      isProxySetupValid,
      customTokenError,
      isRestrictedForCountry,
      isBalancesLoading: !hasFirstLoad || isBalancesLoading,
      balancesError,
      injectedWidgetParams,
      tradePriceImpact,
      isInputCurrencyXstock,
      isOutputCurrencyXstock,
      isNonEvmReceiverConfirmed,
      isRestoringConnection,
      isCaptchaPending:
        featureFlagsStatus === 'loading' ||
        (featureFlagsStatus === 'ready' && !canQuote && !captchaInteractionRequired),
      isCaptchaRequired: featureFlagsStatus === 'ready' && !canQuote && captchaInteractionRequired,
      isWidgetParamsPending,
      isCanonicalBatchScheduleLoading,
      swapMaximumSellAmount,
      solanaNativeShortfall,
    }
  }, [
    hasFirstLoad,
    account,
    approvalState,
    customTokenError,
    derivedTradeState,
    intermediateBuyToken,
    isAccountProxyLoading,
    isApproveRequired,
    isBundlingSupported,
    isInsufficientBalanceOrderAllowed,
    isOnline,
    isProviderNetworkUnsupported,
    isWidgetParamsPending,
    isProviderNetworkDeprecated,
    isRestrictedForCountry,
    isSafeReadonlyUser,
    isSupportedWallet,
    isBalancesLoading,
    isSwapUnsupported,
    isWrapUnwrap,
    isProxySetupValid,
    isInputCurrencyXstock,
    isOutputCurrencyXstock,
    recipientEnsAddress,
    toBeImported,
    tradeQuote,
    balancesError,
    injectedWidgetParams,
    tradePriceImpact,
    isNonEvmReceiverConfirmed,
    isRestoringConnection,
    featureFlagsStatus,
    canQuote,
    captchaInteractionRequired,
    swapMaximumSellAmount,
    solanaNativeShortfall,
    isCanonicalBatchScheduleLoading,
  ])
}

function getNonNativeCurrency(currency: Nullish<Currency>): Token | null {
  if (!currency || getIsNativeToken(currency) || !('address' in currency)) {
    return null
  }

  return currency
}
