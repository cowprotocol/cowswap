/**
 * Private copies of two identifiers `libs/wallet` also declares. They cannot be imported from
 * there: this lib sits below it, and routing them back through this barrel would drag AppKit's ESM
 * build into every module that only wanted a string — which jest, where AppKit is always mocked,
 * refuses to parse.
 */
export const WALLET_CONNECT_CONNECTOR_ID = 'walletConnect'

export const METAMASK_RDNS = 'io.metamask'
