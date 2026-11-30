import { ConnectionController, ConnectorController } from '@reown/appkit-controllers'

import type { ChainNamespace } from '@reown/appkit-common'
import type { Connector } from '@reown/appkit-controllers'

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

  // The same key AppKit groups multi-chain wallets by, see ConnectorController.generateConnectorMapByName
  return ConnectorController.getConnectorsByNamespace(namespace).find((candidate) => candidate.name === connected.name)
}
