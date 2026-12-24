import { useAtom, useStore } from 'jotai'
import { PropsWithChildren } from 'react'

import { USDC_BASE, USDT_BASE } from '@cowprotocol/common-const'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { CurrencyAmount } from '@cowprotocol/currency'
import { useIsTxBundlingSupported, useWalletInfo } from '@cowprotocol/wallet'

import { act, renderHook, waitFor } from '@testing-library/react'
import { OrderTabId } from 'entities/routes/routes.atom'

import { PriceImpact } from 'legacy/hooks/usePriceImpact'

import { useSafeBundleFlowContext } from 'modules/limitOrders/hooks/useSafeBundleFlowContext'
import { useSolanaTradeFlowContext } from 'modules/limitOrders/hooks/useSolanaTradeFlowContext'
import { useTradeFlowContext } from 'modules/limitOrders/hooks/useTradeFlowContext'
import { safeBundleFlow } from 'modules/limitOrders/services/safeBundleFlow'
import { tradeFlow } from 'modules/limitOrders/services/tradeFlow'
import { TradeFlowContext } from 'modules/limitOrders/services/types'
import { useNavigateToOrdersTableTab, useRevealOrderInOrdersTable } from 'modules/ordersTable'
import { solanaFlow } from 'modules/tradeFlow'

import { useIsSafeApprovalBundle } from 'common/hooks/useIsSafeApprovalBundle'
import { useNeedsApproval } from 'common/hooks/useNeedsApproval'
import { TradeAmounts } from 'common/types'
import { WithModalProvider } from 'utils/withModalProvider'

import { useHandleOrderPlacement, UseHandleOrderPlacementResult } from './useHandleOrderPlacement'
import { useLimitOrdersRawState, useUpdateLimitOrdersRawState } from './useLimitOrdersRawState'

import { WithMockedWeb3 } from '../../../test-utils'
import { tradeConfirmStateAtom, TradeConfirmActions } from '../../trade'
import { defaultLimitOrdersSettings } from '../state/limitOrdersSettingsAtom'
import { partiallyFillableOverrideAtom } from '../state/partiallyFillableOverride'

jest.mock('modules/limitOrders/services/tradeFlow')
jest.mock('modules/limitOrders/services/safeBundleFlow')
jest.mock('modules/ordersTable', () => ({
  useNavigateToOrdersTableTab: jest.fn(),
  useRevealOrderInOrdersTable: jest.fn(),
  placedOrderHighlightAtom: jest.requireActual('modules/ordersTable/state/placedOrderHighlightAtom')
    .placedOrderHighlightAtom,
}))

jest.mock('modules/limitOrders/hooks/useSafeBundleFlowContext')
jest.mock('modules/limitOrders/hooks/useTradeFlowContext')
jest.mock('modules/limitOrders/hooks/useSolanaTradeFlowContext')
// Not a plain spread-actual mock: `modules/tradeFlow`'s barrel also re-exports `useHandleSwap`, whose
// import chain (ethFlow -> legacy tx hooks -> balances-and-allowances -> sdk-trading-solana) circularly
// re-imports `modules/tradeFlow` while this factory is still resolving. That reentrancy makes Jest invoke
// this factory a second time, producing a second, disconnected `solanaFlow` mock that this file's
// `beforeEach` never configures. `useHandleOrderPlacement` only consumes `solanaFlow` from this module
// (the only other in-tree consumer, `useSolanaTradeFlowContext`, is separately auto-mocked below), so we
// mock just that export instead of spreading the real barrel.
const SOLANA_FLOW_OPTIONS = { isSponsored: false }

jest.mock('modules/tradeFlow', () => ({
  solanaFlow: jest.fn(),
  useSolanaFlowOptions: () => SOLANA_FLOW_OPTIONS,
}))
jest.mock('common/hooks/useNeedsApproval')
jest.mock('common/hooks/useIsSafeApprovalBundle')
jest.mock('@cowprotocol/wallet', () => {
  const actual = jest.requireActual('@cowprotocol/wallet')
  // Created once inside the (cached) factory closure, not inline in the switch below: a fresh `jest.fn()`
  // returned on every Proxy `get` would hand `useHandleOrderPlacement`'s own `useWalletInfo()` call a
  // different, unconfigured mock instance than the one this file's `beforeEach`/tests configure via the
  // `useWalletInfo` import below - the same disconnected-mock footgun documented above for `modules/tradeFlow`.
  const useWalletInfoMock = jest.fn()
  const useIsTxBundlingSupportedMock = jest.fn()

  return new Proxy(actual, {
    get: (target, property) => {
      switch (property) {
        case 'useIsTxBundlingSupported': {
          return useIsTxBundlingSupportedMock
        }
        case 'useWalletInfo': {
          return useWalletInfoMock
        }
        default: {
          return target[property]
        }
      }
    },
  })
})

