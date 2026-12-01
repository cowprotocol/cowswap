import { ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import { canSameWalletCoverNamespace, connectSameWalletForNamespace } from './connectSameWalletForNamespace'

jest.mock('@reown/appkit-controllers', () => ({
  ConnectionController: { connectExternal: jest.fn() },
  ConnectorController: {
    getEnabledNamespaces: jest.fn(),
    isConnected: jest.fn(),
    getConnectorId: jest.fn(),
    getConnector: jest.fn(),
    getConnectors: jest.fn(),
  },
}))

const connectExternalMock = ConnectionController.connectExternal as jest.Mock
const getEnabledNamespacesMock = ConnectorController.getEnabledNamespaces as jest.Mock
const isConnectedMock = ConnectorController.isConnected as jest.Mock
const getConnectorIdMock = ConnectorController.getConnectorId as jest.Mock
const getConnectorMock = ConnectorController.getConnector as jest.Mock
const getConnectorsMock = ConnectorController.getConnectors as jest.Mock

const phantomOnSolana = { id: 'phantom-solana', type: 'ANNOUNCED', name: 'Phantom', chain: 'solana' }
const phantomOnEvm = {
  id: 'app.phantom',
  type: 'ANNOUNCED',
  name: 'Phantom',
  chain: 'eip155',
  info: { rdns: 'app.phantom' },
}

describe('canSameWalletCoverNamespace', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    getEnabledNamespacesMock.mockReturnValue(['eip155', 'solana'])
    isConnectedMock.mockImplementation((namespace: string) => namespace === 'solana')
    getConnectorIdMock.mockReturnValue(phantomOnSolana.id)
    getConnectorMock.mockReturnValue(phantomOnSolana)
    getConnectorsMock.mockReturnValue([
      { name: 'Phantom', type: 'MULTI_CHAIN', connectors: [phantomOnSolana, phantomOnEvm] },
    ])
  })

  it('covers a namespace the connected wallet registers a connector for', () => {
    expect(canSameWalletCoverNamespace('eip155')).toBe(true)
  })

  it('covers a namespace that already has its own connection', () => {
    isConnectedMock.mockReturnValue(true)
    getConnectorsMock.mockReturnValue([])

    expect(canSameWalletCoverNamespace('eip155')).toBe(true)
  })

  it('does not cover a namespace the connected single-family wallet has no connector for', () => {
    // Squads on Solana: one connector, no merged group, nothing to carry over to eip155
    getConnectorsMock.mockReturnValue([{ id: 'squads', name: 'Squads', chain: 'solana' }])

    expect(canSameWalletCoverNamespace('eip155')).toBe(false)
  })
})

describe('connectSameWalletForNamespace', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    getEnabledNamespacesMock.mockReturnValue(['eip155', 'solana'])
    isConnectedMock.mockImplementation((namespace: string) => namespace === 'solana')
    getConnectorIdMock.mockReturnValue(phantomOnSolana.id)
    getConnectorMock.mockReturnValue(phantomOnSolana)
    getConnectorsMock.mockReturnValue([
      { name: 'Phantom', type: 'MULTI_CHAIN', connectors: [phantomOnSolana, phantomOnEvm] },
    ])
  })

  it('connects the wallet of the other namespace by its connector for the target one', async () => {
    await expect(connectSameWalletForNamespace('eip155')).resolves.toBe(true)

    expect(connectExternalMock).toHaveBeenCalledWith(
      expect.objectContaining({ id: phantomOnEvm.id, type: phantomOnEvm.type, chain: 'eip155' }),
      'eip155',
    )
  })

  it('does nothing when the connected wallet has no connector for the target namespace', async () => {
    getConnectorsMock.mockReturnValue([{ ...phantomOnSolana, connectors: undefined }])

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

  it('finds the group whose canonical name differs from the connected connector name', async () => {
    // AppKit groups under getConnectorName() ('Trust Wallet' -> 'Trust') but names the group after
    // whichever namespace registered first, so the group name need not match the connected one.
    const trustOnSolana = { id: 'trust-solana', type: 'ANNOUNCED', name: 'Trust', chain: 'solana' }
    const trustOnEvm = { id: 'com.trustwallet.app', type: 'ANNOUNCED', name: 'Trust Wallet', chain: 'eip155' }

    getConnectorIdMock.mockReturnValue(trustOnSolana.id)
    getConnectorMock.mockReturnValue(trustOnSolana)
    getConnectorsMock.mockReturnValue([
      { name: 'Trust Wallet', type: 'MULTI_CHAIN', connectors: [trustOnEvm, trustOnSolana] },
    ])

    await expect(connectSameWalletForNamespace('eip155')).resolves.toBe(true)

    expect(connectExternalMock).toHaveBeenCalledWith(
      expect.objectContaining({ id: trustOnEvm.id, chain: 'eip155' }),
      'eip155',
    )
  })

  it('never connects the merged multi-chain placeholder, which cannot sign on either namespace', async () => {
    // getConnectorsByNamespace() shape: merged within one namespace, so `chain` is a placeholder and
    // there is no provider. Connecting it wires the namespace to something that cannot sign.
    getConnectorsMock.mockReturnValue([
      { name: 'Phantom', type: 'MULTI_CHAIN', chain: 'eip155', id: phantomOnSolana.id, connectors: undefined },
    ])

    await expect(connectSameWalletForNamespace('eip155')).resolves.toBe(false)
    expect(connectExternalMock).not.toHaveBeenCalled()
  })
})
