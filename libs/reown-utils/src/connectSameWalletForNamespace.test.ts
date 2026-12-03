import { ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import { canSameWalletCoverNamespace, connectSameWalletForNamespace } from './connectSameWalletForNamespace'

let mockIsMobile = false

jest.mock('@cowprotocol/common-utils', () => ({
  ...jest.requireActual('@cowprotocol/common-utils'),
  get isMobile() {
    return mockIsMobile
  },
}))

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

const WALLET_CONNECT_ID = 'walletConnect'

const phantomOnSolana = { id: 'phantom-solana', type: 'ANNOUNCED', name: 'Phantom', chain: 'solana' }
const phantomOnEvm = {
  id: 'app.phantom',
  type: 'ANNOUNCED',
  name: 'Phantom',
  chain: 'eip155',
  info: { rdns: 'app.phantom' },
}

/**
 * Both adapters build one of these for their own namespace from the same universal provider, all
 * under the same id and name, so they always merge into one multi-chain group no matter which
 * wallet is on the other end. `provider.session` is what tells those wallets apart.
 */
interface WalletConnectSession {
  namespaces: Record<string, { accounts: string[] }>
  peer?: { metadata: { name: string } }
}

function walletConnectOn(chain: string, session?: WalletConnectSession): Record<string, unknown> {
  return {
    id: WALLET_CONNECT_ID,
    type: 'WALLET_CONNECT',
    name: 'WalletConnect',
    chain,
    provider: session ? { session } : {},
  }
}

// Trust approves both families; MetaMask approves eip155 only.
const TRUST_SESSION: WalletConnectSession = {
  namespaces: { solana: { accounts: ['solana:mainnet:t45kYh'] }, eip155: { accounts: ['eip155:1:0x1111'] } },
  peer: { metadata: { name: 'Trust Wallet' } },
}
const METAMASK_SESSION: WalletConnectSession = {
  namespaces: { eip155: { accounts: ['eip155:1:0x1111'] } },
  peer: { metadata: { name: 'MetaMask Wallet' } },
}

const metaMaskOnEvm = {
  id: 'io.metamask',
  type: 'ANNOUNCED',
  name: 'MetaMask',
  chain: 'eip155',
  info: { rdns: 'io.metamask' },
}
const metaMaskOnSolana = { id: 'MetaMask', type: 'ANNOUNCED', name: 'MetaMask', chain: 'solana' }

function walletConnectGroup(session?: WalletConnectSession): Record<string, unknown> {
  return {
    name: 'WalletConnect',
    type: 'MULTI_CHAIN',
    connectors: [walletConnectOn('solana', session), walletConnectOn('eip155', session)],
  }
}

describe('canSameWalletCoverNamespace', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockIsMobile = false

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

  describe('MetaMask, which only carries the other namespace as the desktop extension', () => {
    function connectMetaMaskInBothNamespaces(): void {
      getConnectorIdMock.mockReturnValue(metaMaskOnSolana.id)
      getConnectorMock.mockReturnValue(metaMaskOnSolana)
      getConnectorsMock.mockReturnValue([
        { name: 'MetaMask', type: 'MULTI_CHAIN', connectors: [metaMaskOnSolana, metaMaskOnEvm] },
      ])
    }

    it('covers the other namespace as the extension, which registers a connector for it', () => {
      connectMetaMaskInBothNamespaces()

      expect(canSameWalletCoverNamespace('eip155')).toBe(true)
    })

    it('does not cover the other namespace in the in-app browser', () => {
      // Same dual-namespace registration as above: only the mobile device tells the in-app
      // browser, which cannot carry the connection across, apart from the extension that can.
      mockIsMobile = true
      connectMetaMaskInBothNamespaces()

      expect(canSameWalletCoverNamespace('eip155')).toBe(false)
    })

    it('recognises MetaMask over WalletConnect by the session peer', () => {
      // Same approved namespaces as Trust below, so only the peer's name keeps it off the
      // seamless path — which is what makes this a test of the MetaMask rule and not of the
      // session check that already covers MetaMask's real sessions.
      const metaMaskApprovingBoth: WalletConnectSession = {
        namespaces: TRUST_SESSION.namespaces,
        peer: { metadata: { name: 'MetaMask Wallet' } },
      }

      getConnectorIdMock.mockReturnValue(WALLET_CONNECT_ID)
      getConnectorMock.mockReturnValue(walletConnectOn('solana', metaMaskApprovingBoth))
      getConnectorsMock.mockReturnValue([walletConnectGroup(metaMaskApprovingBoth)])

      expect(canSameWalletCoverNamespace('eip155')).toBe(false)
    })

    it('leaves another multi-chain wallet on the seamless path', () => {
      // The default Phantom setup from `beforeEach` — guards the rule against matching too widely
      expect(canSameWalletCoverNamespace('eip155')).toBe(true)
    })

    it('leaves another multi-chain wallet on the seamless path on mobile too', () => {
      // Phantom's own in-app browser does carry the connection across, so the device alone must
      // not decide it — guards the mobile half of the rule the same way
      mockIsMobile = true

      expect(canSameWalletCoverNamespace('eip155')).toBe(true)
    })
  })

  describe('over WalletConnect, where a connector exists for every namespace', () => {
    beforeEach(() => {
      getConnectorIdMock.mockReturnValue(WALLET_CONNECT_ID)
    })

    it('covers a namespace the peer wallet approved in the session', () => {
      // Trust over WalletConnect: both families approved, so the seamless path stays available
      getConnectorMock.mockReturnValue(walletConnectOn('solana', TRUST_SESSION))
      getConnectorsMock.mockReturnValue([walletConnectGroup(TRUST_SESSION)])

      expect(canSameWalletCoverNamespace('eip155')).toBe(true)
    })

    it('does not cover a namespace missing from the session', () => {
      // MetaMask over WalletConnect: connected on eip155 and approving nothing else, so asking it
      // for Solana would leave that namespace accountless and bounce the app back to the EVM chain
      isConnectedMock.mockImplementation((namespace: string) => namespace === 'eip155')
      getConnectorMock.mockReturnValue(walletConnectOn('eip155', METAMASK_SESSION))
      getConnectorsMock.mockReturnValue([walletConnectGroup(METAMASK_SESSION)])

      expect(canSameWalletCoverNamespace('solana')).toBe(false)
    })

    it('does not cover an approved namespace that carries no account', () => {
      // Wrapped in `namespaces`, or this passes because the namespace is absent rather than
      // because its account list is empty — which is the thing under test.
      const pending = { namespaces: { eip155: { accounts: [] } } }

      getConnectorMock.mockReturnValue(walletConnectOn('solana', pending))
      getConnectorsMock.mockReturnValue([walletConnectGroup(pending)])

      expect(canSameWalletCoverNamespace('eip155')).toBe(false)
    })

    it('does not cover anything when the session cannot be read', () => {
      getConnectorMock.mockReturnValue(walletConnectOn('solana'))
      getConnectorsMock.mockReturnValue([walletConnectGroup()])

      expect(canSameWalletCoverNamespace('eip155')).toBe(false)
    })
  })
})

describe('connectSameWalletForNamespace', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockIsMobile = false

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

  it('does not connect a WalletConnect namespace the peer wallet never approved', async () => {
    const solanaOnlySession = { solana: { accounts: ['solana:mainnet:t45kYh'] } }

    getConnectorIdMock.mockReturnValue(WALLET_CONNECT_ID)
    getConnectorMock.mockReturnValue(walletConnectOn('solana', solanaOnlySession))
    getConnectorsMock.mockReturnValue([walletConnectGroup(solanaOnlySession)])

    await expect(connectSameWalletForNamespace('eip155')).resolves.toBe(false)
    expect(connectExternalMock).not.toHaveBeenCalled()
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
