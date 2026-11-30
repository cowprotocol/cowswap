import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { Currency } from '@cowprotocol/currency'

import { act, renderHook } from '@testing-library/react'

import { Field } from 'legacy/state/types'

import { useCloseTokenSelectWidget } from './useCloseTokenSelectWidget'
import { useOpenTokenSelectWidget } from './useOpenTokenSelectWidget'
import { useUpdateSelectTokenWidgetState } from './useUpdateSelectTokenWidgetState'

jest.mock('@cowprotocol/common-hooks', () => ({ useIsBridgingEnabled: () => false }))
jest.mock('modules/trade', () => ({ useTradeTypeInfo: () => undefined }))
jest.mock('common/modules/tradeNavigation', () => ({
  TradeType: { LIMIT_ORDER: 'LIMIT_ORDER', ADVANCED_ORDERS: 'ADVANCED_ORDERS' },
  useTradeTypeInfoFromUrl: () => undefined,
}))
jest.mock('./useCloseTokenSelectWidget')
jest.mock('./useUpdateSelectTokenWidgetState')

const mockedUseCloseTokenSelectWidget = useCloseTokenSelectWidget as jest.MockedFunction<
  typeof useCloseTokenSelectWidget
>
const mockedUseUpdateSelectTokenWidgetState = useUpdateSelectTokenWidgetState as jest.MockedFunction<
  typeof useUpdateSelectTokenWidgetState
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

  beforeEach(() => {
    jest.clearAllMocks()

    closeTokenSelectWidget = jest.fn()
    mockedUseCloseTokenSelectWidget.mockReturnValue(closeTokenSelectWidget)
    mockedUseUpdateSelectTokenWidgetState.mockReturnValue(jest.fn())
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
})
