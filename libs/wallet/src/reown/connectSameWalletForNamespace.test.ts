import { ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import { connectSameWalletForNamespace } from './connectSameWalletForNamespace'

jest.mock('@reown/appkit-controllers', () => ({
  ConnectionController: { connectExternal: jest.fn() },
  ConnectorController: {
    getEnabledNamespaces: jest.fn(),
    isConnected: jest.fn(),
    getConnectorId: jest.fn(),
    getConnector: jest.fn(),
    getConnectorsByNamespace: jest.fn(),
  },
}))

const connectExternalMock = ConnectionController.connectExternal as jest.Mock
const getEnabledNamespacesMock = ConnectorController.getEnabledNamespaces as jest.Mock
const isConnectedMock = ConnectorController.isConnected as jest.Mock
const getConnectorIdMock = ConnectorController.getConnectorId as jest.Mock
const getConnectorMock = ConnectorController.getConnector as jest.Mock
const getConnectorsByNamespaceMock = ConnectorController.getConnectorsByNamespace as jest.Mock

const phantomOnSolana = { id: 'phantom-solana', type: 'ANNOUNCED', name: 'Phantom', chain: 'solana' }
const phantomOnEvm = {
  id: 'app.phantom',
  type: 'ANNOUNCED',
  name: 'Phantom',
  chain: 'eip155',
  info: { rdns: 'app.phantom' },
}

describe('connectSameWalletForNamespace', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    getEnabledNamespacesMock.mockReturnValue(['eip155', 'solana'])
    isConnectedMock.mockImplementation((namespace: string) => namespace === 'solana')
    getConnectorIdMock.mockReturnValue(phantomOnSolana.id)
    getConnectorMock.mockReturnValue(phantomOnSolana)
    getConnectorsByNamespaceMock.mockReturnValue([phantomOnEvm])
  })

  it('connects the wallet of the other namespace by its connector for the target one', async () => {
    await expect(connectSameWalletForNamespace('eip155')).resolves.toBe(true)

    expect(connectExternalMock).toHaveBeenCalledWith(
      expect.objectContaining({ id: phantomOnEvm.id, type: phantomOnEvm.type, chain: 'eip155' }),
      'eip155',
    )
  })

  it('does nothing when the connected wallet has no connector for the target namespace', async () => {
    getConnectorsByNamespaceMock.mockReturnValue([{ ...phantomOnEvm, name: 'MetaMask' }])

    await expect(connectSameWalletForNamespace('eip155')).resolves.toBe(false)
    expect(connectExternalMock).not.toHaveBeenCalled()
  })

  it('does nothing when no other namespace is connected', async () => {
    isConnectedMock.mockReturnValue(false)

    await expect(connectSameWalletForNamespace('eip155')).resolves.toBe(false)
    expect(connectExternalMock).not.toHaveBeenCalled()
  })

  it('ignores a connection in the namespace it is asked to connect', async () => {
    isConnectedMock.mockImplementation((namespace: string) => namespace === 'eip155')

    await expect(connectSameWalletForNamespace('eip155')).resolves.toBe(false)
    expect(connectExternalMock).not.toHaveBeenCalled()
  })
})
