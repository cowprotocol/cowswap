import { createStore } from 'jotai'

import { CompetitionOrderStatus, SupportedChainId, getAddressKey } from '@cowprotocol/cow-sdk'

import { Order } from 'legacy/state/orders/actions'

import { getOrderCompetitionStatus } from 'api/cowProtocol/api'
import { ApiSolverCompetition } from 'common/types/soverCompetition'

import {
  getEnsLookupAddress,
  buildSolverCompetition,
  fetchOrderCompetitionStatus,
  getIsCancellationRequested,
  getProgressBarStepName,
  shouldUpdateStepImmediately,
} from './useOrderProgressBarProps'

import { OrderProgressBarStepName } from '../constants'
import {
  ordersProgressBarStateAtom,
  updateOrderProgressBarBackendInfo,
  updateOrderProgressBarStepName,
} from '../state/atoms'
import { OrderProgressBarState } from '../types'

jest.mock('api/cowProtocol/api', () => ({
  ...jest.requireActual('api/cowProtocol/api'),
  getOrderCompetitionStatus: jest.fn(),
}))

const mockedGetOrderCompetitionStatus = jest.mocked(getOrderCompetitionStatus)

const OPEN_STATUS = 'open' as OrderProgressBarState['backendApiStatus']
const SCHEDULED_STATUS = 'scheduled' as OrderProgressBarState['backendApiStatus']
const ACTIVE_STATUS = 'active' as OrderProgressBarState['backendApiStatus']
const EXECUTING_STATUS = 'executing' as OrderProgressBarState['backendApiStatus']

function recordedStepPasses(
  store: ReturnType<typeof createStore>,
  orderId: string,
  passes: number,
): OrderProgressBarStepName[] {
  const steps: OrderProgressBarStepName[] = []

  for (let pass = 0; pass < passes; pass++) {
    const state = store.get(ordersProgressBarStateAtom)[orderId]
    const next = getProgressBarStepName(
      false,
      false,
      false,
      false,
      undefined,
      false,
      state.countdown ?? null,
      state.backendApiStatus,
      state.previousBackendApiStatus,
      state.previousStepName,
      undefined,
      false,
      state.progressBarStepName,
    )

    steps.push(next)
    store.set(updateOrderProgressBarStepName, { orderId, value: next })
  }

  return steps
}

