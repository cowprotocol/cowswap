import { getDefaultStore } from 'jotai'

import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import {
  MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
  WAIT_AND_SAVE_VALID_TO_MARGIN_SECONDS,
} from '@cowprotocol/common-const'
import { useCountdown } from '@cowprotocol/common-hooks'
import { formatApproximateBatchCountdown } from '@cowprotocol/common-utils'

import { render, type RenderResult } from '@testing-library/react'
import { ThemeProvider } from 'styled-components/macro'
import { getCowswapTheme } from 'theme'

import { useWaitAndSaveBatchData, type WaitAndSaveBatchData } from 'modules/appData'
import {
  signedOrderValidToAtom,
  useIsEoaEthFlow,
  useIsWrapOrUnwrap,
  useTradeConfirmState as useTradeConfirmStateFromTrade,
} from 'modules/trade'
import { getOrderValidTo, useTradeQuote, type TradeQuoteState } from 'modules/tradeQuote'

import { useTradeConfirmState } from '../../../trade/hooks/useTradeConfirmState'

import { RowDeadline } from './index'

const NOW_SEC = 1_700_000_000
const USER_DEADLINE_SECONDS = 30 * 60

jest.mock('@cowprotocol/common-hooks', () => ({
  ...jest.requireActual('@cowprotocol/common-hooks'),
  useCountdown: jest.fn(),
  useLocalTimeOffset: () => 0,
}))
jest.mock('modules/appData', () => ({
  useWaitAndSaveBatchData: jest.fn(),
}))
jest.mock('modules/tradeQuote', () => ({
  ...jest.requireActual('modules/tradeQuote/utils/quoteDeadline'),
  useTradeQuote: jest.fn(),
}))
jest.mock('modules/trade', () => ({
  ...jest.requireActual('../../../trade/state/signedOrderValidToAtom'),
  useIsEoaEthFlow: jest.fn(),
  useIsWrapOrUnwrap: jest.fn(),
  useTradeConfirmState: jest.fn(),
  useFreezeWhileConfirming: jest.requireActual('../../../trade/hooks/useFreezeWhileConfirming')
    .useFreezeWhileConfirming,
}))
jest.mock('../../../trade/hooks/useTradeConfirmState', () => ({
  useTradeConfirmState: jest.fn(),
}))
jest.mock('lib/hooks/useNativeCurrency', () => ({ __esModule: true, default: () => ({ symbol: 'ETH' }) }))

const useCountdownMock = jest.mocked(useCountdown)
const useWaitAndSaveBatchDataMock = jest.mocked(useWaitAndSaveBatchData)
const useTradeQuoteMock = jest.mocked(useTradeQuote)
const useIsEoaEthFlowMock = jest.mocked(useIsEoaEthFlow)
const useIsWrapOrUnwrapMock = jest.mocked(useIsWrapOrUnwrap)
const useTradeConfirmStateMock = jest.mocked(useTradeConfirmState)
const useTradeConfirmStateFromTradeMock = jest.mocked(useTradeConfirmStateFromTrade)

const EMPTY_QUOTE = { quote: null, localQuoteTimestamp: null } as TradeQuoteState

function batch(nextBatchValidTo: number): WaitAndSaveBatchData {
  return { nextBatch: nextBatchValidTo - 120, nextBatchValidTo }
}

function mockIsConfirming(isConfirming: boolean): void {
  const state = {
    isOpen: true,
    pendingTrade: null,
    transactionHash: null,
    error: null,
    permitSignatureState: undefined,
    permitAmount: null,
    forcePriceConfirmation: false,
    isConfirming,
  } as ReturnType<typeof useTradeConfirmState>

  useTradeConfirmStateMock.mockReturnValue(state)
  useTradeConfirmStateFromTradeMock.mockReturnValue(state)
}

function renderDeadline(deadline = USER_DEADLINE_SECONDS): RenderResult {
  return render(
    <I18nProvider i18n={i18n}>
      <ThemeProvider theme={getCowswapTheme(false)}>
        <RowDeadline deadline={deadline} />
      </ThemeProvider>
    </I18nProvider>,
  )
}

