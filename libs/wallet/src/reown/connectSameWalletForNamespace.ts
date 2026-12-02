import { isMobile } from '@cowprotocol/common-utils'

import { ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import { WALLET_CONNECT_CONNECTOR_ID } from './consts'

import { METAMASK_RDNS } from '../constants'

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
 * Whether the connected wallet can sign on `namespace` without connecting a different wallet —
 * either because that namespace already has a connection, or because the wallet connected in
 * another namespace registers a connector for this one too.
 *
 * A wallet that covers only one family (Rabby on EVM, Squads on Solana) answers `false`, which is
 * what makes the caller fall back to disconnecting before connecting another wallet.
 */
export function canSameWalletCoverNamespace(namespace: ChainNamespace): boolean {
  if (ConnectorController.isConnected(namespace)) return true

  const connectors = findSameWalletConnectors(namespace)

  return Boolean(connectors && isNamespaceSignable(connectors, namespace))
}

/**
 * Connects the wallet already connected in another namespace to `namespace`, when it covers both.
 *
 * AppKit's own flow sends a multi-chain wallet through its "Select Chain" step, which asks for a
 * chain this app already knows. Connecting its connector for `namespace` directly skips that.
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
   * `getConnectors()` merges across namespaces, so a multi-chain wallet's entry carries one real
   * connector per namespace in `connectors` — the same shape AppKit's own "Select Chain" view reads.
   * `getConnectorsByNamespace()` merges *within* one namespace instead, which yields a `MULTI_CHAIN`
   * placeholder carrying `chain: 'eip155'` and no provider, and connecting that wires the namespace
   * to something that cannot sign on it.
   *
   * Matching the group by the connected connector rather than by name: AppKit groups under a
   * canonical name (`getConnectorName` maps "Trust Wallet" to "Trust") but labels the group with the
   * raw name of whichever namespace registered first, so the group's name and the connected
   * connector's name do not always agree.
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
 * Identifies MetaMask across the three shapes it reaches this app in: the extension and its own
 * in-app browser announce `io.metamask` over EIP-6963, the Solana side registers over the Wallet
 * Standard, which carries a name but no rdns, and over WalletConnect every connector is called
 * "WalletConnect" so only the session's peer names the real wallet.
 *
 * Deliberately not `provider.isMetaMask` — Rabby and others set it for compatibility.
 */
function isMetaMask(connector: Connector): boolean {
  if (connector.id === METAMASK_RDNS || connector.info?.rdns === METAMASK_RDNS) return true
  if (connector.name.toLowerCase().includes(METAMASK_NAME_FRAGMENT)) return true

  const peerName = getWalletConnectSession(connector)?.peer?.metadata?.name

  return Boolean(peerName?.toLowerCase().includes(METAMASK_NAME_FRAGMENT))
}

/**
 * MetaMask carries the other namespace only as the desktop extension. Its in-app browser cannot,
 * and over WalletConnect its session carries no `solana` namespace at all, so both of those answer
 * `false` and take the explicit disconnect-and-reconnect path instead. The extension never runs on
 * a mobile device, which is what tells it apart from the in-app browser; the WalletConnect
 * connector id is what tells it apart from a scanned session.
 *
 * For every other wallet but WalletConnect's connectors, having a connector for the namespace is
 * the answer: an injected or Wallet Standard wallet only registers one for a family it speaks.
 *
 * WalletConnect is the remaining exception. Both adapters build one of its connectors for their own
 * namespace out of the same universal provider, regardless of which families the wallet on the
 * other end speaks, and they all carry the same id and name — so they merge into one multi-chain
 * group for every WalletConnect wallet alike. The session is what tells them apart: Trust approves
 * `solana` as well as `eip155`. Connecting a namespace the peer never approved leaves it without an
 * account, and `syncActiveNamespaceWithWalletConnect` then switches straight back to the namespace
 * that has one — the "it keeps returning to the EVM chain" symptom.
 */
function isNamespaceSignable({ connected, target }: SameWalletConnectors, namespace: ChainNamespace): boolean {
  if (isMetaMask(connected) || isMetaMask(target)) {
    return !isMobile && target.id !== WALLET_CONNECT_CONNECTOR_ID
  }

  if (target.id !== WALLET_CONNECT_CONNECTOR_ID) return true

  return Boolean(getWalletConnectSession(target)?.namespaces?.[namespace]?.accounts?.length)
}