const mockTradeFlow = tradeFlow as jest.MockedFunction<typeof tradeFlow>
const mockSafeBundleFlow = safeBundleFlow as jest.MockedFunction<typeof safeBundleFlow>
const mockSolanaFlow = solanaFlow as jest.MockedFunction<typeof solanaFlow>
const mockUseNavigateToOpenOrdersTable = useNavigateToOrdersTableTab as jest.MockedFunction<
  typeof useNavigateToOrdersTableTab
>
const mockUseRevealOrderInOrdersTable = useRevealOrderInOrdersTable as jest.MockedFunction<
  typeof useRevealOrderInOrdersTable
>

const mockUseSafeBundleFlowContext = useSafeBundleFlowContext as jest.MockedFunction<typeof useSafeBundleFlowContext>
const mockUseTradeFlowContext = useTradeFlowContext as jest.MockedFunction<typeof useTradeFlowContext>
const mockUseSolanaTradeFlowContext = useSolanaTradeFlowContext as jest.MockedFunction<typeof useSolanaTradeFlowContext>
const mockUseNeedsApproval = useNeedsApproval as jest.MockedFunction<typeof useNeedsApproval>
const mockIsBundlingSupported = useIsTxBundlingSupported as jest.MockedFunction<typeof useIsTxBundlingSupported>
const mockUseIsSafeApprovalBundle = useIsSafeApprovalBundle as jest.MockedFunction<typeof useIsSafeApprovalBundle>
const mockUseWalletInfo = useWalletInfo as jest.MockedFunction<typeof useWalletInfo>

const revealOrderInOrdersTable = jest.fn().mockResolvedValue(true)
const navigateToOrdersTableTab = jest.fn()

// Reused across the Solana-branch tests below - same address the `useTransactionAdder.solana.test.tsx`
// and `useSendOnChainCancellation.test.tsx` Solana wallet mocks use.
const solanaAccount = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'

const tradeContextMock = {
  postOrderParams: {
    partiallyFillable: true,
    inputAmount: CurrencyAmount.fromRawAmount(USDC_BASE, '1'),
    outputAmount: CurrencyAmount.fromRawAmount(USDT_BASE, '1'),
    isSafeWallet: true,
  },
} as never as TradeFlowContext
const priceImpactMock: PriceImpact = {
  priceImpact: undefined,
  loading: false,
}
const recipient = '0xd8da6bf26964af9d7eed9e03e53415d37aa96045'
const tradeConfirmActions: TradeConfirmActions = {
  onSign(pendingTrade: TradeAmounts) {
    console.log('onSign', pendingTrade)
  },
  onError(error: string) {
    console.log('onError', error)
  },
  onSuccess(transactionHash: string) {
    console.log('onSuccess', transactionHash)
  },
  onDismiss() {
    console.log('onDismiss')
  },
  onOpen() {
    console.log('onOpen')
  },
  setConfirming(isConfirming: boolean) {
    console.log('isConfirming', isConfirming)
  },
  requestPermitSignature() {
    console.log('requestPermitSignature')
  },
}

// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const wrapper = ({ children }: PropsWithChildren) => {
  return (
    <WithMockedWeb3>
      <WithModalProvider>{children}</WithModalProvider>
    </WithMockedWeb3>
  )
}