describe('getProgressBarStepName', () => {
  function callGetProgressBarStepName({
    isUnfillable = false,
    backendApiStatus,
    previousStepName = OrderProgressBarStepName.SOLVING,
    previousBackendApiStatus,
    currentStepName,
  }: {
    isUnfillable?: boolean
    backendApiStatus?: OrderProgressBarState['backendApiStatus']
    previousStepName?: OrderProgressBarStepName | undefined
    previousBackendApiStatus?: OrderProgressBarState['previousBackendApiStatus']
    currentStepName?: OrderProgressBarStepName
  }): OrderProgressBarStepName {
    return getProgressBarStepName(
      isUnfillable,
      false, // isCancelled
      false, // isExpired
      false, // isCancelling
      undefined, // cancellationTriggered
      false, // isConfirmed
      null, // countdown
      backendApiStatus,
      previousBackendApiStatus,
      previousStepName,
      undefined, // bridgingStatus
      false, // isBridgingTrade
      currentStepName,
    )
  }

  it('keeps the solving animation when an order recovers from unfillable without backend status', () => {
    const result = callGetProgressBarStepName({
      previousStepName: OrderProgressBarStepName.UNFILLABLE,
    })

    expect(result).toBe(OrderProgressBarStepName.SOLVING)
  })

  it('keeps the solving animation when backend status is open after an unfillable recovery', () => {
    const result = callGetProgressBarStepName({
      backendApiStatus: OPEN_STATUS,
      previousStepName: OrderProgressBarStepName.UNFILLABLE,
    })

    expect(result).toBe(OrderProgressBarStepName.SOLVING)
  })

  it('stays on price change when that step is already showing and the recorded previous step is still initial', () => {
    const result = callGetProgressBarStepName({
      backendApiStatus: SCHEDULED_STATUS,
      previousStepName: OrderProgressBarStepName.INITIAL,
      currentStepName: OrderProgressBarStepName.UNFILLABLE,
    })

    expect(result).toBe(OrderProgressBarStepName.UNFILLABLE)
  })

  it('stays on price change while that step is still showing and the order is scheduled', () => {
    const result = callGetProgressBarStepName({
      backendApiStatus: SCHEDULED_STATUS,
      previousStepName: OrderProgressBarStepName.UNFILLABLE,
      currentStepName: OrderProgressBarStepName.UNFILLABLE,
    })

    expect(result).toBe(OrderProgressBarStepName.UNFILLABLE)
  })

  it('returns to the countdown when a scheduled order leaves price change', () => {
    const result = callGetProgressBarStepName({
      backendApiStatus: SCHEDULED_STATUS,
      previousStepName: OrderProgressBarStepName.UNFILLABLE,
      currentStepName: OrderProgressBarStepName.SOLVING,
    })

    expect(result).toBe(OrderProgressBarStepName.INITIAL)
  })

  it('stays on initial while scheduled and the previous step was still the wait screen', () => {
    const result = callGetProgressBarStepName({
      backendApiStatus: SCHEDULED_STATUS,
      previousStepName: OrderProgressBarStepName.INITIAL,
    })

    expect(result).toBe(OrderProgressBarStepName.INITIAL)
  })

  it('does not return to initial when scheduled after the backend has left the pre-auction status', () => {
    const result = callGetProgressBarStepName({
      backendApiStatus: SCHEDULED_STATUS,
      previousBackendApiStatus: ACTIVE_STATUS,
      previousStepName: OrderProgressBarStepName.INITIAL,
    })

    expect(result).toBe(OrderProgressBarStepName.DELAYED)
  })

  it('stays on the countdown across repeated updates when balance recovers before the first status', () => {
    const store = createStore()
    const orderId = 'order-1'

    store.set(ordersProgressBarStateAtom, {
      [orderId]: { progressBarStepName: OrderProgressBarStepName.UNFILLABLE },
    })
    store.set(updateOrderProgressBarStepName, { orderId, value: OrderProgressBarStepName.SOLVING })
    store.set(updateOrderProgressBarBackendInfo, {
      orderId,
      value: { backendApiStatus: SCHEDULED_STATUS },
    })

    expect(recordedStepPasses(store, orderId, 4)).toEqual([
      OrderProgressBarStepName.INITIAL,
      OrderProgressBarStepName.INITIAL,
      OrderProgressBarStepName.INITIAL,
      OrderProgressBarStepName.INITIAL,
    ])
  })

  it('stays delayed across repeated updates after the auction has started', () => {
    const store = createStore()
    const orderId = 'order-1'

    store.set(ordersProgressBarStateAtom, {
      [orderId]: { progressBarStepName: OrderProgressBarStepName.SOLVING },
    })
    store.set(updateOrderProgressBarBackendInfo, {
      orderId,
      value: { backendApiStatus: ACTIVE_STATUS },
    })
    store.set(updateOrderProgressBarBackendInfo, {
      orderId,
      value: { backendApiStatus: SCHEDULED_STATUS },
    })

    expect(recordedStepPasses(store, orderId, 4)).toEqual([
      OrderProgressBarStepName.DELAYED,
      OrderProgressBarStepName.DELAYED,
      OrderProgressBarStepName.DELAYED,
      OrderProgressBarStepName.DELAYED,
    ])
  })

  it('still transitions to executing when the backend reports progress', () => {
    const result = callGetProgressBarStepName({
      backendApiStatus: EXECUTING_STATUS,
      previousStepName: OrderProgressBarStepName.UNFILLABLE,
      previousBackendApiStatus: OPEN_STATUS,
    })

    expect(result).toBe(OrderProgressBarStepName.EXECUTING)
  })
})

