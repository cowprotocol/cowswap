import { CurrencyAmount, Token } from '@cowprotocol/currency'
import { UiOrderType } from '@cowprotocol/types'

import type { WaitAndSaveVolumeFee } from 'legacy/state/orders/actions'

import { emitPostedOrderEvent } from 'modules/orders'
import { handlePermit } from 'modules/permit'

import { TradeFlowContext } from '../../types/TradeFlowContext'

import { swapFlow } from './index'

jest.mock('modules/permit', () => ({
  callDataContainsPermitSigner: jest.fn().mockReturnValue(false),
  handlePermit: jest.fn().mockResolvedValue({ fullAppData: '{}', doc: {} }),
}))
jest.mock('modules/injectedWidget', () => {
  class WidgetHookDeclineError extends Error {}
  return { WidgetHookDeclineError }
})
jest.mock('modules/orders', () => ({ emitPostedOrderEvent: jest.fn() }))
jest.mock('modules/trade/utils/addPendingOrderStep', () => ({ addPendingOrderStep: jest.fn() }))
jest.mock('modules/trade/utils/logger', () => ({ logTradeFlow: jest.fn() }))
jest.mock('modules/tradeQuote', () => ({ assertValidBridgeRecipient: jest.fn() }))
jest.mock('legacy/state/orders/utils', () => ({ partialOrderUpdate: jest.fn() }))
jest.mock('legacy/utils/trade', () => ({
  mapUnsignedOrderToOrder: jest.fn().mockReturnValue({ id: '0xorder' }),
  wrapErrorInOperatorError: (fn: () => unknown) => fn(),
}))
jest.mock('tradingSdk/tradingSdk', () => ({ tradingSdk: { getPreSignTransaction: jest.fn() } }))
jest.mock('wagmi/actions', () => ({ sendTransaction: jest.fn() }))

const mockHandlePermit = handlePermit as jest.MockedFunction<typeof handlePermit>
const { addPendingOrderStep } = jest.requireMock('modules/trade/utils/addPendingOrderStep') as {
  addPendingOrderStep: jest.Mock
}

describe('swapFlow - Send analytics payload', () => {
  const sellToken = new Token(1, '0x1111111111111111111111111111111111111111', 18, 'SELL', 'Sell Token')
  const buyToken = new Token(1, '0x2222222222222222222222222222222222222222', 18, 'BUY', 'Buy Token')
  const inputAmount = CurrencyAmount.fromRawAmount(sellToken, '1000000000000000000')
  const outputAmount = CurrencyAmount.fromRawAmount(buyToken, '2000000000000000000')

  const analytics = {
    trade: jest.fn(),
    sign: jest.fn(),
    error: jest.fn(),
  }

  const postSwapOrderFromQuote = jest.fn().mockResolvedValue({
    orderId: '0xorder',
    signature: '0xsig',
    signingScheme: 'eip712',
    orderToSign: {},
  })

  const VOLUME_FEE: WaitAndSaveVolumeFee = {
    token: { numerator: '1', denominator: '2' },
    fiat: { numerator: '3', denominator: '4' },
  }

  function buildTradeContext(
    waitAndSaveNextBatch?: number,
    waitAndSaveVolumeFee?: WaitAndSaveVolumeFee,
  ): TradeFlowContext {
    return {
      context: { chainId: 1, inputAmount, outputAmount },
      callbacks: {
        addBridgeOrder: jest.fn(),
        closeModals: jest.fn(),
        dispatch: jest.fn(),
        getCachedPermit: jest.fn().mockResolvedValue(undefined),
        setSigningStep: jest.fn(),
      },
      flags: { allowsOffchainSigning: true },
      orderParams: {
        account: '0xaccount',
        allowsOffchainSigning: true,
        appData: { fullAppData: '{}', doc: {} },
        isSafeWallet: false,
        kind: 'sell',
        quoteId: 123,
        recipient: '0xaccount',
        recipientAddressOrName: '0xaccount',
        validTo: 1700000000,
        waitAndSaveNextBatch,
        waitAndSaveVolumeFee,
      },
      tradeFlowAnalyticsContext: {
        account: '0xaccount',
        marketLabel: 'SELL,BUY',
        orderType: UiOrderType.SWAP,
      },
      tradeConfirmActions: { onError: jest.fn(), onSign: jest.fn(), onSuccess: jest.fn() },
      tradeQuote: { postSwapOrderFromQuote },
      tradeQuoteState: {},
      typedHooks: undefined,
    } as unknown as TradeFlowContext
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockHandlePermit.mockResolvedValue({ fullAppData: '{}', doc: {} } as never)
    postSwapOrderFromQuote.mockResolvedValue({
      orderId: '0xorder',
      signature: '0xsig',
      signingScheme: 'eip712',
      orderToSign: {},
    })
  })

  it('forwards quoteId and allowsOffchainSigning to the Send analytics event', async () => {
    await swapFlow(
      buildTradeContext(),
      { priceImpact: undefined } as never,
      jest.fn().mockResolvedValue(true),
      analytics as never,
    )

    expect(analytics.trade).toHaveBeenCalledWith(expect.objectContaining({ quoteId: 123, allowsOffchainSigning: true }))
  })

  it('stamps the Wait & Save batch onto the pending order', async () => {
    await swapFlow(
      buildTradeContext(1_700_000_200),
      { priceImpact: undefined } as never,
      jest.fn().mockResolvedValue(true),
      analytics as never,
    )

    expect(addPendingOrderStep).toHaveBeenCalledWith(
      expect.objectContaining({
        order: expect.objectContaining({ waitAndSaveNextBatch: 1_700_000_200 }),
      }),
      expect.anything(),
    )
  })

  it('does not stamp a batch when Wait & Save produced no schedule', async () => {
    await swapFlow(
      buildTradeContext(),
      { priceImpact: undefined } as never,
      jest.fn().mockResolvedValue(true),
      analytics as never,
    )

    const pendingOrder = addPendingOrderStep.mock.calls[0][0].order as {
      waitAndSaveNextBatch?: number
      waitAndSaveVolumeFee?: WaitAndSaveVolumeFee
    }
    expect(pendingOrder.waitAndSaveNextBatch).toBeUndefined()
    expect(pendingOrder.waitAndSaveVolumeFee).toBeUndefined()
  })

  it('stamps the Wait & Save volume fee onto the pending order', async () => {
    await swapFlow(
      buildTradeContext(undefined, VOLUME_FEE),
      { priceImpact: undefined } as never,
      jest.fn().mockResolvedValue(true),
      analytics as never,
    )

    expect(addPendingOrderStep).toHaveBeenCalledWith(
      expect.objectContaining({
        order: expect.objectContaining({ waitAndSaveVolumeFee: VOLUME_FEE }),
      }),
      expect.anything(),
    )
  })

  it.each([true, false])('sends isSafeWallet %s with the posted order', async (isSafeWallet) => {
    const tradeContext = buildTradeContext()

    await swapFlow(
      { ...tradeContext, orderParams: { ...tradeContext.orderParams, isSafeWallet } } as TradeFlowContext,
      { priceImpact: undefined } as never,
      jest.fn().mockResolvedValue(true),
      analytics as never,
    )

    expect(emitPostedOrderEvent).toHaveBeenCalledWith(expect.objectContaining({ isSafeWallet }))
  })
})
