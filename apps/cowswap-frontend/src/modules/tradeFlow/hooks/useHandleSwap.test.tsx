import { getDefaultStore, useSetAtom } from 'jotai'
import type { ReactElement } from 'react'

import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import { useCountdown } from '@cowprotocol/common-hooks'

import { act, fireEvent, render, renderHook } from '@testing-library/react'
import { ThemeProvider } from 'styled-components/macro'
import { getCowswapTheme } from 'theme'

import { ethFlow, useEthFlowContext } from 'modules/ethFlow'
import { callWidgetHook } from 'modules/injectedWidget'
import {
  setConfirmingTradeConfirmAtom,
  signedOrderValidToAtom,
  tradeConfirmStateAtom,
  useTradeConfirmState,
} from 'modules/trade'
import { RowDeadline } from 'modules/tradeWidgetAddons/containers/RowDeadline'

import { TradeAmounts } from 'common/types'

import { useHandleSwap } from './useHandleSwap'
import { useTradeFlowContext } from './useTradeFlowContext'
import { useTradeFlowType } from './useTradeFlowType'

import { swapFlow } from '../services/swapFlow'
import { FlowType } from '../types/TradeFlowContext'

jest.mock('wagmi', () => ({ useConfig: jest.fn() }))
jest.mock('@cowprotocol/common-hooks', () => ({
  ...jest.requireActual('@cowprotocol/common-hooks'),
  useFeatureFlags: () => ({}),
  useCountdown: jest.fn(),
  useLocalTimeOffset: () => 0,
}))
jest.mock('modules/ethFlow', () => ({ ethFlow: jest.fn(), useEthFlowContext: jest.fn() }))
jest.mock('modules/injectedWidget', () => ({
  buildTradeWidgetHookPayload: jest.fn(),
  callWidgetHook: jest.fn(),
}))
jest.mock('modules/appData', () => ({
  useWaitAndSaveBatchData: () => ({ nextBatch: 1_700_000_000, nextBatchValidTo: 1_700_000_100 }),
}))
jest.mock('modules/tradeQuote', () => jest.requireActual('modules/tradeQuote/utils/quoteDeadline'))
jest.mock('modules/trade', () => ({
  ...jest.requireActual('modules/trade/state/tradeConfirmStateAtom'),
  ...jest.requireActual('modules/trade/state/signedOrderValidToAtom'),
  ...jest.requireActual('modules/trade/hooks/useTradeConfirmState'),
  ...jest.requireActual('modules/trade/hooks/useFreezeWhileConfirming'),
  logTradeFlow: jest.fn(),
  useDerivedTradeState: jest.fn(),
  useTradeFlowAnalytics: jest.fn(),
  useTradePriceImpact: jest.fn(),
  useWalletAcceptsForeignFeePayer: () => true,
  useIsEoaEthFlow: () => true,
  useIsWrapOrUnwrap: () => false,
}))
jest.mock('common/hooks/useConfirmPriceImpactWithoutFee', () => ({
  useConfirmPriceImpactWithoutFee: () => ({ confirmPriceImpactWithoutFee: jest.fn() }),
}))
jest.mock('common/utils/getAreBridgeCurrencies', () => ({ getAreBridgeCurrencies: () => false }))
jest.mock('./useSafeBundleFlowContext', () => ({ useSafeBundleFlowContext: jest.fn() }))
jest.mock('./useSolanaTradeFlowContext', () => ({ useSolanaTradeFlowContext: jest.fn() }))
jest.mock('./useTradeFlowContext', () => ({ useTradeFlowContext: jest.fn() }))
jest.mock('./useTradeFlowType', () => ({ useTradeFlowType: jest.fn() }))
jest.mock('../services/safeBundleFlow', () => ({ safeBundleApprovalFlow: jest.fn(), safeBundleEthFlow: jest.fn() }))
jest.mock('../services/solanaFlow', () => ({ solanaFlow: jest.fn() }))
jest.mock('../services/swapFlow', () => ({ swapFlow: jest.fn() }))
jest.mock('lib/hooks/useNativeCurrency', () => ({ __esModule: true, default: () => ({ symbol: 'ETH' }) }))

const mockSwapFlow = swapFlow as jest.MockedFunction<typeof swapFlow>
const useCountdownMock = jest.mocked(useCountdown)
const store = getDefaultStore()

