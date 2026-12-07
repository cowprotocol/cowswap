// AppKit disables a network the connected session did not approve. WalletConnect and the auth connector
// cannot add a chain; an injected wallet can add any chain the app offers.
const SESSION_LOCKED_CONNECTOR_IDS = new Set(['walletConnect', 'AUTH'])

export interface InjectedNetworkApproval {
  supportsAllNetworks: true
  approvedCaipNetworkIds: `eip155:${number}`[]
}

export function injectedNetworkApproval(
  connectorId: string | undefined,
  chainIds: readonly number[],
): InjectedNetworkApproval | null {
  if (!connectorId || SESSION_LOCKED_CONNECTOR_IDS.has(connectorId)) return null

  return {
    supportsAllNetworks: true,
    approvedCaipNetworkIds: chainIds.map((chainId): `eip155:${number}` => `eip155:${chainId}`),
  }
}

export function isWalletSwitchView(view: string | undefined): boolean {
  return view === 'SwitchNetwork'
}