describe('useHandleOrderPlacement', () => {
  beforeEach(() => {
    // This file has no global clearMocks/resetMocks config, so call history otherwise carries over
    // between tests (e.g. the first test's tradeFlow call would still show up in a later test's
    // `expect(mockTradeFlow).not.toHaveBeenCalled()`). Clear it explicitly before each test.
    mockTradeFlow.mockClear()
    mockSafeBundleFlow.mockClear()
    mockSolanaFlow.mockClear()

    mockTradeFlow.mockImplementation(() => Promise.resolve('0xOrderHash'))
    mockSafeBundleFlow.mockImplementation(() => Promise.resolve('0xOrderHash'))
    mockSolanaFlow.mockImplementation(() => Promise.resolve(true))
    mockUseSafeBundleFlowContext.mockImplementation(() => null)
    mockUseTradeFlowContext.mockImplementation(() => tradeContextMock)
    mockUseSolanaTradeFlowContext.mockImplementation(() => null)
    mockUseNeedsApproval.mockImplementation(() => false)
    mockIsBundlingSupported.mockImplementation(() => true)
    revealOrderInOrdersTable.mockClear()
    navigateToOrdersTableTab.mockClear()
    mockUseNavigateToOpenOrdersTable.mockImplementation(() => navigateToOrdersTableTab)
    mockUseRevealOrderInOrdersTable.mockImplementation(() => revealOrderInOrdersTable)
    mockUseIsSafeApprovalBundle.mockImplementation(() => false)
    // Default to an EVM chain (matches the real useWalletInfo atom's default) - the isSolana dispatch
    // gate is `isSolanaChain(chainId)`, so the Solana-branch tests below must override this to a Solana
    // chainId themselves rather than relying on solanaContext alone.
    mockUseWalletInfo.mockImplementation(() => ({ chainId: SupportedChainId.MAINNET }))
  })

  it('When a limit order placed, then the recipient value should be deleted', async () => {
    // Arrange
    renderHook(
      () => {
        const updateLimitOrdersState = useUpdateLimitOrdersRawState()

        updateLimitOrdersState({ recipient })
      },
      { wrapper },
    )

    // Assert
    const { result: limitOrdersStateResultBefore } = renderHook(() => useLimitOrdersRawState(), {
      wrapper,
    })
    expect(limitOrdersStateResultBefore.current.recipient).toBe(recipient)

    // Act
    const { result } = renderHook(
      () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
      { wrapper },
    )
    await act(async () => {
      await result.current.callback()
    })

    // Assert
    const { result: limitOrdersStateResultAfter } = renderHook(() => useLimitOrdersRawState(), {
      wrapper,
    })
    expect(limitOrdersStateResultAfter.current.recipient).toBe(null)
    expect(revealOrderInOrdersTable).toHaveBeenCalledWith('0xOrderHash', OrderTabId.OPEN)
    expect(navigateToOrdersTableTab).not.toHaveBeenCalled()
  })

  it('is not ready while the wallet bundling support is unknown', () => {
    mockIsBundlingSupported.mockImplementation(() => null)

    const { result } = renderHook(
      () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
      { wrapper },
    )

    expect(result.current.isTradeContextReady).toBe(false)
  })

  it('reports isTradeContextReady from the EVM context when not on Solana', () => {
    mockUseWalletInfo.mockImplementation(() => ({ chainId: SupportedChainId.MAINNET }))
    mockUseTradeFlowContext.mockImplementation(() => tradeContextMock)
    mockUseSolanaTradeFlowContext.mockImplementation(() => null)

    const { result } = renderHook(
      () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
      { wrapper },
    )

    expect(result.current.isTradeContextReady).toBe(true)
  })

  it('dispatches to solanaFlow, not tradeFlow, when a Solana context is present and the EVM context is null', async () => {
    // The isSolana dispatch gate reads the connected wallet's chainId - mock it to Solana here, on top of
    // the Solana context, since a real Solana connection is what makes useTradeFlowContext resolve null.
    mockUseWalletInfo.mockImplementation(() => ({ chainId: SupportedChainId.SOLANA, account: solanaAccount }))
    // On a Solana chain, useTradeFlowContext (EVM-only) always resolves null.
    mockUseTradeFlowContext.mockImplementation(() => null)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const solanaContextMock = { context: { orderKind: 'sell', chainId: 792703809 } } as any
    mockUseSolanaTradeFlowContext.mockImplementation(() => solanaContextMock)

    const { result } = renderHook(
      () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
      { wrapper },
    )

    expect(result.current.isTradeContextReady).toBe(true)

    await act(async () => {
      await result.current.callback()
    })

    expect(mockSolanaFlow).toHaveBeenCalledWith(solanaContextMock, expect.anything(), SOLANA_FLOW_OPTIONS)
    expect(mockTradeFlow).not.toHaveBeenCalled()
    expect(mockSafeBundleFlow).not.toHaveBeenCalled()
  })

  it('does not call tradeConfirmActions.onSuccess a second time after a successful Solana placement (solanaFlow already called it)', async () => {
    mockUseWalletInfo.mockImplementation(() => ({ chainId: SupportedChainId.SOLANA, account: solanaAccount }))
    mockUseTradeFlowContext.mockImplementation(() => null)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const solanaContextMock = { context: { orderKind: 'sell', chainId: 792703809 } } as any
    mockUseSolanaTradeFlowContext.mockImplementation(() => solanaContextMock)
    const onSuccessSpy = jest.fn()

    const { result } = renderHook(
      () =>
        useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, {
          ...tradeConfirmActions,
          onSuccess: onSuccessSpy,
        }),
      { wrapper },
    )

    await act(async () => {
      await result.current.callback()
    })

    expect(onSuccessSpy).not.toHaveBeenCalled()
    expect(revealOrderInOrdersTable).not.toHaveBeenCalled()
    expect(navigateToOrdersTableTab).toHaveBeenCalledWith(OrderTabId.OPEN)
  })

  it.each(['supported', 'ready'] as const)(
    'uses the correct confirmation and order tab for non-Safe status %s',
    async (status) => {
      mockUseIsSafeApprovalBundle.mockImplementation(
        (_amount, options) => status === 'supported' || options?.allowUpgrade !== false,
      )
      const context = {
        ...tradeContextMock,
        postOrderParams: { ...tradeContextMock.postOrderParams, isSafeWallet: false },
      }
      mockUseTradeFlowContext.mockReturnValue(context)
      mockUseSafeBundleFlowContext.mockReturnValue({ ...context, getValidTo: () => 1700000000 } as never)
      const { result } = renderHook(
        () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
        { wrapper },
      )
      await act(result.current.callback)
      expect(mockUseIsSafeApprovalBundle).toHaveBeenCalledWith(context.postOrderParams.inputAmount, {
        allowUpgrade: false,
      })
      expect(result.current.isSafeApprovalBundle).toBe(status === 'supported')
      if (status === 'supported') {
        expect(mockSafeBundleFlow).toHaveBeenCalled()
        expect(mockTradeFlow).not.toHaveBeenCalled()
        expect(revealOrderInOrdersTable).toHaveBeenCalledWith('0xOrderHash', OrderTabId.SIGNING)
      } else {
        expect(mockTradeFlow).toHaveBeenCalled()
        expect(mockSafeBundleFlow).not.toHaveBeenCalled()
        expect(revealOrderInOrdersTable).toHaveBeenCalledWith('0xOrderHash', OrderTabId.OPEN)
      }
    },
  )

  it('detects the approval bundle by the approval amount instead of the sell amount', () => {
    const allowance = BigInt(tradeContextMock.postOrderParams.inputAmount.quotient.toString()) + 1n
    mockUseIsSafeApprovalBundle.mockImplementation((amount) => BigInt(amount?.quotient.toString() ?? 0) > allowance)
    mockUseTradeFlowContext.mockReturnValue({ ...tradeContextMock, amountToApprove: allowance + 1n })

    const { result } = renderHook(
      () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
      { wrapper },
    )

    expect(result.current.isSafeApprovalBundle).toBe(true)
  })

  it('uses the regular permit flow instead of an approval bundle', async () => {
    mockUseIsSafeApprovalBundle.mockReturnValue(true)
    const permitTradeContext = {
      ...tradeContextMock,
      allowsOffchainSigning: true,
      permitInfo: { type: 'eip-2612', name: 'USDC', version: '2' },
    } as TradeFlowContext
    mockUseTradeFlowContext.mockImplementation(() => permitTradeContext)

    const { result } = renderHook(
      () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
      { wrapper },
    )
    await act(result.current.callback)

    expect(mockTradeFlow).toHaveBeenCalled()
    expect(mockSafeBundleFlow).not.toHaveBeenCalled()
  })

  describe('partiallyFillableOverride', () => {
    // Since the refactor in c521150a, `partiallyFillableOverrideAtom` is read and merged into
    // `postOrderParams.partiallyFillable` by `useTradeFlowContext` itself (see useTradeFlowContext.ts),
    // not by this hook / useLimitOrdersTradeCallback anymore. `useTradeFlowContext` is mocked here, so
    // these tests instead verify the piece that IS still this hook's responsibility: whatever
    // `postOrderParams` the (mocked) trade context carries reaches `tradeFlow` completely unchanged,
    // regardless of the override atom's value — proving there's no second merge happening at this layer.
    it('passes tradeContext through to tradeFlow unchanged, whatever the override atom holds', async () => {
      // Arrange
      const { result: atomResult } = renderHook(() => useAtom(partiallyFillableOverrideAtom), {
        wrapper,
      })
      // Deliberately the opposite of tradeContextMock's own `partiallyFillable: true`, and then flipped
      // again, so if this layer were still merging the atom's value in, either call would catch it.
      act(() => {
        atomResult.current[1](false)
      })

      const { result } = renderHook(
        () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
        { wrapper },
      )
      await act(async () => {
        await result.current.callback()
      })

      expect(mockTradeFlow).toHaveBeenCalledWith(tradeContextMock, expect.anything())

      act(() => {
        atomResult.current[1](undefined)
      })
      await act(async () => {
        await result.current.callback()
      })

      expect(mockTradeFlow).toHaveBeenLastCalledWith(tradeContextMock, expect.anything())
    })

    it('When order is successfully placed, then partiallyFillableOverride should be reset to undefined', async () => {
      // Arrange
      const { result: atomResult } = renderHook(() => useAtom(partiallyFillableOverrideAtom), {
        wrapper,
      })
      // Set override to true initially
      act(() => {
        atomResult.current[1](true)
      })
      expect(atomResult.current[0]).toBe(true)

      // Act
      const { result } = renderHook(
        () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
        { wrapper },
      )
      await act(async () => {
        await result.current.callback()
      })

      // Assert - override should be reset to undefined after successful placement
      await waitFor(() => {
        expect(atomResult.current[0]).toBe(undefined)
      })
    })

    it('passes safeBundleFlowContext through to safeBundleFlow unchanged, whatever the override atom holds', async () => {
      // Arrange
      // TODO: Replace any with proper type definitions
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const safeBundleContext = { getValidTo: () => 1700000000, postOrderParams: { partiallyFillable: false } } as any
      mockUseSafeBundleFlowContext.mockImplementation(() => safeBundleContext)
      mockUseIsSafeApprovalBundle.mockImplementation(() => true) // Trigger safe bundle flow

      const { result: atomResult } = renderHook(() => useAtom(partiallyFillableOverrideAtom), {
        wrapper,
      })
      // Deliberately the opposite of safeBundleContext's own `partiallyFillable: false`, so if this
      // layer were still merging the atom's value in, this would catch it.
      act(() => {
        atomResult.current[1](true)
      })

      const { result } = renderHook(
        () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
        { wrapper },
      )
      await act(async () => {
        await result.current.callback()
      })

      expect(mockSafeBundleFlow).toHaveBeenCalledWith(safeBundleContext, 1700000000, expect.anything())
    })

    it('When order fails, then partiallyFillableOverride should NOT be reset', async () => {
      // Arrange
      mockTradeFlow.mockImplementation(() => Promise.reject(new Error('Order failed')))

      const { result: atomResult } = renderHook(() => useAtom(partiallyFillableOverrideAtom), {
        wrapper,
      })
      // Set override to true initially
      act(() => {
        atomResult.current[1](true)
      })
      expect(atomResult.current[0]).toBe(true)

      // Act
      const { result } = renderHook(
        () => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions),
        { wrapper },
      )
      await act(async () => {
        await result.current.callback()
      })

      // Assert - override should remain true after failure
      expect(atomResult.current[0]).toBe(true)
    })
  })
  it('ignores an older attempt that settles after a newer order was placed from a remounted widget', async () => {
    let rejectFirstWalletRequest: () => void = () => undefined
    mockTradeFlow.mockImplementationOnce(
      () => new Promise((_resolve, reject) => (rejectFirstWalletRequest = () => reject(new Error('User rejected')))),
    )
    mockTradeFlow.mockImplementationOnce(() => new Promise(() => undefined))
    const onError = jest.spyOn(tradeConfirmActions, 'onError')

    const renderPlacement = (): ReturnType<typeof renderHook<UseHandleOrderPlacementResult, unknown>> =>
      renderHook(() => useHandleOrderPlacement(priceImpactMock, defaultLimitOrdersSettings, tradeConfirmActions), {
        wrapper,
      })
    const first = renderPlacement()
    let firstAttempt: Promise<void> = Promise.resolve()

    await act(async () => {
      firstAttempt = first.result.current.callback()
    })
    first.unmount()
    const { result: confirmState } = renderHook(() => useStore(), { wrapper })
    const previousState = confirmState.current.get(tradeConfirmStateAtom)
    confirmState.current.set(tradeConfirmStateAtom, { ...previousState, sessionId: previousState.sessionId + 1 })
    const second = renderPlacement()
    await act(async () => {
      void second.result.current.callback()
    })
    await act(async () => {
      rejectFirstWalletRequest()
      await firstAttempt
    })

    expect(onError).not.toHaveBeenCalled()
    onError.mockRestore()
  })
})