function setModalOpen(isOpen: boolean): void {
  const state = store.get(tradeConfirmStateAtom)
  store.set(tradeConfirmStateAtom, { ...state, isOpen, sessionId: state.sessionId + 1 })
}

const tradeFlowContext = {
  context: { inputAmount: { currency: {} }, outputAmount: { currency: {} } },
  tradeFlowAnalyticsContext: {},
  orderParams: {},
  tradeConfirmActions: {
    onSign: jest.fn(),
    onError: jest.fn(),
    onSuccess: jest.fn(),
    requestPermitSignature: jest.fn(),
  },
}

const widgetActions = {
  onUserInput: jest.fn(),
  onChangeRecipient: jest.fn(),
  onCurrencySelection: jest.fn(),
  onSwitchTokens: jest.fn(),
}

function ConfirmHarness(): ReactElement {
  const { callback } = useHandleSwap({ deadline: 1_800 }, widgetActions)
  const { sessionId } = useTradeConfirmState()
  const setConfirming = useSetAtom(setConfirmingTradeConfirmAtom)

  return (
    <I18nProvider i18n={i18n}>
      <ThemeProvider theme={getCowswapTheme(false)}>
        <RowDeadline deadline={1_800} />
        <button
          onClick={() => {
            setConfirming({ isConfirming: true, sessionId })
            return callback()
          }}
        >
          Confirm
        </button>
      </ThemeProvider>
    </I18nProvider>
  )
}

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function renderUseHandleSwap() {
  return renderHook(() => useHandleSwap({ deadline: 0 }, widgetActions))
}

