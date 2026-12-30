import { getDefaultStore, type PrimitiveAtom, useSetAtom } from 'jotai'

import { maxUint256 } from 'viem'
import { useWalletClient } from 'wagmi'

import { useCowAnalytics } from '@cowprotocol/analytics'
import { USDC_MAINNET, WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { CurrencyAmount } from '@cowprotocol/currency'
import { UiOrderType } from '@cowprotocol/types'
import {
  isEoaAtom,
  isSafeAppAtom,
  isSafeViaWcAtom,
  isSafeWalletAtom,
  useIsTxBundlingSupported,
  useSendBatchTransactions,
  useWalletDetails,
  useWalletInfo,
} from '@cowprotocol/wallet'

import { act, renderHook } from '@testing-library/react'
import { useSetOptimisticAllowance } from 'entities/optimisticAllowance/useSetOptimisticAllowance'
import { OrderTabId } from 'entities/routes/routes.atom'

import { hasBytecode } from 'modules/accountProxy'
import { useAdvancedOrdersDerivedState, useUpdateAdvancedOrdersRawState } from 'modules/advancedOrders'
import { uploadAppDataDocOrderbookApi, useAppData } from 'modules/appData'
import { useGetAmountToSignApprove } from 'modules/erc20Approve'
import { buildTradeWidgetHookPayload, callWidgetHook } from 'modules/injectedWidget'
import { emitPostedOrderEvent } from 'modules/orders'
import { useRevealOrderInOrdersTable } from 'modules/ordersTable'
import { useGeneratePermitHook, usePermitInfo } from 'modules/permit'
import { getCowSoundSend } from 'modules/sounds'
import { canonicalBatchScheduleAtom, useTradeConfirmActions, useTradePriceImpact } from 'modules/trade'

import { CowSwapAnalyticsCategory } from 'common/analytics/types'
import { useConfirmPriceImpactWithoutFee } from 'common/hooks/useConfirmPriceImpactWithoutFee'
import { TradeType } from 'common/modules/tradeNavigation'

import { useCreateTwapOrder } from './useCreateTwapOrder'
import { useEoaTwapFlowUpdater } from './useEoaTwapSigningStep'
import { useExtensibleFallbackContext } from './useExtensibleFallbackContext'
import { useTwapOrder } from './useTwapOrder'
import { useTwapOrderCreationContext } from './useTwapOrderCreationContext'

import { injectPollFundsPreHookIntoAppData } from '../composable-cow-poller/injectPollFundsPreHookIntoAppData'
import {
  ensureEoaTwapSpenderAllowance,
  getEoaTwapApprovalNeeds,
} from '../services/twap/eoa/ensureEoaTwapSpenderAllowance'
import { placeEoaTwapOrder } from '../services/twap/eoa/placeEoaTwapOrder'
import { placeSafeTwapOrder } from '../services/twap/safe/placeSafeTwapOrder'
import { EoaTwapSigningPhase, EoaTwapSigningSteps } from '../state/eoaTwapSigningStepAtom'
import { createDcaSalt } from '../utils/buildTwapOrderParamsStruct'
import { getConditionalOrderId } from '../utils/getConditionalOrderId'
import { waitForTwapEventId } from '../utils/waitForTwapEventId'

jest.mock('wagmi/actions', () => ({ getTransactionReceipt: jest.fn() }))
jest.mock('../utils/waitForTwapEventId', () => ({ waitForTwapEventId: jest.fn() }))

jest.mock('jotai', () => ({ ...jest.requireActual('jotai'), useSetAtom: jest.fn() }))
jest.mock('entities/optimisticAllowance/useSetOptimisticAllowance', () => ({
  useSetOptimisticAllowance: jest.fn(),
}))
jest.mock('wagmi', () => ({
  ...jest.requireActual('wagmi'),
  useConfig: jest.fn(() => ({})),
  useWalletClient: jest.fn(() => ({ data: { account: '0xaccount', chain: { id: 1 } } })),
}))
jest.mock('@cowprotocol/common-hooks', () => ({
  ...jest.requireActual('@cowprotocol/common-hooks'),
  useFeatureFlags: jest.fn(),
}))
jest.mock('@cowprotocol/wallet', () => ({
  ...jest.requireActual('@cowprotocol/wallet'),
  isEoaAtom: jest.requireActual('jotai').atom(true),
  isSafeAppAtom: jest.requireActual('jotai').atom(false),
  isSafeViaWcAtom: jest.requireActual('jotai').atom(false),
  isSafeWalletAtom: jest.requireActual('jotai').atom(false),
  useIsTxBundlingSupported: jest.fn(),
  useSendBatchTransactions: jest.fn(),
  useWalletDetails: jest.fn(),
  useWalletInfo: jest.fn(),
}))
jest.mock('modules/advancedOrders', () => ({
  useAdvancedOrdersDerivedState: jest.fn(),
  useUpdateAdvancedOrdersRawState: jest.fn(),
}))
jest.mock('modules/appData', () => ({ uploadAppDataDocOrderbookApi: jest.fn(), useAppData: jest.fn() }))
jest.mock('modules/erc20Approve', () => ({
  useGetAmountToSignApprove: jest.fn(),
  isMaxAmountToApprove: (amount: { quotient: { toString(): string } } | null) =>
    amount?.quotient.toString() === require('viem').maxUint256.toString(),
}))
jest.mock('modules/injectedWidget', () => ({
  buildTradeWidgetHookPayload: jest.fn(() => ({})),
  callWidgetHook: jest.fn(),
}))
jest.mock('modules/orders', () => ({ emitPostedOrderEvent: jest.fn() }))
jest.mock('modules/ordersTable', () => ({
  useRevealOrderInOrdersTable: jest.fn(() => jest.fn()),
  placedOrderHighlightAtom: jest.requireActual('modules/ordersTable/state/placedOrderHighlightAtom')
    .placedOrderHighlightAtom,
}))
jest.mock('modules/restrictedAddresses', () => ({ RestrictedAddressError: class extends Error {} }))
jest.mock('modules/zeroApproval', () => ({ shouldZeroApprove: jest.fn() }))
jest.mock('modules/permit', () => ({ useGeneratePermitHook: jest.fn(), usePermitInfo: jest.fn() }))
jest.mock('modules/sounds', () => ({ getCowSoundSend: jest.fn() }))
jest.mock('modules/trade', () => ({
  ...jest.requireActual('modules/trade/utils/tradeFlowAnalytics'),
  canonicalBatchScheduleAtom: jest.requireActual('jotai').atom(undefined),
  getOptimisticCanonicalBatchSchedule: jest.requireActual(
    'modules/trade/services/canonicalBatchSchedule/getCanonicalBatchSchedule',
  ).getOptimisticCanonicalBatchSchedule,
  useTradeConfirmActions: jest.fn(),
  useTradePriceImpact: jest.fn(),
}))
jest.mock('common/hooks/useConfirmPriceImpactWithoutFee', () => ({ useConfirmPriceImpactWithoutFee: jest.fn() }))
jest.mock('common/utils/getAreBridgeCurrencies', () => ({ getAreBridgeCurrencies: jest.fn(() => false) }))
jest.mock('./useEoaTwapSigningStep', () => ({ useEoaTwapFlowUpdater: jest.fn(() => jest.fn()) }))
jest.mock('./useExtensibleFallbackContext', () => ({ useExtensibleFallbackContext: jest.fn() }))
jest.mock('./useTwapOrder', () => ({ useTwapOrder: jest.fn() }))
jest.mock('./useTwapOrderCreationContext', () => ({ useTwapOrderCreationContext: jest.fn() }))
jest.mock('../services/twap/eoa/ensureEoaTwapSpenderAllowance', () => ({
  ...jest.requireActual('../services/twap/eoa/ensureEoaTwapSpenderAllowance'),
  ensureEoaTwapSpenderAllowance: jest.fn().mockResolvedValue(null),
  getEoaTwapApprovalNeeds: jest.fn().mockResolvedValue({ needsApproval: false, needsZeroApproval: false }),
}))
jest.mock('../services/twap/eoa/placeEoaTwapOrder', () => ({ placeEoaTwapOrder: jest.fn() }))
jest.mock('../services/twap/safe/placeSafeTwapOrder', () => ({ placeSafeTwapOrder: jest.fn() }))
jest.mock('../composable-cow-poller/injectPollFundsPreHookIntoAppData', () => ({
  injectPollFundsPreHookIntoAppData: jest.fn(async (appData) => appData),
}))
jest.mock('@cowprotocol/sdk-composable', () => {
  const actual = jest.requireActual('@cowprotocol/sdk-composable')

  return {
    ...actual,
    ComposableCowPoller: jest.fn().mockImplementation(() => ({
      getScheduleId: jest.fn(() => '0x' + '11'.repeat(32)),
    })),
  }
})
jest.mock('@cowprotocol/sdk-cow-shed', () => {
  const actual = jest.requireActual('@cowprotocol/sdk-cow-shed')

  return {
    ...actual,
    CowShedSdk: jest.fn().mockImplementation(() => ({
      getCowShedAccount: jest.fn(() => '0xproxy'),
    })),
  }
})
jest.mock('../composable-cow-poller/composable-cow-poller.constants', () => ({
  COMPOSABLE_COW_POLLER_ADDRESS: {
    1: '0xd8088f0d57dB91AC6404FB3a9723A890100a6bB3',
    100: '0xd8088f0d57dB91AC6404FB3a9723A890100a6bB3',
    11155111: '0xd8088f0d57dB91AC6404FB3a9723A890100a6bB3',
  },
}))
jest.mock('modules/accountProxy', () => ({
  ADVANCED_ORDERS_ACCOUNT_PROXY_CONFIG: {
    factoryOptions: { factoryAddress: '0xfactory' },
  },
  hasBytecode: jest.fn().mockResolvedValue(true),
  assertFactoryDeployed: jest.fn().mockResolvedValue(undefined),
}))
jest.mock('../state/twapOrdersListAtom', () => ({ addTwapOrderToListAtom: {} }))
jest.mock('../utils/buildTwapOrderParamsStruct', () => ({
  buildTwapOrderParamsStruct: jest.fn((_chainId: number, order: { startTime: number }) => ({
    staticInput: String(order.startTime),
  })),
  createDcaSalt: jest.fn(() => '0xdca0beefcafe0001' + '1'.repeat(48)),
  createTwapOrderSalt: jest.fn(() => '0xsalt'),
  assertTwapOrderSalt: jest.fn((salt: string) => salt),
}))
jest.mock('../utils/getConditionalOrderId', () => ({ getConditionalOrderId: jest.fn() }))
jest.mock('../utils/twapOrderToStruct', () => ({ twapOrderToStruct: jest.fn(() => ({})) }))

const mockedUseSetAtom = useSetAtom as jest.MockedFunction<typeof useSetAtom>
const mockedUseSetOptimisticAllowance = useSetOptimisticAllowance as jest.MockedFunction<
  typeof useSetOptimisticAllowance
>
const mockedUseCowAnalytics = useCowAnalytics as jest.MockedFunction<typeof useCowAnalytics>
const mockedUseFeatureFlags = useFeatureFlags as jest.MockedFunction<typeof useFeatureFlags>
const mockedUseSendBatchTransactions = useSendBatchTransactions as jest.MockedFunction<typeof useSendBatchTransactions>
const mockedUseWalletDetails = useWalletDetails as jest.MockedFunction<typeof useWalletDetails>
const mockedUseWalletInfo = useWalletInfo as jest.MockedFunction<typeof useWalletInfo>
const mockedUseAdvancedOrdersDerivedState = useAdvancedOrdersDerivedState as jest.MockedFunction<
  typeof useAdvancedOrdersDerivedState
>
const mockedUseUpdateAdvancedOrdersRawState = useUpdateAdvancedOrdersRawState as jest.MockedFunction<
  typeof useUpdateAdvancedOrdersRawState
>
const mockedUseAppData = useAppData as jest.MockedFunction<typeof useAppData>
const mockedCallWidgetHook = callWidgetHook as jest.MockedFunction<typeof callWidgetHook>
const mockedUseRevealOrderInOrdersTable = useRevealOrderInOrdersTable as jest.MockedFunction<
  typeof useRevealOrderInOrdersTable
>
const mockedUseGeneratePermitHook = useGeneratePermitHook as jest.MockedFunction<typeof useGeneratePermitHook>
const mockedUsePermitInfo = usePermitInfo as jest.MockedFunction<typeof usePermitInfo>
const mockedGetCowSoundSend = getCowSoundSend as jest.MockedFunction<typeof getCowSoundSend>
const mockedUseTradeConfirmActions = useTradeConfirmActions as jest.MockedFunction<typeof useTradeConfirmActions>
const mockedUseTradePriceImpact = useTradePriceImpact as jest.MockedFunction<typeof useTradePriceImpact>
const mockedUseConfirmPriceImpactWithoutFee = useConfirmPriceImpactWithoutFee as jest.MockedFunction<
  typeof useConfirmPriceImpactWithoutFee
>
const mockedUseExtensibleFallbackContext = useExtensibleFallbackContext as jest.MockedFunction<
  typeof useExtensibleFallbackContext
>
const mockedUseTwapOrder = useTwapOrder as jest.MockedFunction<typeof useTwapOrder>
const mockedUseTwapOrderCreationContext = useTwapOrderCreationContext as jest.MockedFunction<
  typeof useTwapOrderCreationContext
>
const mockedPlaceEoaTwapOrder = placeEoaTwapOrder as jest.MockedFunction<typeof placeEoaTwapOrder>
const mockedInjectPollFundsPreHookIntoAppData = injectPollFundsPreHookIntoAppData as jest.MockedFunction<
  typeof injectPollFundsPreHookIntoAppData
>
const mockedGetEoaTwapApprovalNeeds = getEoaTwapApprovalNeeds as jest.MockedFunction<typeof getEoaTwapApprovalNeeds>
const mockedEnsureEoaTwapSpenderAllowance = ensureEoaTwapSpenderAllowance as jest.MockedFunction<
  typeof ensureEoaTwapSpenderAllowance
>
const mockedGetConditionalOrderId = getConditionalOrderId as jest.MockedFunction<typeof getConditionalOrderId>
const mockedPlaceSafeTwapOrder = placeSafeTwapOrder as jest.MockedFunction<typeof placeSafeTwapOrder>
const mockedUseGetAmountToSignApprove = useGetAmountToSignApprove as jest.MockedFunction<
  typeof useGetAmountToSignApprove
>
const mockedUseWalletClient = useWalletClient as jest.MockedFunction<typeof useWalletClient>
const mockedUseEoaTwapFlowUpdater = useEoaTwapFlowUpdater as jest.MockedFunction<typeof useEoaTwapFlowUpdater>
const mockedEmitPostedOrderEvent = emitPostedOrderEvent as jest.MockedFunction<typeof emitPostedOrderEvent>
const writableIsEoaAtom = isEoaAtom as PrimitiveAtom<boolean>
const writableIsSafeAppAtom = isSafeAppAtom as PrimitiveAtom<boolean | null>
const writableIsSafeViaWcAtom = isSafeViaWcAtom as PrimitiveAtom<boolean | null>
const writableIsSafeWalletAtom = isSafeWalletAtom as PrimitiveAtom<boolean>
const writableBatchScheduleAtom = canonicalBatchScheduleAtom as PrimitiveAtom<
  { nextBatch: number; nextBatchValidTo: number; intervalSeconds: number } | undefined
>

// eslint-disable-next-line max-lines-per-function
describe('useCreateTwapOrder', () => {
  const sendEvent = jest.fn()
  const setOptimisticAllowance = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    getDefaultStore().set(writableIsEoaAtom, true)
    getDefaultStore().set(writableBatchScheduleAtom, undefined)
    getDefaultStore().set(writableIsSafeAppAtom, false)
    getDefaultStore().set(writableIsSafeViaWcAtom, false)
    jest.mocked(useIsTxBundlingSupported).mockReturnValue(true)
    jest.mocked(waitForTwapEventId).mockResolvedValue('1'.repeat(70))

    mockedUseSetAtom.mockReturnValue(jest.fn())
    mockedUseSetOptimisticAllowance.mockReturnValue(setOptimisticAllowance)
    mockedUseCowAnalytics.mockReturnValue({ sendEvent } as unknown as ReturnType<typeof useCowAnalytics>)
    mockedUseFeatureFlags.mockReturnValue({ isTwapEoaEnabled: true } as ReturnType<typeof useFeatureFlags>)
    mockedUseWalletInfo.mockReturnValue({ chainId: 1, account: '0xaccount' } as ReturnType<typeof useWalletInfo>)
    mockedUseWalletDetails.mockReturnValue({ allowsOffchainSigning: false } as ReturnType<typeof useWalletDetails>)
    getDefaultStore().set(writableIsSafeWalletAtom, false)
    mockedUseSendBatchTransactions.mockReturnValue(jest.fn())
    mockedUseAdvancedOrdersDerivedState.mockReturnValue({
      tradeType: TradeType.TWAP,
      inputCurrencyAmount: { currency: { symbol: 'SELL' } },
      outputCurrencyAmount: { currency: { symbol: 'BUY' } },
    } as ReturnType<typeof useAdvancedOrdersDerivedState>)
    mockedUseUpdateAdvancedOrdersRawState.mockReturnValue(jest.fn())
    mockedUseAppData.mockReturnValue({ appDataKeccak256: '0xappdata', fullAppData: '{}' } as ReturnType<
      typeof useAppData
    >)
    mockedUseRevealOrderInOrdersTable.mockReturnValue(jest.fn().mockResolvedValue(true))
    mockedUseGeneratePermitHook.mockReturnValue(jest.fn())
    mockedUsePermitInfo.mockReturnValue({} as ReturnType<typeof usePermitInfo>)
    mockedGetCowSoundSend.mockReturnValue({ play: jest.fn() } as unknown as ReturnType<typeof getCowSoundSend>)
    mockedUseTradeConfirmActions.mockReturnValue({
      onSign: jest.fn(),
      onSuccess: jest.fn(),
      onError: jest.fn(),
    } as unknown as ReturnType<typeof useTradeConfirmActions>)
    mockedUseTradePriceImpact.mockReturnValue({ priceImpact: undefined } as ReturnType<typeof useTradePriceImpact>)
    mockedUseConfirmPriceImpactWithoutFee.mockReturnValue({
      confirmPriceImpactWithoutFee: jest.fn().mockResolvedValue(true),
    } as unknown as ReturnType<typeof useConfirmPriceImpactWithoutFee>)
    mockedUseExtensibleFallbackContext.mockReturnValue(null)
    mockedUseTwapOrder.mockReturnValue({
      receiver: '0xreceiver',
      sellAmount: {
        currency: { address: '0xsell', name: 'SELL', symbol: 'SELL' },
        quotient: { toString: () => '1000000' },
      },
      buyAmount: { currency: { symbol: 'BUY' } },
      startTime: 0,
    } as ReturnType<typeof useTwapOrder>)
    mockedUseTwapOrderCreationContext.mockReturnValue({ chainId: 1 } as ReturnType<typeof useTwapOrderCreationContext>)
    mockedCallWidgetHook.mockResolvedValue(true)
    mockedGetConditionalOrderId.mockReturnValue('0xtwap')
    mockedPlaceEoaTwapOrder.mockResolvedValue({
      proxyAddress: '0xproxy',
      setupTxHash: '0xsetuptx',
      setupBlockNumber: 123n,
      eventId: '1'.repeat(70),
    } as Awaited<ReturnType<typeof placeEoaTwapOrder>>)
    mockedUseGetAmountToSignApprove.mockReturnValue(null)
    mockedUseWalletClient.mockReturnValue({
      data: { account: '0xaccount', chain: { id: 1 } },
    } as ReturnType<typeof useWalletClient>)
    mockedPlaceSafeTwapOrder.mockResolvedValue({ safeTxHash: '0xsafetx', safeAddress: '0xsafe' })
    ;(uploadAppDataDocOrderbookApi as jest.MockedFunction<typeof uploadAppDataDocOrderbookApi>).mockResolvedValue(
      undefined,
    )
  })

  const dcaOrder = {
    receiver: '0x0000000000000000000000000000000000000002',
    sellAmount: CurrencyAmount.fromRawAmount(USDC_MAINNET, 700_000_000n),
    buyAmount: CurrencyAmount.fromRawAmount(WRAPPED_NATIVE_CURRENCIES[1], 70_000_000_000_000_000n),
    numOfParts: 7,
    timeInterval: 86_400,
    startTime: 0,
    span: 0,
    appData: '0xappdata' as const,
  }

  it('honors finite approval for a DCA plan', async () => {
    mockedUseGetAmountToSignApprove.mockReturnValue(CurrencyAmount.fromRawAmount(USDC_MAINNET, 800_000_000n))
    mockedGetEoaTwapApprovalNeeds.mockResolvedValueOnce({ needsApproval: true, needsZeroApproval: false })
    mockedUseAdvancedOrdersDerivedState.mockReturnValue({
      ...mockedUseAdvancedOrdersDerivedState(),
      tradeType: TradeType.DCA,
    })
    mockedUseTwapOrder.mockReturnValue(dcaOrder)
    const { result } = renderHook(useCreateTwapOrder)
    await act(async () => {
      await result.current(false)
    })
    expect(buildTradeWidgetHookPayload).toHaveBeenCalledWith(expect.objectContaining({ orderType: UiOrderType.DCA }))
    expect(mockedEmitPostedOrderEvent).toHaveBeenCalledWith(expect.objectContaining({ uiOrderType: UiOrderType.DCA }))
    expect(createDcaSalt).toHaveBeenCalledTimes(1)
    expect(mockedEnsureEoaTwapSpenderAllowance).toHaveBeenCalledWith(
      expect.objectContaining({ amountToPermitOrApprove: 800_000_000n, sellTokenAmount: 700_000_000n }),
    )
    expect(mockedPlaceEoaTwapOrder).toHaveBeenCalledTimes(1)
    expect(mockedPlaceEoaTwapOrder).toHaveBeenCalledWith(
      expect.objectContaining({ twapOrder: expect.objectContaining(dcaOrder) }),
    )
  })

  it('checks the whole DCA plan for Safe approval and uses the selected amount', async () => {
    getDefaultStore().set(writableIsSafeWalletAtom, true)
    getDefaultStore().set(writableIsEoaAtom, false)
    getDefaultStore().set(writableIsSafeViaWcAtom, true)
    mockedUseExtensibleFallbackContext.mockReturnValue({} as ReturnType<typeof useExtensibleFallbackContext>)
    mockedUseGetAmountToSignApprove.mockReturnValue(dcaOrder.sellAmount)
    mockedUseAdvancedOrdersDerivedState.mockReturnValue({
      ...mockedUseAdvancedOrdersDerivedState(),
      tradeType: TradeType.DCA,
    })
    mockedUseTwapOrder.mockReturnValue(dcaOrder)
    const { result } = renderHook(useCreateTwapOrder)
    await act(async () => {
      await result.current(true)
    })
    expect(mockedUseTwapOrderCreationContext).toHaveBeenCalledWith(dcaOrder.sellAmount, 700_000_000n)
    expect(mockedPlaceSafeTwapOrder).toHaveBeenCalledWith(
      expect.objectContaining({ amountToApprove: 700_000_000n, fallbackHandlerIsNotSet: true }),
    )
    expect(mockedPlaceEoaTwapOrder).not.toHaveBeenCalled()
  })

  it.each([
    [TradeType.TWAP, CowSwapAnalyticsCategory.TWAP],
    [TradeType.DCA, CowSwapAnalyticsCategory.DCA],
  ] as const)('tracks %s category and EOA status on placement events', async (tradeType, category) => {
    mockedUseAdvancedOrdersDerivedState.mockReturnValue({
      ...mockedUseAdvancedOrdersDerivedState(),
      tradeType,
    })
    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(sendEvent).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'Place Advanced Order', allowsOffchainSigning: false, isEoaTwap: true }),
    )
    expect(sendEvent).toHaveBeenCalledWith(expect.objectContaining({ action: 'Conversion', category, isEoaTwap: true }))
    expect(sendEvent).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'Place Order', category, isEoaTwap: true }),
    )
    expect(sendEvent).toHaveBeenCalledWith(expect.objectContaining({ action: 'Sign', isEoaTwap: true }))
    expect(mockedEmitPostedOrderEvent).toHaveBeenCalledWith(
      expect.objectContaining({ isEoaTwap: true, isSafeWallet: false }),
    )
  })

  it('tracks isEoaTwap false on Safe WalletConnect TWAP placement events', async () => {
    getDefaultStore().set(writableIsSafeWalletAtom, true)
    getDefaultStore().set(writableIsEoaAtom, false)
    getDefaultStore().set(writableIsSafeViaWcAtom, true)
    mockedUseExtensibleFallbackContext.mockReturnValue({} as ReturnType<typeof useExtensibleFallbackContext>)

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(sendEvent).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'Place Advanced Order', isEoaTwap: false }),
    )
    expect(sendEvent).toHaveBeenCalledWith(expect.objectContaining({ action: 'Conversion', isEoaTwap: false }))
    expect(sendEvent).toHaveBeenCalledWith(expect.objectContaining({ action: 'Place Order', isEoaTwap: false }))
    expect(sendEvent).toHaveBeenCalledWith(expect.objectContaining({ action: 'Sign', isEoaTwap: false }))
    expect(mockedEmitPostedOrderEvent).toHaveBeenCalledWith(
      expect.objectContaining({ isEoaTwap: false, isSafeWallet: true }),
    )
  })

  it('uses the amount from useGetAmountToSignApprove for the Safe approval tx, not an unlimited amount', async () => {
    getDefaultStore().set(writableIsSafeWalletAtom, true)
    getDefaultStore().set(writableIsEoaAtom, false)
    getDefaultStore().set(writableIsSafeAppAtom, true)
    mockedUseExtensibleFallbackContext.mockReturnValue({} as ReturnType<typeof useExtensibleFallbackContext>)
    mockedUseGetAmountToSignApprove.mockReturnValue(CurrencyAmount.fromRawAmount(USDC_MAINNET, 999n))

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedPlaceSafeTwapOrder).toHaveBeenCalledWith(expect.objectContaining({ amountToApprove: 999n }))
  })

  it('places a Safe TWAP when useWalletClient has not hydrated yet', async () => {
    getDefaultStore().set(writableIsSafeWalletAtom, true)
    getDefaultStore().set(writableIsEoaAtom, false)
    getDefaultStore().set(writableIsSafeAppAtom, true)
    mockedUseExtensibleFallbackContext.mockReturnValue({} as ReturnType<typeof useExtensibleFallbackContext>)
    mockedUseWalletClient.mockReturnValue({ data: undefined } as ReturnType<typeof useWalletClient>)

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedPlaceSafeTwapOrder).toHaveBeenCalled()
    expect(mockedPlaceEoaTwapOrder).not.toHaveBeenCalled()
  })

  it.each([
    ['TWAP at the next batch', undefined, 1797868700_000, 1797868800],
    ['TWAP after a slow approval', undefined, 1797868900_000, 1797869100],
    ['DCA starting now', 0, 1797868900_000, 1797869100],
    ['DCA with a scheduled start', 1797955320, 1797868900_000, 1797955320],
    ['DCA approved after its scheduled start', 1797868800, 1797868900_000, 1797868800],
  ] as const)('encodes and hashes an EOA %s', async (_, startTime, approvedNowMs, expectedStartTime) => {
    if (startTime !== undefined) {
      mockedUseAdvancedOrdersDerivedState.mockReturnValue({
        ...mockedUseAdvancedOrdersDerivedState(),
        tradeType: TradeType.DCA,
      })
      mockedUseTwapOrder.mockReturnValue({ ...dcaOrder, startTime })
    }
    getDefaultStore().set(writableBatchScheduleAtom, {
      nextBatch: 1797868800,
      nextBatchValidTo: 1797869160,
      intervalSeconds: 300,
    })
    const dateNowSpy = jest.spyOn(Date, 'now').mockReturnValue(1797868700_000)
    mockedGetEoaTwapApprovalNeeds.mockResolvedValueOnce({ needsApproval: true, needsZeroApproval: false })
    mockedEnsureEoaTwapSpenderAllowance.mockImplementationOnce(async () => {
      dateNowSpy.mockReturnValue(approvedNowMs)
      return null
    })
    mockedGetConditionalOrderId.mockImplementation((params) => `0x${params.staticInput}`)
    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })
    dateNowSpy.mockRestore()

    expect(mockedPlaceEoaTwapOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        twapOrder: expect.objectContaining({ startTime: expectedStartTime }),
        paramsStruct: { staticInput: String(expectedStartTime) },
        twapOrderHash: `0x${expectedStartTime}`,
      }),
    )
  })

  it('starts an EOA TWAP when the setup tx mines if the batch schedule is unavailable', async () => {
    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedPlaceEoaTwapOrder).toHaveBeenCalledWith(
      expect.objectContaining({ twapOrder: expect.objectContaining({ startTime: 0 }) }),
    )
  })

  it('requests unlimited poller allowance for EOA when the form selected a full approval', async () => {
    mockedGetEoaTwapApprovalNeeds.mockResolvedValue({ needsApproval: true, needsZeroApproval: false })
    mockedUseGetAmountToSignApprove.mockReturnValue(CurrencyAmount.fromRawAmount(USDC_MAINNET, maxUint256))

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedGetEoaTwapApprovalNeeds).toHaveBeenCalledWith(
      expect.objectContaining({ amountToApprove: maxUint256, amountToCover: 1_000_000n }),
    )
    expect(mockedEnsureEoaTwapSpenderAllowance).toHaveBeenCalledWith(
      expect.objectContaining({ amountToPermitOrApprove: maxUint256, sellTokenAmount: 1_000_000n }),
    )
    expect(mockedPlaceEoaTwapOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        walletClient: expect.anything(),
        pollerPermitData: null,
      }),
    )
  })

  it('uses the amount from useGetAmountToSignApprove for the EOA poller approval, not an unlimited amount', async () => {
    mockedGetEoaTwapApprovalNeeds.mockResolvedValue({ needsApproval: true, needsZeroApproval: false })
    mockedUseGetAmountToSignApprove.mockReturnValue(CurrencyAmount.fromRawAmount(USDC_MAINNET, 2_000_000n))

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedGetEoaTwapApprovalNeeds).toHaveBeenCalledWith(
      expect.objectContaining({ amountToApprove: 2_000_000n, amountToCover: 1_000_000n }),
    )
    expect(mockedEnsureEoaTwapSpenderAllowance).toHaveBeenCalledWith(
      expect.objectContaining({ amountToPermitOrApprove: 2_000_000n, sellTokenAmount: 1_000_000n }),
    )
  })

  it('caches the confirmed poller allowance', async () => {
    mockedGetEoaTwapApprovalNeeds.mockResolvedValue({ needsApproval: true, needsZeroApproval: false })

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => result.current(false))

    expect(setOptimisticAllowance).toHaveBeenCalledWith({
      chainId: 1,
      tokenAddress: '0xsell',
      owner: '0xaccount',
      spender: '0xd8088f0d57dB91AC6404FB3a9723A890100a6bB3',
      amount: maxUint256,
      blockNumber: 123n,
    })
  })

  it('does not cache an unchanged poller allowance', async () => {
    mockedGetEoaTwapApprovalNeeds.mockResolvedValue({ needsApproval: false, needsZeroApproval: false })

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => result.current(false))

    expect(setOptimisticAllowance).not.toHaveBeenCalled()
  })

  it.each([
    { orderType: 'TWAP', order: undefined },
    { orderType: 'DCA', order: dcaOrder },
  ])('uses unlimited poller allowance for Dai-like $orderType permits', async ({ order }) => {
    const sellTokenAmount = order?.sellAmount.quotient ?? 1_000_000n
    mockedGetEoaTwapApprovalNeeds.mockResolvedValue({ needsApproval: true, needsZeroApproval: false })
    mockedUsePermitInfo.mockReturnValue({ type: 'dai-like', name: 'DAI' } as ReturnType<typeof usePermitInfo>)
    mockedUseGetAmountToSignApprove.mockReturnValue(CurrencyAmount.fromRawAmount(USDC_MAINNET, sellTokenAmount * 2n))

    if (order) {
      mockedUseAdvancedOrdersDerivedState.mockReturnValue({
        ...mockedUseAdvancedOrdersDerivedState(),
        tradeType: TradeType.DCA,
      })
      mockedUseTwapOrder.mockReturnValue(order)
    }
    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedGetEoaTwapApprovalNeeds).toHaveBeenCalledWith(
      expect.objectContaining({ amountToApprove: maxUint256, amountToCover: sellTokenAmount }),
    )
    expect(mockedEnsureEoaTwapSpenderAllowance).toHaveBeenCalledWith(
      expect.objectContaining({
        amountToPermitOrApprove: maxUint256,
        sellTokenAmount,
        approvalNeeds: expect.objectContaining({ canUsePermit: true }),
      }),
    )
  })

  it('approves the TWAP sell amount when useGetAmountToSignApprove reports no vault-relayer approval', async () => {
    mockedGetEoaTwapApprovalNeeds.mockResolvedValue({ needsApproval: true, needsZeroApproval: false })
    mockedUseGetAmountToSignApprove.mockReturnValue(CurrencyAmount.fromRawAmount(USDC_MAINNET, 0n))

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedGetEoaTwapApprovalNeeds).toHaveBeenCalledWith(
      expect.objectContaining({ amountToApprove: 1_000_000n, amountToCover: 1_000_000n }),
    )
    expect(mockedEnsureEoaTwapSpenderAllowance).toHaveBeenCalledWith(
      expect.objectContaining({ amountToPermitOrApprove: 1_000_000n, sellTokenAmount: 1_000_000n }),
    )
  })

  it.each([true, false])('skips covered poller allowance when isProxyDeployed is %s', async (isProxyDeployed) => {
    jest.mocked(hasBytecode).mockResolvedValueOnce(isProxyDeployed)
    const updateEoaTwapFlow = jest.fn()
    mockedUseEoaTwapFlowUpdater.mockReturnValue(updateEoaTwapFlow)
    mockedGetEoaTwapApprovalNeeds.mockResolvedValue({ needsApproval: false, needsZeroApproval: false })

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedEnsureEoaTwapSpenderAllowance).not.toHaveBeenCalled()
    expect(hasBytecode).toHaveBeenCalledWith(expect.anything(), '0xproxy')
    expect(updateEoaTwapFlow).toHaveBeenCalledWith(
      expect.objectContaining({
        plan: [EoaTwapSigningSteps.TwapSign, EoaTwapSigningSteps.SubmitTwap],
      }),
    )
    expect(mockedPlaceEoaTwapOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        isProxyDeployed,
        walletClient: expect.anything(),
        pollerPermitData: null,
      }),
    )
  })

  it('does not place an EOA TWAP on Solana', async () => {
    mockedUseWalletInfo.mockReturnValue({
      chainId: SupportedChainId.SOLANA,
      account: '0xaccount',
    } as ReturnType<typeof useWalletInfo>)

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedEnsureEoaTwapSpenderAllowance).not.toHaveBeenCalled()
    expect(mockedPlaceEoaTwapOrder).not.toHaveBeenCalled()
    expect(mockedInjectPollFundsPreHookIntoAppData).not.toHaveBeenCalled()
  })

  it('does not place an EOA TWAP or inject pollFunds on Mainnet when isTwapEoaEnabled is off', async () => {
    mockedUseFeatureFlags.mockReturnValue({ isTwapEoaEnabled: false } as ReturnType<typeof useFeatureFlags>)

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(mockedPlaceEoaTwapOrder).not.toHaveBeenCalled()
    expect(mockedInjectPollFundsPreHookIntoAppData).not.toHaveBeenCalled()
    expect(mockedPlaceSafeTwapOrder).not.toHaveBeenCalled()
  })

  it('keeps the EOA confirm card open after placement instead of showing the submitted screen', async () => {
    const updateEoaTwapFlow = jest.fn()
    const onSuccess = jest.fn()
    const revealOrderInOrdersTable = jest.fn().mockResolvedValue(true)
    mockedUseEoaTwapFlowUpdater.mockReturnValue(updateEoaTwapFlow)
    mockedUseTradeConfirmActions.mockReturnValue({
      onSign: jest.fn(),
      onSuccess,
      onError: jest.fn(),
    } as unknown as ReturnType<typeof useTradeConfirmActions>)
    mockedUseRevealOrderInOrdersTable.mockReturnValue(revealOrderInOrdersTable)
    mockedGetEoaTwapApprovalNeeds.mockResolvedValue({ needsApproval: false, needsZeroApproval: false })

    const { result } = renderHook(useCreateTwapOrder)

    let placementResult: boolean | undefined

    await act(async () => {
      placementResult = await result.current(false)
    })

    expect(placementResult).toBe(true)
    expect(onSuccess).not.toHaveBeenCalled()
    expect(revealOrderInOrdersTable).toHaveBeenCalledWith('1'.repeat(70), OrderTabId.OPEN)

    expect(updateEoaTwapFlow).toHaveBeenCalledWith({
      step: EoaTwapSigningSteps.Success,
      phase: EoaTwapSigningPhase.Confirmed,
      eventId: '1'.repeat(70),
      lockDismiss: false,
    })
  })

  it('shows the submitted screen and reveals the order in the signing tab for a Safe TWAP', async () => {
    const onSuccess = jest.fn()
    const revealOrderInOrdersTable = jest.fn().mockResolvedValue(false)
    getDefaultStore().set(writableIsSafeWalletAtom, true)
    getDefaultStore().set(writableIsEoaAtom, false)
    getDefaultStore().set(writableIsSafeAppAtom, true)
    mockedUseExtensibleFallbackContext.mockReturnValue({} as ReturnType<typeof useExtensibleFallbackContext>)
    mockedUseTradeConfirmActions.mockReturnValue({
      onSign: jest.fn(),
      onSuccess,
      onError: jest.fn(),
    } as unknown as ReturnType<typeof useTradeConfirmActions>)
    mockedUseRevealOrderInOrdersTable.mockReturnValue(revealOrderInOrdersTable)

    const { result } = renderHook(useCreateTwapOrder)

    await act(async () => {
      await result.current(false)
    })

    expect(onSuccess).toHaveBeenCalledWith('0xsafetx')
    expect(revealOrderInOrdersTable).toHaveBeenCalledWith('0xtwap', OrderTabId.SIGNING)
  })
  it('ignores an older Safe TWAP placement that settles after a newer one started', async () => {
    const onError = jest.fn()
    const updateEoaTwapFlow = jest.fn()
    let rejectFirstSafeRequest: () => void = () => undefined
    getDefaultStore().set(writableIsSafeWalletAtom, true)
    getDefaultStore().set(writableIsEoaAtom, false)
    getDefaultStore().set(writableIsSafeViaWcAtom, true)
    mockedUseExtensibleFallbackContext.mockReturnValue({} as ReturnType<typeof useExtensibleFallbackContext>)
    mockedUseTradeConfirmActions.mockReturnValue({
      onSign: jest.fn(),
      onSuccess: jest.fn(),
      onError,
    } as unknown as ReturnType<typeof useTradeConfirmActions>)
    mockedUseEoaTwapFlowUpdater.mockReturnValue(updateEoaTwapFlow)
    mockedPlaceSafeTwapOrder.mockImplementationOnce(
      () => new Promise((_resolve, reject) => (rejectFirstSafeRequest = () => reject(new Error('User rejected')))),
    )
    mockedPlaceSafeTwapOrder.mockImplementationOnce(() => new Promise(() => undefined))

    const { result } = renderHook(useCreateTwapOrder)
    let firstPlacement: Promise<boolean | undefined> = Promise.resolve(undefined)

    await act(async () => {
      firstPlacement = result.current(false)
    })
    await act(async () => {
      void result.current(false)
    })
    await act(async () => {
      rejectFirstSafeRequest()
      await firstPlacement
    })

    expect(onError).not.toHaveBeenCalled()
    expect(updateEoaTwapFlow).not.toHaveBeenCalledWith(null)
  })
  it('keeps an older Safe TWAP placement that succeeds late from resetting the newer form', async () => {
    const onSuccess = jest.fn()
    const updateAdvancedOrdersState = jest.fn()
    let signFirstSafeRequest: () => void = () => undefined
    getDefaultStore().set(writableIsSafeWalletAtom, true)
    getDefaultStore().set(writableIsEoaAtom, false)
    getDefaultStore().set(writableIsSafeViaWcAtom, true)
    mockedUseExtensibleFallbackContext.mockReturnValue({} as ReturnType<typeof useExtensibleFallbackContext>)
    mockedUseTradeConfirmActions.mockReturnValue({
      onSign: jest.fn(),
      onSuccess,
      onError: jest.fn(),
    } as unknown as ReturnType<typeof useTradeConfirmActions>)
    mockedUseUpdateAdvancedOrdersRawState.mockReturnValue(updateAdvancedOrdersState)
    mockedPlaceSafeTwapOrder.mockImplementationOnce(
      () =>
        new Promise(
          (resolve) => (signFirstSafeRequest = () => resolve({ safeTxHash: '0xstaletx', safeAddress: '0xsafe' })),
        ),
    )
    mockedPlaceSafeTwapOrder.mockImplementationOnce(() => new Promise(() => undefined))

    const { result } = renderHook(useCreateTwapOrder)
    let firstPlacement: Promise<boolean | undefined> = Promise.resolve(undefined)

    await act(async () => {
      firstPlacement = result.current(false)
    })
    await act(async () => {
      void result.current(false)
    })
    await act(async () => {
      signFirstSafeRequest()
      await firstPlacement
    })

    expect(onSuccess).not.toHaveBeenCalled()
    expect(updateAdvancedOrdersState).not.toHaveBeenCalled()
  })
})
