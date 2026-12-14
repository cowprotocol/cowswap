import { ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import { connectWidgetSolanaWallet, whenWidgetSolanaWalletSettled } from './connectWidgetSolanaWallet'
import { WIDGET_SOLANA_WALLET_NAME } from './WidgetSolanaStandardWallet'

jest.mock('@reown/appkit-common', () => ({ ConstantsUtil: { CHAIN: { SOLANA: 'solana' } } }))

jest.mock('@reown/appkit-controllers', () => ({
  ChainController: { getNetworkData: jest.fn(() => ({ caipNetwork: { id: 'solana-mainnet' } })) },
  ConnectionController: { connectExternal: jest.fn() },
  ConnectorController: { getConnectorsByNamespace: jest.fn(), subscribe: jest.fn() },
}))

jest.mock('./WidgetSolanaStandardWallet', () => ({ WIDGET_SOLANA_WALLET_NAME: 'CoW Widget' }))

const connectExternalMock = ConnectionController.connectExternal as jest.Mock
const getConnectorsByNamespaceMock = ConnectorController.getConnectorsByNamespace as jest.Mock
const subscribeMock = ConnectorController.subscribe as jest.Mock

const WIDGET_CONNECTOR = { id: 'cow-widget-solana', type: 'ANNOUNCED', name: WIDGET_SOLANA_WALLET_NAME, provider: {} }

/** Resolves to true when `promise` settles before the next few macrotasks. */
function hasSettled(promise: Promise<void>): Promise<boolean> {
  return Promise.race([
    promise.then(() => true),
    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 10)),
  ])
}

describe('connectWidgetSolanaWallet', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    getConnectorsByNamespaceMock.mockReturnValue([WIDGET_CONNECTOR])
    subscribeMock.mockReturnValue(() => void 0)
  })

  it('does not report the connection as settled while the host has not answered', async () => {
    connectExternalMock.mockReturnValue(new Promise(() => void 0))

    connectWidgetSolanaWallet()

    await expect(hasSettled(whenWidgetSolanaWalletSettled())).resolves.toBe(false)
  })

  it('reports the connection as settled once the host answered', async () => {
    let answer: () => void = () => void 0
    connectExternalMock.mockReturnValue(new Promise<void>((resolve) => (answer = resolve)))

    connectWidgetSolanaWallet()
    const settled = whenWidgetSolanaWalletSettled()
    answer()

    await expect(hasSettled(settled)).resolves.toBe(true)
  })

  it('reports the connection as settled when the host refused', async () => {
    connectExternalMock.mockRejectedValue(new Error('User rejected the request'))

    connectWidgetSolanaWallet()

    await expect(hasSettled(whenWidgetSolanaWalletSettled())).resolves.toBe(true)
  })

  it('releases waiters when the attempt is torn down before a connector appeared', async () => {
    getConnectorsByNamespaceMock.mockReturnValue([])

    const stop = connectWidgetSolanaWallet()
    const settled = whenWidgetSolanaWalletSettled()
    stop()

    await expect(hasSettled(settled)).resolves.toBe(true)
  })
})
