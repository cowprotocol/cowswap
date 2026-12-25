import { USDC_MAINNET } from '@cowprotocol/common-const'
import { formatTokenAmount } from '@cowprotocol/common-utils'
import { SolverCompetitionResponse, SupportedChainId } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { renderHook, type RenderHookResult } from '@testing-library/react'

import { useUsdAmount } from 'modules/usdAmount'

import { useSolversInfoByAddress } from 'common/hooks/useSolversInfoByAddress'

import { useWaitAndSaveConfirmation, type WaitAndSaveConfirmation } from './useWaitAndSaveConfirmation'
import { useWaitAndSaveSolverCompetition } from './useWaitAndSaveSolverCompetition'

import { formatGainFiat } from '../pure/WaitAndSaveOutcome/buildWaitAndSaveOutcome.utils'

jest.mock('./useWaitAndSaveSolverCompetition', () => ({
  useWaitAndSaveSolverCompetition: jest.fn(),
}))

jest.mock('modules/usdAmount', () => ({
  useUsdAmount: jest.fn(),
}))

jest.mock('common/hooks/useSolversInfoByAddress', () => ({
  useSolversInfoByAddress: jest.fn(),
}))

const useWaitAndSaveSolverCompetitionMock = useWaitAndSaveSolverCompetition as jest.MockedFunction<
  typeof useWaitAndSaveSolverCompetition
>
const useUsdAmountMock = useUsdAmount as jest.MockedFunction<typeof useUsdAmount>
const useSolversInfoByAddressMock = useSolversInfoByAddress as jest.MockedFunction<typeof useSolversInfoByAddress>

const ORDER_UID = '0xabc'
const WINNER = '0x1111111111111111111111111111111111111111'
const ALONE = '0x2222222222222222222222222222222222222222'
const VOLUME_FEE = CurrencyAmount.fromRawAmount(USDC_MAINNET, 250000n)
const VOLUME_FEE_FIAT = CurrencyAmount.fromRawAmount(USDC_MAINNET, 300000n)
const GAIN_FIAT = CurrencyAmount.fromRawAmount(USDC_MAINNET, 4_500000n)

const COMPETITION = {
  solutions: [
    {
      isWinner: true,
      orders: [
        { buyAmount: '1500000', id: ORDER_UID, sellAmount: '10' },
        { buyAmount: '1', id: '0xother', sellAmount: '1' },
      ],
      ranking: 1,
      solverAddress: WINNER,
    },
    {
      orders: [{ buyAmount: '1000000', id: ORDER_UID, sellAmount: '10' }],
      ranking: 2,
      solverAddress: ALONE,
    },
  ],
} as SolverCompetitionResponse

function renderConfirmation(
  enabled = true,
  volumeFeeAmount?: CurrencyAmount<Currency>,
  volumeFeeFiatAmount?: CurrencyAmount<Currency>,
): RenderHookResult<WaitAndSaveConfirmation, unknown> {
  return renderHook(() =>
    useWaitAndSaveConfirmation({
      buyToken: USDC_MAINNET,
      chainId: SupportedChainId.MAINNET,
      enabled,
      orderUid: ORDER_UID,
      volumeFeeAmount,
      volumeFeeFiatAmount,
    }),
  )
}

