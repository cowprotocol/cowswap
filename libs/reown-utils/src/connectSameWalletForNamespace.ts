import { isMobile } from '@cowprotocol/common-utils'

import { ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import { METAMASK_RDNS, WALLET_CONNECT_CONNECTOR_ID } from './consts'

import type { ChainNamespace } from '@reown/appkit-common'
import type { Connector } from '@reown/appkit-controllers'

interface SameWalletConnectors {
  /** The connector of the namespace that already has a connection. */
  connected: Connector
  /** The same wallet's connector for the namespace being asked about. */
  target: Connector
}

interface WalletConnectSession {
  namespaces?: Record<string, { accounts?: string[] } | undefined>
  peer?: { metadata?: { name?: string } }
}

const METAMASK_NAME_FRAGMENT = 'metamask'

/**
 * Whether the connected wallet can sign on `namespace` without connecting another one. A wallet
 * covering a single family answers `false`, which is what sends the caller to the disconnect path.
 */
export function canSameWalletCoverNamespace(namespace: ChainNamespace): boolean {
  if (ConnectorController.isConnected(namespace)) return true

  const connectors = findSameWalletConnectors(namespace)

  return Boolean(connectors && isNamespaceSignable(connectors, namespace))
}

/**
 * Connects the wallet already connected in another namespace, skipping AppKit's "Select Chain" step,
 * which asks for a chain this app already knows.
 *
 * @returns whether a wallet was connected
 */
export async function connectSameWalletForNamespace(namespace: ChainNamespace): Promise<boolean> {
  const connectors = findSameWalletConnectors(namespace)

  if (!connectors || !isNamespaceSignable(connectors, namespace)) return false

  const { target } = connectors

  await ConnectionController.connectExternal(
    {
      id: target.id,
      type: target.type,
      provider: target.provider,
      info: target.info,
      chain: namespace,
    },
    namespace,
  )

  return true
}

function findSameWalletConnectors(namespace: ChainNamespace): SameWalletConnectors | undefined {
  const connectedNamespace = ConnectorController.getEnabledNamespaces().find(
    (candidate) => candidate !== namespace && ConnectorController.isConnected(candidate),
  )

  if (!connectedNamespace) return undefined

  const connectorId = ConnectorController.getConnectorId(connectedNamespace)

  if (!connectorId) return undefined

  const connected = ConnectorController.getConnector({ id: connectorId, namespace: connectedNamespace })

  if (!connected) return undefined

  /**
   * `getConnectors()`, not `getConnectorsByNamespace()`: the latter merges within one namespace and
   * yields a `MULTI_CHAIN` placeholder with no provider, which cannot sign.
   *
   * Matched by the connected connector rather than by name: AppKit groups under a canonical name but
   * labels the group with the raw name of whichever namespace registered first.
   */
  const sameWallet = ConnectorController.getConnectors().find((candidate) =>
    candidate.connectors?.some((sub) => sub.id === connected.id && sub.chain === connectedNamespace),
  )

  const target = sameWallet?.connectors?.find((candidate) => candidate.chain === namespace)

  return target ? { connected, target } : undefined
}

/** Both WalletConnect connectors are built around the universal provider, which holds the session. */
function getWalletConnectSession(connector: Connector): WalletConnectSession | undefined {
  const provider: unknown = connector.provider

  if (typeof provider !== 'object' || provider === null || !('session' in provider)) return undefined

  const { session } = provider

  return typeof session === 'object' && session !== null ? session : undefined
}

/**
 * Three shapes: `io.metamask` over EIP-6963, a name but no rdns over the Wallet Standard, and only
 * the session's peer over WalletConnect. Not `provider.isMetaMask` — Rabby sets it too.
 */
function isMetaMask(connector: Connector): boolean {
  if (connector.id === METAMASK_RDNS || connector.info?.rdns === METAMASK_RDNS) return true
  if (connector.name.toLowerCase().includes(METAMASK_NAME_FRAGMENT)) return true

  const peerName = getWalletConnectSession(connector)?.peer?.metadata?.name

  return Boolean(peerName?.toLowerCase().includes(METAMASK_NAME_FRAGMENT))
}

/**
 * MetaMask carries the other namespace only as the desktop extension — `isMobile` tells that apart
 * from the in-app browser, the connector id from a scanned session.
 *
 * Every other wallet but WalletConnect's connectors registers one only for a family it speaks, so
 * having a connector is the answer. WalletConnect's are built from one universal provider whatever
 * the peer speaks, and all share an id and name, so only the session tells them apart: connecting a
 * namespace the peer never approved leaves it without an account, and
 * `syncActiveNamespaceWithWalletConnect` switches straight back.
 */
function isNamespaceSignable({ connected, target }: SameWalletConnectors, namespace: ChainNamespace): boolean {
  if (isMetaMask(connected) || isMetaMask(target)) {
    return !isMobile && target.id !== WALLET_CONNECT_CONNECTOR_ID
  }

  if (target.id !== WALLET_CONNECT_CONNECTOR_ID) return true

  return Boolean(getWalletConnectSession(target)?.namespaces?.[namespace]?.accounts?.length)
}