describe('RowDeadline', () => {
  beforeEach(() => {
    useCountdownMock.mockClear()
    useIsEoaEthFlowMock.mockReturnValue(true)
    useIsWrapOrUnwrapMock.mockReturnValue(false)
    useWaitAndSaveBatchDataMock.mockReturnValue(undefined)
    useTradeQuoteMock.mockReturnValue(EMPTY_QUOTE)
    getDefaultStore().set(signedOrderValidToAtom, undefined)
    mockIsConfirming(false)
    jest.spyOn(Date, 'now').mockReturnValue(NOW_SEC * 1000)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('shows the saved eth-flow deadline when Wait & Save is off', () => {
    renderDeadline()

    expect(document.body.textContent).toContain('Transaction expiration')
    expect(document.body.textContent).toContain('(modified)')
    expect(document.body.textContent).toContain('30 minutes')
    expect(useCountdownMock).toHaveBeenCalledWith(expect.objectContaining({ targetEpochSec: undefined }))
  })

  it('shows the 15 minute Wait & Save floor instead of the saved deadline when the batch expires sooner', () => {
    useWaitAndSaveBatchDataMock.mockReturnValue(batch(NOW_SEC + 100))

    renderDeadline()

    expect(document.body.textContent).toContain('~15 min')
    expect(document.body.textContent).not.toContain('30 minutes')
    expect(useCountdownMock).toHaveBeenCalledWith(
      expect.objectContaining({
        targetEpochSec: NOW_SEC + MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
        format: formatApproximateBatchCountdown,
      }),
    )
  })

  it('shows the batch expiry when it is later than the 15 minute floor and the saved deadline', () => {
    useWaitAndSaveBatchDataMock.mockReturnValue(batch(NOW_SEC + 1_200))

    renderDeadline(10 * 60)

    expect(document.body.textContent).toContain('~21 min')
    expect(document.body.textContent).not.toContain('10 minutes')
    expect(useCountdownMock).toHaveBeenCalledWith(
      expect.objectContaining({
        targetEpochSec: NOW_SEC + 1_200 + WAIT_AND_SAVE_VALID_TO_MARGIN_SECONDS,
      }),
    )
  })

  it('keeps the confirmed expiry when the next batch arrives while the wallet prompt is open', () => {
    const confirmedExpiry = NOW_SEC + MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS
    useWaitAndSaveBatchDataMock.mockReturnValue(batch(NOW_SEC + 100))
    const { rerender } = renderDeadline()

    useWaitAndSaveBatchDataMock.mockReturnValue(batch(NOW_SEC + 1_200))
    mockIsConfirming(true)
    rerender(
      <I18nProvider i18n={i18n}>
        <ThemeProvider theme={getCowswapTheme(false)}>
          <RowDeadline deadline={USER_DEADLINE_SECONDS} />
        </ThemeProvider>
      </I18nProvider>,
    )

    expect(document.body.textContent).toContain('~15 min')
    expect(document.body.textContent).not.toContain('~21 min')
    expect(useCountdownMock).toHaveBeenLastCalledWith(expect.objectContaining({ targetEpochSec: confirmedExpiry }))

    mockIsConfirming(false)
    rerender(
      <I18nProvider i18n={i18n}>
        <ThemeProvider theme={getCowswapTheme(false)}>
          <RowDeadline deadline={USER_DEADLINE_SECONDS} />
        </ThemeProvider>
      </I18nProvider>,
    )

    expect(document.body.textContent).toContain('~21 min')
    expect(useCountdownMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        targetEpochSec: NOW_SEC + 1_200 + WAIT_AND_SAVE_VALID_TO_MARGIN_SECONDS,
      }),
    )
  })

  it('keeps the 15 minute label when signed validTo is only the entropy past the floor', () => {
    const quote = {
      quote: {
        quoteResults: {
          tradeParameters: { validFor: 60 },
          quoteResponse: { quote: { validTo: NOW_SEC + 60 } },
        },
      },
      localQuoteTimestamp: NOW_SEC,
    } as TradeQuoteState
    const confirmedBatch = batch(NOW_SEC + 100)
    const signedValidTo = getOrderValidTo(USER_DEADLINE_SECONDS, quote, confirmedBatch, {
      minDeadlineSeconds: MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
    })

    expect(formatApproximateBatchCountdown(signedValidTo - NOW_SEC)).toBe('~16 min')
    getDefaultStore().set(signedOrderValidToAtom, signedValidTo)
    useTradeQuoteMock.mockReturnValue(quote)
    useWaitAndSaveBatchDataMock.mockReturnValue(confirmedBatch)
    const { rerender } = renderDeadline()

    expect(document.body.textContent).toContain('~15 min')

    mockIsConfirming(true)
    rerender(
      <I18nProvider i18n={i18n}>
        <ThemeProvider theme={getCowswapTheme(false)}>
          <RowDeadline deadline={USER_DEADLINE_SECONDS} />
        </ThemeProvider>
      </I18nProvider>,
    )

    expect(document.body.textContent).toContain('~15 min')
    expect(document.body.textContent).not.toContain('~16 min')
    expect(useCountdownMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        targetEpochSec: NOW_SEC + MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
      }),
    )
  })

  it('counts down to the signed validTo while the wallet prompt is open, even after the row renders later', () => {
    const quote = {
      quote: {
        quoteResults: {
          tradeParameters: { validFor: 60 },
          quoteResponse: { quote: { validTo: NOW_SEC + 60 } },
        },
      },
      localQuoteTimestamp: NOW_SEC,
    } as TradeQuoteState
    const confirmedBatch = batch(NOW_SEC + 100)
    const signedValidTo = getOrderValidTo(USER_DEADLINE_SECONDS, quote, confirmedBatch, {
      minDeadlineSeconds: MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
    })

    getDefaultStore().set(signedOrderValidToAtom, signedValidTo)
    useTradeQuoteMock.mockReturnValue(quote)
    useWaitAndSaveBatchDataMock.mockReturnValue(confirmedBatch)
    const { rerender } = renderDeadline()

    expect(signedValidTo).toBe(NOW_SEC + MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS + (NOW_SEC % 30))
    expect(useCountdownMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        targetEpochSec: NOW_SEC + MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
      }),
    )

    const laterSec = NOW_SEC + 45
    jest.spyOn(Date, 'now').mockReturnValue(laterSec * 1000)
    const recomputedValidTo = getOrderValidTo(USER_DEADLINE_SECONDS, quote, confirmedBatch, {
      minDeadlineSeconds: MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
    })
    expect(recomputedValidTo).not.toBe(signedValidTo)
    rerender(
      <I18nProvider i18n={i18n}>
        <ThemeProvider theme={getCowswapTheme(false)}>
          <RowDeadline deadline={USER_DEADLINE_SECONDS} />
        </ThemeProvider>
      </I18nProvider>,
    )

    useWaitAndSaveBatchDataMock.mockReturnValue(batch(NOW_SEC + 1_200))
    mockIsConfirming(true)
    rerender(
      <I18nProvider i18n={i18n}>
        <ThemeProvider theme={getCowswapTheme(false)}>
          <RowDeadline deadline={USER_DEADLINE_SECONDS} />
        </ThemeProvider>
      </I18nProvider>,
    )

    expect(useCountdownMock).toHaveBeenLastCalledWith(expect.objectContaining({ targetEpochSec: signedValidTo }))

    mockIsConfirming(false)
    rerender(
      <I18nProvider i18n={i18n}>
        <ThemeProvider theme={getCowswapTheme(false)}>
          <RowDeadline deadline={USER_DEADLINE_SECONDS} />
        </ThemeProvider>
      </I18nProvider>,
    )

    expect(useCountdownMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        targetEpochSec: NOW_SEC + 1_200 + WAIT_AND_SAVE_VALID_TO_MARGIN_SECONDS,
      }),
    )
  })

  it.each<[string, boolean, boolean]>([
    ['the order is not eth-flow', false, false],
    ['the trade is a wrap or unwrap', true, true],
  ])('renders nothing when %s', (_, isEoaEthFlow, isWrapOrUnwrap) => {
    useIsEoaEthFlowMock.mockReturnValue(isEoaEthFlow)
    useIsWrapOrUnwrapMock.mockReturnValue(isWrapOrUnwrap)
    useWaitAndSaveBatchDataMock.mockReturnValue(batch(NOW_SEC + 100))

    renderDeadline()

    expect(document.body.textContent).toBe('')
  })
})