describe('shouldUpdateStepImmediately', () => {
  const MINIMUM_STEP_DISPLAY_TIME = 5000 // ms`5s`
  const RECENT_CHANGE = 1000 // less than MINIMUM_STEP_DISPLAY_TIME

  it('bypasses the debounce for cancellation and terminal steps even when the last change is recent', () => {
    const immediateSteps = [
      OrderProgressBarStepName.CANCELLING,
      OrderProgressBarStepName.CANCELLED,
      OrderProgressBarStepName.CANCELLATION_FAILED,
      OrderProgressBarStepName.EXPIRED,
      OrderProgressBarStepName.FINISHED,
    ]

    immediateSteps.forEach((stepName) => {
      expect(shouldUpdateStepImmediately(stepName, Date.now(), RECENT_CHANGE)).toBe(true)
    })
  })

  it('debounces a normal step when the previous step was shown less than the minimum display time ago', () => {
    expect(shouldUpdateStepImmediately(OrderProgressBarStepName.SOLVING, Date.now(), RECENT_CHANGE)).toBe(false)
  })

  it('shows a normal step immediately once the minimum display time has elapsed', () => {
    expect(shouldUpdateStepImmediately(OrderProgressBarStepName.SOLVING, Date.now(), MINIMUM_STEP_DISPLAY_TIME)).toBe(
      true,
    )
  })

  it('shows the first step immediately when there is no previous change timestamp', () => {
    expect(shouldUpdateStepImmediately(OrderProgressBarStepName.SOLVING, undefined, 0)).toBe(true)
  })
})

describe('getEnsLookupAddress', () => {
  it('returns the receiver address on an EVM chain', () => {
    expect(getEnsLookupAddress(SupportedChainId.MAINNET, '0xreceiver')).toBe('0xreceiver')
  })

  it('returns undefined on a non-EVM chain, so the ENS hook skips the lookup', () => {
    expect(getEnsLookupAddress(SupportedChainId.SOLANA, 'SomeBase58SolanaAddress')).toBeUndefined()
  })

  it('returns undefined when there is no receiver', () => {
    expect(getEnsLookupAddress(SupportedChainId.MAINNET, undefined)).toBeUndefined()
  })
})

describe('getIsCancellationRequested', () => {
  it('is true when the activity reports the order as cancelling', () => {
    expect(getIsCancellationRequested(undefined, true)).toBe(true)
  })

  it('is true when cancellation was requested after the order got filled', () => {
    const filledOrder = { isCancelling: true } as Order

    expect(getIsCancellationRequested(filledOrder, false)).toBe(true)
  })

  it('is false when no cancellation was requested', () => {
    expect(getIsCancellationRequested({ isCancelling: false } as Order, false)).toBe(false)
    expect(getIsCancellationRequested(undefined, false)).toBe(false)
  })
})

