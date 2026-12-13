import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useEffect, useLayoutEffect } from 'react'

import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { isSolanaChain } from '@cowprotocol/cow-sdk'
import { isAnySafeAtom, isEoaAtom, useWalletDetails, useWalletInfo } from '@cowprotocol/wallet'

import { useInjectedWidgetParams } from 'entities/injectedWidget'

import { useIsProviderNetworkDeprecated } from 'common/hooks/useIsProviderNetworkDeprecated'

import { useIsCurrentTradeBridging } from './useIsCurrentTradeBridging'

import { isWaitAndSaveAvailableAtom, waitAndSaveEnabledAtom } from '../state/waitAndSaveEnabledAtom'

/**
 * Whether Wait & Save may be offered: feature flag on, not Solana, not a deprecated network,
 * not a bridge trade, not hidden by the widget host, and not a Safe wallet.
 *
 * Bridge orders are excluded because the batch wait is uncertain and bridge providers
 * require timely fund delivery. Wallets that post `SigningScheme.PRESIGN` stay excluded,
 * including Safe. MetaMask smart accounts stay eligible because they sign off-chain.
 * A disconnected wallet stays eligible. `allowsOffchainSigning` defaults to false before connect, and that
 * default hides Wait & Save only once an account is connected. A connected account whose type lookup
 * is still running stays eligible so the row can show its loading state; the toggle stays off until it settles.
 */
export function useIsWaitAndSaveAccountTypePending(): boolean {
  const { account } = useWalletInfo()
  const isEoa = useAtomValue(isEoaAtom)

  // The in-flight lookup reports `isSmartContractWallet === false`, which turns `allowsOffchainSigning` on.
  return Boolean(account) && isEoa === null
}

export function useIsWaitAndSaveAvailable(): boolean {
  const { chainId } = useWalletInfo()
  const { isWaitForCowsEnabled } = useFeatureFlags()
  const { hideWaitAndSave } = useInjectedWidgetParams()
  const isProviderNetworkDeprecated = useIsProviderNetworkDeprecated()
  const isBridging = useIsCurrentTradeBridging()
  const isAnySafe = useAtomValue(isAnySafeAtom)
  const isAccountTypePending = useIsWaitAndSaveAccountTypePending()
  const willPostPresign = useWillPostPresign(isAnySafe)
  const setIsAvailable = useSetAtom(isWaitAndSaveAvailableAtom)
  const [isEnabled, setEnabled] = useAtom(waitAndSaveEnabledAtom)

  const isAvailable = Boolean(
    isWaitForCowsEnabled &&
      !hideWaitAndSave &&
      !isSolanaChain(chainId) &&
      !isProviderNetworkDeprecated &&
      !isBridging &&
      !isAnySafe &&
      !willPostPresign,
  )

  useLayoutEffect(() => {
    setIsAvailable(isAvailable)
  }, [isAvailable, setIsAvailable])

  useEffect(() => {
    if ((!isAvailable || isAccountTypePending) && isEnabled) {
      setEnabled(false)
    }
  }, [isAccountTypePending, isAvailable, isEnabled, setEnabled])

  return isAvailable
}

/** Whether Wait & Save should stay hidden because this wallet posts a presign. */
function useWillPostPresign(isAnySafe: boolean): boolean {
  const { account } = useWalletInfo()
  const { allowsOffchainSigning } = useWalletDetails()

  if (isAnySafe) return true

  // `allowsOffchainSigning` is false before connect, so a missing account must not hide Wait & Save.
  if (account && !allowsOffchainSigning) return true

  return false
}
