/**
 * The Solana wallet a dapp-mode host lends to the widget, which signs nothing itself and hands
 * transactions back over the iframe transport. Implement it, or wrap a Wallet Standard wallet with
 * `solanaProviderFromStandardWallet` from `@cowprotocol/widget-lib`.
 */
export interface SolanaProvider {
  /** Base58 addresses of the connected accounts; the first one is the account the widget trades from. */
  connect(): Promise<string[]>

  disconnect(): Promise<void>

  /** @param transactionsBase64 Serialized unsigned transactions. Resolves to the signed ones, same order. */
  /**
   * @param account base58 address the widget built these for — sign with that one or throw. The
   * host's connected account can change while a request is in flight, and signing with whichever
   * one is current then returns bytes the widget never asked for.
   */
  signTransactions(transactionsBase64: string[], account: string): Promise<string[]>

  on?(event: SolanaProviderEvent, handler: SolanaProviderEventHandler): void

  removeListener?(event: SolanaProviderEvent, handler: SolanaProviderEventHandler): void
}

export type SolanaProviderEventHandler = (accounts: string[]) => void

/**
 * Events the host forwards to the widget when its Solana wallet changes underneath it.
 */
export enum SolanaProviderEvent {
  ACCOUNTS_CHANGED = 'accountsChanged',
  DISCONNECT = 'disconnect',
}

/**
 * A closed set rather than an open `request(method, params)`: Solana has no EIP-1193. Every payload
 * is a string, so it survives `postMessage` and the host library needs no Solana dependency.
 */
export enum SolanaProviderMethod {
  CONNECT = 'connect',
  DISCONNECT = 'disconnect',
  SIGN_TRANSACTIONS = 'signTransactions',
}