describe('buildSolverCompetition', () => {
  // Backend returns entries ranked ascending, so the last entry is the winner. A `marker` tags
  // each raw entry so we can assert which duplicate occurrence survived deduplication.
  function entry(solver: string, marker: string): ApiSolverCompetition {
    return { solver, marker, executedAmounts: { sell: '1', buy: '1' } } as unknown as ApiSolverCompetition
  }

  const ADDR_LIVE = '0x1111111111111111111111111111111111111111'
  const ADDR_RETIRED = '0x2222222222222222222222222222222222222222'
  const ADDR_OTHER = '0x3333333333333333333333333333333333333333'
  // A solver's live and retired deployments are distinct on-chain addresses that the CMS maps to
  // the same solverId; a different solver maps to its own.
  const byAddress = {
    [getAddressKey(ADDR_LIVE)]: { solverId: 'baseline' },
    [getAddressKey(ADDR_RETIRED)]: { solverId: 'baseline' },
    [getAddressKey(ADDR_OTHER)]: { solverId: 'barter' },
  } as unknown as Parameters<typeof buildSolverCompetition>[1]

  it('keeps the highest-ranked occurrence of a repeated solver as the winner', () => {
    const result = buildSolverCompetition(
      [entry(ADDR_LIVE, 'first'), entry(ADDR_OTHER, 'barter'), entry(ADDR_RETIRED, 'last')],
      byAddress,
    )

    expect(result.map((s) => s.solverId)).toEqual(['baseline', 'barter'])
    // Winner stays at index 0 and is the highest-ranked (last) `baseline` occurrence, not the first.
    expect((result[0] as unknown as { marker: string }).marker).toBe('last')
  })

  it('keeps the highest-ranked occurrence when the same address repeats', () => {
    const result = buildSolverCompetition(
      [entry(ADDR_LIVE, 'first'), entry(ADDR_OTHER, 'barter'), entry(ADDR_LIVE, 'last')],
      byAddress,
    )

    expect(result.map((s) => s.solverId)).toEqual(['baseline', 'barter'])
    expect((result[0] as unknown as { marker: string }).marker).toBe('last')
  })

  it('collapses distinct addresses that resolve to the same solverId', () => {
    const result = buildSolverCompetition([entry(ADDR_LIVE, 'live'), entry(ADDR_RETIRED, 'retired')], byAddress)

    expect(result.map((s) => s.solverId)).toEqual(['baseline'])
    // The higher-ranked (last) address wins the collapsed entry.
    expect((result[0] as unknown as { marker: string }).marker).toBe('retired')
  })

  it('does not deduplicate distinct solvers', () => {
    const result = buildSolverCompetition([entry(ADDR_OTHER, 'barter'), entry(ADDR_LIVE, 'baseline')], byAddress)

    expect(result.map((s) => s.solverId)).toEqual(['baseline', 'barter'])
  })

  it('excludes entries without a solver or executedAmounts', () => {
    const result = buildSolverCompetition(
      [
        { marker: 'no-solver', executedAmounts: {} } as unknown as ApiSolverCompetition,
        { solver: ADDR_LIVE, marker: 'no-amounts' } as unknown as ApiSolverCompetition,
        entry(ADDR_OTHER, 'valid'),
      ],
      byAddress,
    )

    expect(result.map((s) => s.solverId)).toEqual(['barter'])
  })

  it('shows a solver missing from the CMS by its shortened address, with no display name', () => {
    const [solver] = buildSolverCompetition([entry('0x4444444444444444444444444444444444444444', 'unknown')], byAddress)

    expect(solver.solver).toBe('0x4444...4444')
    expect(solver.displayName).toBeUndefined()
  })

  it('returns an empty list when there is no competition data', () => {
    expect(buildSolverCompetition(undefined, {})).toEqual([])
  })
})

describe('fetchOrderCompetitionStatus', () => {
  const CHAIN_ID = SupportedChainId.MAINNET
  const ORDER_ID = '0xorder'

  afterEach(() => {
    mockedGetOrderCompetitionStatus.mockReset()
  })

  it('resolves the status when the lookup succeeds', async () => {
    const status = { type: 'traded' } as unknown as CompetitionOrderStatus
    mockedGetOrderCompetitionStatus.mockResolvedValue(status)

    await expect(fetchOrderCompetitionStatus(CHAIN_ID, ORDER_ID)).resolves.toBe(status)
  })

  // getOrderCompetitionStatus catches every failure and resolves undefined. Without a rejection here
  // SWR treats that as success, `error` stays undefined, and the finished-order placeholder never clears.
  it('rejects when the lookup settles without a status', async () => {
    mockedGetOrderCompetitionStatus.mockResolvedValue(undefined)

    await expect(fetchOrderCompetitionStatus(CHAIN_ID, ORDER_ID)).rejects.toThrow(
      'Order competition status unavailable',
    )
  })
})
