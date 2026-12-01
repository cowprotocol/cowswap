import { ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import type { ChainNamespace } from '@reown/appkit-common'
import type { Connector } from '@reown/appkit-controllers'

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

  return Boolean(findSameWalletConnector(namespace))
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
  const connector = findSameWalletConnector(namespace)

  if (!connector) return false

  await ConnectionController.connectExternal(
    {
      id: connector.id,
      type: connector.type,
      provider: connector.provider,
      info: connector.info,
      chain: namespace,
    },
    namespace,
  )

  return true
}

function findSameWalletConnector(namespace: ChainNamespace): Connector | undefined {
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

  return sameWallet?.connectors?.find((candidate) => candidate.chain === namespace)
}
