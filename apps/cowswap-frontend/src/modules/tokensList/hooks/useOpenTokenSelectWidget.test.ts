import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { Currency } from '@cowprotocol/currency'

import { act, renderHook } from '@testing-library/react'

import { Field } from 'legacy/state/types'

import { CrossChainFamilySwitchState, useCrossChainFamilySwitch } from 'common/hooks/useCrossChainFamilySwitch'

import { useCloseTokenSelectWidget } from './useCloseTokenSelectWidget'
import { useOpenTokenSelectWidget } from './useOpenTokenSelectWidget'
import { useUpdateSelectTokenWidgetState } from './useUpdateSelectTokenWidgetState'

jest.mock('@cowprotocol/common-hooks', () => ({ useIsBridgingEnabled: () => false }))
jest.mock('modules/trade', () => ({ useTradeTypeInfo: () => undefined }))
jest.mock('common/modules/tradeNavigation', () => ({
  TradeType: { LIMIT_ORDER: 'LIMIT_ORDER', ADVANCED_ORDERS: 'ADVANCED_ORDERS' },
  useTradeTypeInfoFromUrl: () => undefined,
}))
jest.mock('common/hooks/useCrossChainFamilySwitch', () => ({
  CrossChainFamilySwitchState: {
    NOT_NEEDED: 'NOT_NEEDED',
    NOT_CONFIRMED: 'NOT_CONFIRMED',
    DISCONNECT_FAILED: 'DISCONNECT_FAILED',
    FINISHED: 'FINISHED',
  },
  useCrossChainFamilySwitch: jest.fn(),
}))
jest.mock('./useCloseTokenSelectWidget')
jest.mock('./useUpdateSelectTokenWidgetState')

const mockedUseCloseTokenSelectWidget = useCloseTokenSelectWidget as jest.MockedFunction<
  typeof useCloseTokenSelectWidget
>
const mockedUseUpdateSelectTokenWidgetState = useUpdateSelectTokenWidgetState as jest.MockedFunction<
  typeof useUpdateSelectTokenWidgetState
>
const mockedUseCrossChainFamilySwitch = useCrossChainFamilySwitch as jest.MockedFunction<
  typeof useCrossChainFamilySwitch
>

const evmToken = { chainId: SupportedChainId.MAINNET } as Currency
const solanaToken = { chainId: SupportedChainId.SOLANA } as Currency

async function selectSellToken(selectedToken: Currency, newToken: Currency): Promise<jest.Mock> {
  const onSelectToken = jest.fn()
  const { result } = renderHook(() => useOpenTokenSelectWidget())

  act(() => {
    result.current(selectedToken, Field.INPUT, undefined, onSelectToken)
  })

  const [{ onSelectToken: widgetOnSelectToken }] =
    mockedUseUpdateSelectTokenWidgetState.mock.results[0].value.mock.calls[0]

  await act(async () => {
    await widgetOnSelectToken(newToken)
  })

  return onSelectToken
}

describe('useOpenTokenSelectWidget', () => {
  let closeTokenSelectWidget: jest.Mock
  let crossChainFamilySwitch: jest.Mock

  beforeEach(() => {
    jest.clearAllMocks()

    closeTokenSelectWidget = jest.fn()
    crossChainFamilySwitch = jest.fn().mockResolvedValue(CrossChainFamilySwitchState.NOT_NEEDED)
    mockedUseCloseTokenSelectWidget.mockReturnValue(closeTokenSelectWidget)
    mockedUseUpdateSelectTokenWidgetState.mockReturnValue(jest.fn())
    mockedUseCrossChainFamilySwitch.mockReturnValue(crossChainFamilySwitch)
  })

  it('selects a sell token from another chain family without asking to reconnect', async () => {
    const onSelectToken = await selectSellToken(evmToken, solanaToken)

    expect(onSelectToken).toHaveBeenCalledWith(solanaToken)
    expect(closeTokenSelectWidget).toHaveBeenCalledWith({ overrideForceLock: true })
  })

  it('selects a sell token from the same chain family', async () => {
    const onSelectToken = await selectSellToken(evmToken, evmToken)

    expect(onSelectToken).toHaveBeenCalledWith(evmToken)
  })

  it('keeps the sell token when the user declines disconnecting a single-family wallet', async () => {
    crossChainFamilySwitch.mockResolvedValue(CrossChainFamilySwitchState.NOT_CONFIRMED)

    const onSelectToken = await selectSellToken(evmToken, solanaToken)

    expect(onSelectToken).not.toHaveBeenCalled()
    expect(closeTokenSelectWidget).not.toHaveBeenCalled()
  })

  it('applies the sell token once the single-family wallet was disconnected', async () => {
    crossChainFamilySwitch.mockResolvedValue(CrossChainFamilySwitchState.FINISHED)

    const onSelectToken = await selectSellToken(evmToken, solanaToken)

    expect(onSelectToken).toHaveBeenCalledWith(solanaToken)
  })

  it('does not disconnect for a buy token in the other chain family', async () => {
    const onSelectToken = jest.fn()
    const { result } = renderHook(() => useOpenTokenSelectWidget())

    act(() => {
      result.current(evmToken, Field.OUTPUT, undefined, onSelectToken)
    })

    const [{ onSelectToken: widgetOnSelectToken }] =
      mockedUseUpdateSelectTokenWidgetState.mock.results[0].value.mock.calls[0]

    await act(async () => {
      await widgetOnSelectToken(solanaToken)
    })

    expect(crossChainFamilySwitch).not.toHaveBeenCalled()
    expect(onSelectToken).toHaveBeenCalledWith(solanaToken)
  })
})