describe('useHandleSwap', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    store.set(signedOrderValidToAtom, undefined)
    ;(useTradeFlowContext as jest.Mock).mockReturnValue(tradeFlowContext)
    ;(useTradeFlowType as jest.Mock).mockReturnValue(FlowType.REGULAR)
    ;(callWidgetHook as jest.Mock).mockResolvedValue(true)
    setModalOpen(false)
    setModalOpen(true)
    mockSwapFlow.mockReturnValue(new Promise(() => undefined))
  })

  it('publishes orderParams.validTo for the confirm countdown and clears it on unmount', () => {
    const context = {
      ...tradeFlowContext,
      orderParams: { validTo: 1_700_000_900 },
    }
    ;(useTradeFlowContext as jest.Mock).mockReturnValue(context)

    const { unmount } = renderUseHandleSwap()

    expect(store.get(signedOrderValidToAtom)).toBe(1_700_000_900)

    unmount()

    expect(store.get(signedOrderValidToAtom)).toBe(undefined)
  })

  it('counts down to the validTo passed to ethFlow after the context changes before confirm', async () => {
    ;(useTradeFlowType as jest.Mock).mockReturnValue(FlowType.EOA_ETH_FLOW)
    ;(useEthFlowContext as jest.Mock).mockReturnValue({})
    ;(ethFlow as jest.Mock).mockReturnValue(new Promise(() => undefined))
    ;(useTradeFlowContext as jest.Mock).mockReturnValue({
      ...tradeFlowContext,
      orderParams: { validTo: 1_700_000_100 },
    })

    const { rerender } = render(<ConfirmHarness />)

    ;(useTradeFlowContext as jest.Mock).mockReturnValue({
      ...tradeFlowContext,
      orderParams: { validTo: 1_700_000_900 },
    })
    rerender(<ConfirmHarness />)

    await act(async () => {
      fireEvent.click(document.querySelector('button') as HTMLButtonElement)
      await Promise.resolve()
    })

    const signedValidTo = (ethFlow as jest.Mock).mock.calls[0][0].tradeContext.orderParams.validTo
    expect(signedValidTo).toBe(1_700_000_900)
    expect(useCountdownMock).toHaveBeenLastCalledWith(expect.objectContaining({ targetEpochSec: signedValidTo }))
    ;(useTradeFlowContext as jest.Mock).mockReturnValue({
      ...tradeFlowContext,
      orderParams: { validTo: 1_700_001_500 },
    })
    rerender(<ConfirmHarness />)

    expect(useCountdownMock).toHaveBeenLastCalledWith(expect.objectContaining({ targetEpochSec: signedValidTo }))
  })

  it('ignores a second confirm while the first flow is still pending', async () => {
    const { result } = renderUseHandleSwap()

    await act(async () => {
      void result.current.callback()
      void result.current.callback()
    })

    expect(mockSwapFlow).toHaveBeenCalledTimes(1)
  })

  it('accepts a new confirm after the modal was dismissed while the wallet request never settles', async () => {
    const { result } = renderUseHandleSwap()

    await act(async () => {
      void result.current.callback()
    })

    setModalOpen(false)
    setModalOpen(true)

    await act(async () => {
      void result.current.callback()
    })

    expect(mockSwapFlow).toHaveBeenCalledTimes(2)
  })
  it('does not start the wallet flow when the modal was dismissed while the widget hook was pending', async () => {
    let resolveWidgetHook: (passed: boolean) => void = () => undefined
    ;(callWidgetHook as jest.Mock).mockReturnValueOnce(new Promise((resolve) => (resolveWidgetHook = resolve)))
    const { result } = renderUseHandleSwap()

    await act(async () => {
      void result.current.callback()
    })

    setModalOpen(false)

    await act(async () => {
      resolveWidgetHook(true)
    })

    expect(mockSwapFlow).not.toHaveBeenCalled()
  })

  it('does not reset the form when a dismissed flow settles late', async () => {
    let resolveSwapFlow: (result: boolean) => void = () => undefined
    mockSwapFlow.mockReturnValueOnce(new Promise((resolve) => (resolveSwapFlow = resolve)))
    const { result } = renderUseHandleSwap()

    await act(async () => {
      void result.current.callback()
    })

    setModalOpen(false)

    await act(async () => {
      resolveSwapFlow(true)
    })

    expect(widgetActions.onUserInput).not.toHaveBeenCalled()
    expect(widgetActions.onChangeRecipient).not.toHaveBeenCalled()
  })
  it('resets the form after a successful flow', async () => {
    mockSwapFlow.mockResolvedValueOnce(true)
    const { result } = renderUseHandleSwap()

    await act(async () => {
      await result.current.callback()
    })

    expect(widgetActions.onUserInput).toHaveBeenCalled()
    expect(widgetActions.onChangeRecipient).toHaveBeenCalledWith(null)
  })
  it('keeps a superseded flow from closing the newer trade or releasing its lock', async () => {
    let rejectFirstWalletRequest: () => void = () => undefined
    mockSwapFlow.mockImplementationOnce(
      (context) =>
        new Promise((resolve) => {
          rejectFirstWalletRequest = () => {
            context.tradeConfirmActions.onError('User rejected')
            resolve(false)
          }
        }),
    )
    mockSwapFlow.mockImplementationOnce((context) => {
      context.tradeConfirmActions.onSign({} as TradeAmounts)
      return new Promise(() => undefined)
    })
    const { result } = renderUseHandleSwap()

    await act(async () => {
      void result.current.callback()
    })

    setModalOpen(false)
    setModalOpen(true)

    await act(async () => {
      void result.current.callback()
    })
    await act(async () => {
      rejectFirstWalletRequest()
    })
    await act(async () => {
      void result.current.callback()
    })

    expect(tradeFlowContext.tradeConfirmActions.onSign).toHaveBeenCalledTimes(1)
    expect(tradeFlowContext.tradeConfirmActions.onError).not.toHaveBeenCalled()
    expect(mockSwapFlow).toHaveBeenCalledTimes(2)
  })

  it('ignores a wallet response from a widget that was remounted', async () => {
    let settleFirstFlow: () => void = () => undefined
    mockSwapFlow.mockImplementationOnce(
      (context) =>
        new Promise((resolve) => {
          settleFirstFlow = () => {
            context.tradeConfirmActions.onError('Old request failed')
            resolve(false)
          }
        }),
    )

    const first = renderUseHandleSwap()
    await act(async () => {
      void first.result.current.callback()
    })
    first.unmount()

    setModalOpen(false)
    setModalOpen(true)
    const second = renderUseHandleSwap()
    await act(async () => {
      void second.result.current.callback()
    })
    await act(async () => {
      settleFirstFlow()
    })

    expect(tradeFlowContext.tradeConfirmActions.onError).not.toHaveBeenCalled()
  })
})