describe('useWaitAndSaveConfirmation', () => {
  beforeEach(() => {
    useUsdAmountMock.mockImplementation((amount) => {
      if (!amount || amount.equalTo(0)) return { isLoading: false, value: null }
      if (amount.equalTo(VOLUME_FEE)) return { isLoading: false, value: VOLUME_FEE_FIAT }

      return { isLoading: false, value: GAIN_FIAT }
    })
    useSolversInfoByAddressMock.mockReturnValue({})
  })

  it('stays idle when Wait & Save is off', () => {
    useWaitAndSaveSolverCompetitionMock.mockReturnValue({ competition: COMPETITION, pending: true })

    const { result } = renderConfirmation(false)

    expect(result.current).toEqual({
      outcome: undefined,
      pending: false,
      solvers: undefined,
      strip: undefined,
    })
  })

  it('holds the confirmation while the competition lookup is in flight', () => {
    useWaitAndSaveSolverCompetitionMock.mockReturnValue({ competition: undefined, pending: true })

    const { result } = renderConfirmation()

    expect(result.current.pending).toBe(true)
    expect(result.current.strip).toBeUndefined()
    expect(result.current.outcome).toBeUndefined()
  })

  it('returns the CoW strip, combined savings summary, and winner-first solvers', () => {
    useWaitAndSaveSolverCompetitionMock.mockReturnValue({ competition: COMPETITION, pending: false })

    const { result } = renderConfirmation(true, VOLUME_FEE)

    expect(result.current.pending).toBe(false)
    expect(result.current.strip).toEqual({ hasAloneBid: true, kind: 'cow' })
    expect(result.current.outcome).toMatchObject({
      variant: 'withWaivedFeeAndCow',
      priceImprovement: formatGainFiat(GAIN_FIAT),
      totalSaved: formatGainFiat(GAIN_FIAT.add(VOLUME_FEE_FIAT)),
      volumeFeeSaved: formatGainFiat(VOLUME_FEE_FIAT),
    })
    expect(result.current.solvers?.[0]?.solver).toBeTruthy()
    expect(result.current.solvers?.[0]?.executedAmounts?.buy).toBe('1500000')
  })

  it('prefers the snapshotted fiat over a live reprice', () => {
    const snapshottedFiat = CurrencyAmount.fromRawAmount(USDC_MAINNET, 123456n)
    useWaitAndSaveSolverCompetitionMock.mockReturnValue({ competition: COMPETITION, pending: false })
    useUsdAmountMock.mockClear()
    useUsdAmountMock.mockImplementation((amount) => {
      if (!amount || amount.equalTo(0)) return { isLoading: false, value: null }
      if (amount.equalTo(VOLUME_FEE)) return { isLoading: false, value: VOLUME_FEE_FIAT }

      return { isLoading: false, value: GAIN_FIAT }
    })

    const { result } = renderConfirmation(true, VOLUME_FEE, snapshottedFiat)

    expect(result.current.outcome).toMatchObject({
      variant: 'withWaivedFeeAndCow',
      volumeFeeSaved: formatGainFiat(snapshottedFiat),
      totalSaved: formatGainFiat(GAIN_FIAT.add(snapshottedFiat)),
    })
    expect(useUsdAmountMock.mock.calls.every(([amount]) => amount !== VOLUME_FEE)).toBe(true)
  })

  it('returns only the auction gain when no volume fee was saved', () => {
    useWaitAndSaveSolverCompetitionMock.mockReturnValue({ competition: COMPETITION, pending: false })

    const { result } = renderConfirmation()

    expect(result.current.outcome).toEqual({
      variant: 'withCow',
      gainAmount: formatTokenAmount(CurrencyAmount.fromRawAmount(USDC_MAINNET, 500000n)),
      tokenSymbol: USDC_MAINNET.symbol,
    })
    expect(result.current.strip).toEqual({ hasAloneBid: true, kind: 'cow' })
  })

  it('falls back to the saved fee when the lookup times out', () => {
    useWaitAndSaveSolverCompetitionMock.mockReturnValue({ competition: undefined, pending: false })

    const { result } = renderConfirmation(true, VOLUME_FEE)

    expect(result.current).toEqual({
      outcome: { variant: 'withWaivedFee', volumeFeeSavedFiat: formatGainFiat(VOLUME_FEE_FIAT) },
      pending: false,
      solvers: undefined,
      strip: { comparisonUnavailable: true, hasAloneBid: false, kind: 'joined' },
    })
  })

  it('uses the snapshotted fiat when the lookup times out', () => {
    const snapshottedFiat = CurrencyAmount.fromRawAmount(USDC_MAINNET, 123456n)
    useWaitAndSaveSolverCompetitionMock.mockReturnValue({ competition: undefined, pending: false })

    const { result } = renderConfirmation(true, VOLUME_FEE, snapshottedFiat)

    expect(result.current).toEqual({
      outcome: { variant: 'withWaivedFee', volumeFeeSavedFiat: formatGainFiat(snapshottedFiat) },
      pending: false,
      solvers: undefined,
      strip: { comparisonUnavailable: true, hasAloneBid: false, kind: 'joined' },
    })
  })

  it('returns no savings card when the lookup times out and no volume fee was saved', () => {
    useWaitAndSaveSolverCompetitionMock.mockReturnValue({ competition: undefined, pending: false })

    const { result } = renderConfirmation()

    expect(result.current).toEqual({
      outcome: undefined,
      pending: false,
      solvers: undefined,
      strip: { comparisonUnavailable: true, hasAloneBid: false, kind: 'joined' },
    })
  })
})
