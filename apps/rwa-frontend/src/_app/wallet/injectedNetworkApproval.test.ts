import { injectedNetworkApproval, isWalletSwitchView } from './injectedNetworkApproval'

describe('injectedNetworkApproval', () => {
  it('approves every offered chain for an injected wallet', () => {
    expect(injectedNetworkApproval('io.rabby', [1, 4663])).toEqual({
      supportsAllNetworks: true,
      approvedCaipNetworkIds: ['eip155:1', 'eip155:4663'],
    })
  })

  it.each([undefined, 'walletConnect', 'AUTH'])('leaves a %s session on its own approved chains', (connectorId) => {
    expect(injectedNetworkApproval(connectorId, [1, 4663])).toBeNull()
  })
})

describe('isWalletSwitchView', () => {
  it('matches the view AppKit opens before asking the wallet to switch', () => {
    expect(isWalletSwitchView('SwitchNetwork')).toBe(true)
    expect(isWalletSwitchView('Networks')).toBe(false)
    expect(isWalletSwitchView(undefined)).toBe(false)
  })
})
