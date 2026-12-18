import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { useAreThereTokensWithSameSymbol } from '@cowprotocol/tokens'
import { useWalletInfo } from '@cowprotocol/wallet'

import { renderHook } from '@testing-library/react'
import { useInjectedWidgetParams } from 'entities/injectedWidget'
import { Nullish } from 'types'

import { useTradeNavigate } from 'common/modules/tradeNavigation'

import { useResetStateWithSymbolDuplication } from './useResetStateWithSymbolDuplication'

import { getDefaultTradeRawState, TradeRawState } from '../../types/TradeRawState'

jest.mock('@cowprotocol/tokens', () => ({
  useAreThereTokensWithSameSymbol: jest.fn(),
}))

jest.mock('@cowprotocol/wallet', () => ({
  useWalletInfo: jest.fn(),
}))

jest.mock('entities/injectedWidget', () => ({
  useInjectedWidgetParams: jest.fn(),
}))

jest.mock('common/modules/tradeNavigation', () => ({
  ...jest.requireActual('common/modules/tradeNavigation'),
  useTradeNavigate: jest.fn(),
}))

const mockedUseAreThereTokensWithSameSymbol = useAreThereTokensWithSameSymbol as jest.MockedFunction<
  typeof useAreThereTokensWithSameSymbol
>
const mockedUseWalletInfo = useWalletInfo as jest.MockedFunction<typeof useWalletInfo>
const mockedUseInjectedWidgetParams = useInjectedWidgetParams as jest.MockedFunction<typeof useInjectedWidgetParams>
const mockedUseTradeNavigate = useTradeNavigate as jest.MockedFunction<typeof useTradeNavigate>

const TRADE_CHAIN_ID = SupportedChainId.MAINNET
const WALLET_CHAIN_ID = SupportedChainId.ROBINHOOD
const INPUT_SYMBOL = 'UST'
const OUTPUT_SYMBOL = 'DAI'
const AMBIGUOUS_SYMBOLS = new Set([INPUT_SYMBOL.toLowerCase(), OUTPUT_SYMBOL.toLowerCase()])

let symbolIndexChainId: SupportedChainId
let navigate: jest.Mock

function renderReset(lockChainId: boolean): void {
  mockedUseWalletInfo.mockReturnValue({ chainId: WALLET_CHAIN_ID } as ReturnType<typeof useWalletInfo>)
  mockedUseInjectedWidgetParams.mockReturnValue(lockChainId ? { lockChainId: true } : {})
  mockedUseAreThereTokensWithSameSymbol.mockReturnValue(tokensWithSameSymbol)
  mockedUseTradeNavigate.mockReturnValue(navigate)

  renderHook(() => useResetStateWithSymbolDuplication(tradeOnChainX()))
}

function tokensWithSameSymbol(tokenAddressOrSymbol: Nullish<string>, chainId: SupportedChainId): boolean {
  if (!tokenAddressOrSymbol || symbolIndexChainId !== chainId) return false

  return AMBIGUOUS_SYMBOLS.has(tokenAddressOrSymbol.toLowerCase())
}

function tradeOnChainX(): TradeRawState {
  return {
    chainId: TRADE_CHAIN_ID,
    targetChainId: null,
    inputCurrencyId: INPUT_SYMBOL,
    outputCurrencyId: OUTPUT_SYMBOL,
  }
}

describe('useResetStateWithSymbolDuplication', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.spyOn(window, 'alert').mockImplementation(() => undefined)
    navigate = jest.fn()
    symbolIndexChainId = TRADE_CHAIN_ID
  })

  afterEach(() => {
    jest.clearAllTimers()
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('keeps the host URL when the widget is locked and both symbols are ambiguous on the trade chain', () => {
    renderReset(true)
    jest.advanceTimersByTime(500)

    expect(navigate).not.toHaveBeenCalled()
    expect(window.alert).not.toHaveBeenCalled()
  })

  it('resets to the trade-chain defaults when the widget is unlocked and both symbols are ambiguous', () => {
    renderReset(false)
    jest.advanceTimersByTime(500)

    const { inputCurrencyId, outputCurrencyId } = getDefaultTradeRawState(TRADE_CHAIN_ID)

    expect(navigate).toHaveBeenCalledWith(TRADE_CHAIN_ID, { inputCurrencyId, outputCurrencyId })
    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining(INPUT_SYMBOL))
  })

  it('does not reset when the symbol index is on the wallet chain and the trade is on another chain', () => {
    symbolIndexChainId = WALLET_CHAIN_ID

    renderReset(false)
    jest.advanceTimersByTime(500)

    expect(navigate).not.toHaveBeenCalled()
    expect(window.alert).not.toHaveBeenCalled()
  })
})
