import { NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { getCurrencyAddress } from '@cowprotocol/common-utils'
import { OrderKind, SupportedChainId, type SolanaQuoteCosts } from '@cowprotocol/cow-sdk'
import { Token } from '@cowprotocol/currency'
import { useWalletInfo } from '@cowprotocol/wallet'

import { renderHook } from '@testing-library/react'

import { useQuoteParamsRecipient, useTradeQuote } from 'modules/tradeQuote'

import { useDerivedTradeState } from './useDerivedTradeState'
import { useSolanaAccountRent } from './useSolanaAccountRent'

import { getIsBuyAtaCreationSkipped } from '../services/solanaFlow/planCreateBuyAtaStep'

import type { TradeDerivedState } from '../types/TradeDerivedState'

jest.mock('modules/tradeQuote', () => ({
  ...jest.requireActual('modules/tradeQuote/types'),
  useTradeQuote: jest.fn(),
  useQuoteParamsRecipient: jest.fn(),
}))
jest.mock('./useDerivedTradeState', () => ({ useDerivedTradeState: jest.fn() }))
jest.mock('@cowprotocol/wallet', () => ({ useWalletInfo: jest.fn() }))
// Deriving an associated address needs `PublicKey.isOnCurve`, which jsdom breaks — see
// `planCreateBuyAtaStep.test.ts`, which covers this helper under the node environment.
jest.mock('../services/solanaFlow/planCreateBuyAtaStep', () => ({ getIsBuyAtaCreationSkipped: jest.fn() }))

const mockUseTradeQuote = jest.mocked(useTradeQuote)
const mockUseDerivedTradeState = jest.mocked(useDerivedTradeState)
const mockUseWalletInfo = jest.mocked(useWalletInfo)
const mockGetIsBuyAtaCreationSkipped = jest.mocked(getIsBuyAtaCreationSkipped)
const mockUseQuoteParamsRecipient = jest.mocked(useQuoteParamsRecipient)

const OWNER = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'
const RECIPIENT = '5k75h1UBx8gJp6kTkPcbkgAgPmrPBiLHLLXmzMfVsBEZ'

const WSOL = new Token(SupportedChainId.SOLANA, 'So11111111111111111111111111111111111111112', 9, 'WSOL')
const APE = new Token(SupportedChainId.SOLANA, 'C1MHyoTJpRTeS9AQCyspNVu2EWAYCZwmJ1jNkEArFP1f', 9, 'APE')
const BONK = new Token(SupportedChainId.SOLANA, 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', 5, 'BONK')
const USDC = new Token(SupportedChainId.MAINNET, '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', 6, 'USDC')

const RENT_ATOMS = '919115681'

const COSTS: SolanaQuoteCosts = {
  token: APE.address,
  networkFees: '11732551',
  buyTokenAtaCosts: RENT_ATOMS,
  protocolFee: '0',
  total: '930848232',
}

interface QuoteParams {
  kind?: OrderKind
  sellToken?: string
  buyToken?: string
  receiver?: string
}

function mockQuote(costs: SolanaQuoteCosts | undefined, params: QuoteParams = {}, isSolana = true): void {
  const tradeParameters = {
    kind: OrderKind.SELL,
    sellToken: WSOL.address,
    buyToken: APE.address,
    receiver: OWNER,
    ...params,
  }

  mockUseTradeQuote.mockReturnValue({
    quote: isSolana ? { solanaQuote: { costs }, quoteResults: { tradeParameters } } : {},
  } as unknown as ReturnType<typeof useTradeQuote>)
}

function mockState(state: Partial<TradeDerivedState>): void {
  mockUseDerivedTradeState.mockReturnValue({
    orderKind: OrderKind.SELL,
    inputCurrency: WSOL,
    outputCurrency: APE,
    ...state,
  } as TradeDerivedState)
}

beforeEach(() => {
  jest.clearAllMocks()
  mockQuote(COSTS)
  mockState({})
  mockUseWalletInfo.mockReturnValue({ chainId: SupportedChainId.SOLANA, account: OWNER } as unknown as ReturnType<
    typeof useWalletInfo
  >)
  mockGetIsBuyAtaCreationSkipped.mockReturnValue(true)
  mockUseQuoteParamsRecipient.mockReturnValue({ receiver: OWNER, bridgeRecipient: OWNER })
})

describe('useSolanaAccountRent', () => {
  it('denominates a sell order deposit in the buy token', () => {
    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current?.amount.quotient.toString()).toBe(RENT_ATOMS)
    expect(result.current?.amount.currency).toBe(APE)
    expect(result.current?.buyTokenSymbol).toBe('APE')
  })

  it('denominates a buy order deposit in the sell token, naming the buy token account', () => {
    mockQuote({ ...COSTS, token: WSOL.address }, { kind: OrderKind.BUY })
    mockState({ orderKind: OrderKind.BUY })

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current?.amount.currency).toBe(WSOL)
    expect(result.current?.buyTokenSymbol).toBe('APE')
  })

  it('reports nothing once the buy token account exists', () => {
    mockQuote({ ...COSTS, buyTokenAtaCosts: '0' })

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  it('reports nothing on a deployment that does not report costs', () => {
    mockQuote(undefined)

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  it('reports nothing for an EVM quote', () => {
    mockQuote(COSTS, {}, false)

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  // A quote outlives the form that asked for it, so another pair can be selected while it is still in
  // state — labelling the deposit with a token it was never priced in, at that token's decimals.
  it('reports nothing while a Solana quote is paired with EVM currencies', () => {
    mockState({ inputCurrency: USDC, outputCurrency: USDC })

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  it('reports nothing while the quote is for another buy token', () => {
    mockState({ outputCurrency: BONK })

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  it('reports nothing while the quote is for the other side of the pair', () => {
    mockQuote(COSTS, { sellToken: APE.address, buyToken: WSOL.address })

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  // A custom recipient's account is not one the order book is told about, so the bundle creates it and
  // `useSolanaTradeOverhead` prices the rent into `Tx cost` instead.
  it('reports nothing when the bundle creates the buy token account itself', () => {
    mockGetIsBuyAtaCreationSkipped.mockReturnValue(false)

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  it('reports nothing while no Solana account is connected', () => {
    mockUseWalletInfo.mockReturnValue({
      chainId: SupportedChainId.MAINNET,
      account: USDC.address,
    } as unknown as ReturnType<typeof useWalletInfo>)

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  // Changing the recipient requotes, but the previous quote stays in state while the new one loads and
  // survives a failed fetch. It was priced against the owner's own account, which the driver opens at
  // settle — the recipient's is opened by the bundle and paid for from the wallet instead.
  it('reports nothing while the quote was priced for another recipient', () => {
    mockUseQuoteParamsRecipient.mockReturnValue({ receiver: RECIPIENT, bridgeRecipient: RECIPIENT })

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  // Flipping the side requotes against the other token, so the retained quote's amount is in the one
  // the deposit is no longer charged in.
  it('reports nothing while the quote is for the other order kind', () => {
    mockState({ orderKind: OrderKind.BUY })

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current).toBeNull()
  })

  // A native sell is quoted under the native sentinel, not the wrapped mint it settles through.
  it('matches a native SOL sell against its own quote', () => {
    const nativeSol = NATIVE_CURRENCIES[SupportedChainId.SOLANA]

    mockQuote(COSTS, { sellToken: getCurrencyAddress(nativeSol) })
    mockState({ inputCurrency: nativeSol })

    const { result } = renderHook(() => useSolanaAccountRent())

    expect(result.current?.amount.currency).toBe(APE)
  })
})
