import { RELEASED_SUPPORTED_CHAIN_IDS } from '@cowprotocol/common-const'
import { getAddressKey, isSolanaAddress, isSolanaChain } from '@cowprotocol/cow-sdk'
import { Command } from '@cowprotocol/types'

import { DEFAULT_TIMEOUT, NATIVE_TOKEN_ADDRESS } from 'const'
import { Network, Unpromise } from 'types'
import Web3 from 'web3'

import { isSolanaTxSignature } from 'api/solanaOrderbook/txOrders'

const toChecksumAddress = Web3.utils.toChecksumAddress

// TODO: Replace any with proper type definitions
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function noop(..._args: any[]): void {}

// TODO: Replace any with proper type definitions
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const logInfo = process.env.NODE_ENV === 'test' ? noop : (...args: any[]): void => console.log(...args)

let debugEnabled = process.env.NODE_ENV === 'development'

declare global {
  interface Window {
    toggleDebug: Command
  }
}

window.toggleDebug = (): boolean => {
  debugEnabled = !debugEnabled
  return debugEnabled
}

export const logDebug = (...args: unknown[]): void => {
  if (debugEnabled) {
    console.log(...args)
  }
}

// TODO: Replace any with proper type definitions
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const debug = process.env.NODE_ENV === 'development' ? noop : (...args: any[]): void => console.log(...args)

export const delay = <T = void>(ms = 100, result?: T): Promise<T> =>
  new Promise((resolve) => setTimeout(resolve, ms, result))

/**
 * Uses images from https://github.com/trustwallet/tokens
 * @deprecated TODO5(daniel)
 */
export function getImageUrl(tokenAddress?: string): string | undefined {
  if (!tokenAddress) return undefined
  try {
    const checksummedAddress = toChecksumAddress(tokenAddress)
    return `https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/${checksummedAddress}/logo.png`
  } catch {
    return undefined
  }
}

export function isNativeToken(address: string): boolean {
  return getAddressKey(address) === getAddressKey(NATIVE_TOKEN_ADDRESS)
}

const NetworkImageAddressMap: Record<Network, string> = {
  [Network.MAINNET]: 'eth',
  [Network.BASE]: 'eth',
  [Network.ARBITRUM_ONE]: 'eth',
  [Network.GNOSIS_CHAIN]: 'xdai',
  [Network.POLYGON]: 'pol',
  [Network.AVALANCHE]: 'avax',
  [Network.SEPOLIA]: 'eth',
  [Network.BNB]: 'bnb',
  [Network.PLASMA]: 'xpl',
  [Network.INK]: 'eth',
  [Network.ROBINHOOD]: 'eth',
  [Network.SOLANA]: 'sol',
}

interface RetryOptions {
  retriesLeft?: number
  interval?: number
  exponentialBackOff?: boolean
}

export function getImageAddress(address: string, network: Network): string {
  if (isNativeToken(address)) {
    // What is going on here?
    // Well, this address here is the path on `src/assets/tokens/`
    // So these special values will use the local images,
    // because they are native tokens and don't really have an address
    return NetworkImageAddressMap[network]
  }
  return address
}

// TODO: Replace any with proper type definitions
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function retry<T extends () => any>(fn: T, options?: RetryOptions): Promise<Unpromise<ReturnType<T>>> {
  const { retriesLeft = 3, interval = 1000, exponentialBackOff = true } = options || {}

  try {
    return await fn()
  } catch {
    if (retriesLeft) {
      await delay(interval)

      return retry(fn, {
        retriesLeft: retriesLeft - 1,
        interval: exponentialBackOff ? interval * 2 : interval,
        exponentialBackOff,
      })
    } else {
      throw new Error(`Max retries reached`)
    }
  }
}

export function setStorageItem(key: string, data: unknown): void {
  // localStorage API accepts only strings
  const formattedData = JSON.stringify(data)
  return localStorage.setItem(key, formattedData)
}

/**
 * Retry function with delay.
 *
 * Inspired by: https://gitlab.com/snippets/1775781
 *
 * @param fn Parameterless function to retry
 * @param retriesLeft How many retries. Defaults to 3
 * @param interval How long to wait between retries. Defaults to 1s
 * @param exponentialBackOff Whether to use exponential back off, doubling wait interval. Defaults to true
 */

export async function silentPromise<T>(promise: Promise<T>, customMessage?: string): Promise<T | undefined> {
  try {
    return await promise
  } catch (e) {
    logDebug(customMessage || 'Failed to fetch promise', e.message)
    return
  }
}

export const RequireContextMock = Object.assign(() => '', {
  keys: () => [],
  resolve: () => '',
  id: '',
})

export interface TimeoutParams<T> {
  time?: number
  result?: T
  timeoutErrorMsg?: string
}

export function notEmpty<TValue>(value: TValue | null | undefined): value is TValue {
  return value !== null && value !== undefined
}

export function timeout(params: TimeoutParams<undefined>): Promise<never> // never means function throws
export function timeout<T>(params: TimeoutParams<T extends undefined ? never : T>): Promise<T>
export async function timeout<T>(params: TimeoutParams<T>): Promise<T | never> {
  const { time = DEFAULT_TIMEOUT, result, timeoutErrorMsg: timeoutMsg = 'Timeout' } = params

  await delay(time)
  // provided defined result -- return it
  if (result !== undefined) return result
  // no defined result -- throw message
  throw new Error(timeoutMsg)
}

/** 32-byte order digest, 20-byte owner, 4-byte validTo. */
const EVM_ORDER_ID_REGEX = /^0x[a-fA-F0-9]{112}$/
/** The 32-byte intent hash, and nothing else. */
const SOLANA_ORDER_ID_REGEX = /^0x[a-fA-F0-9]{64}$/
const EVM_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/

/**
 * Check if a string is an orderId against regex
 *
 * A Solana uid is exactly as long as an EVM transaction hash and {@link isATxHash} matches it, so
 * without `networkId` a Solana order is classified as a transaction.
 *
 * @param text Possible OrderId string to check
 * @param networkId The chain the id belongs to. Omitted means EVM.
 */
export const isAnOrderId = (text: string, networkId?: Network | null): boolean =>
  (networkId && isSolanaChain(networkId) ? SOLANA_ORDER_ID_REGEX : EVM_ORDER_ID_REGEX).test(text)

export const getChainsForOrderId = (orderId: string): Network[] =>
  RELEASED_SUPPORTED_CHAIN_IDS.filter((chainId) => isAnOrderId(orderId, chainId))

/**
 * Check if string is an address account against regex
 *
 * Deliberately not chain-aware: an address of the other family still opens its user page, where the
 * cross-network search reports which chain the orders are on. Redirecting instead would hide that.
 *
 * @param text Possible address string to check
 */
export const isAnAddressAccount = (text: string): boolean => {
  // Evaluated first: `isSolanaAddress` is a type guard, and testing it first narrows `text` away.
  const isEvmAddress = EVM_ADDRESS_REGEX.test(text)

  return isEvmAddress || isEns(text) || isSolanaAddress(text)
}

/**
 * Check if string is a valid ENS address against regex
 *
 * @param text Possible ENS address string to check
 * @returns true if valid or false if not
 */
export const isEns = (text: string): boolean => text.match(/[a-zA-Z0-9]+\.[a-zA-Z]+$/)?.input !== undefined

const EVM_TX_HASH_REGEX = /^(0x)?([a-fA-F0-9]{64})$/

/**
 * Check if a string is an EVM transaction hash or a Solana transaction signature
 *
 * @param text Possible TxHash string to check
 * @returns true if valid or false if not
 */
export const isATxHash = (text: string): boolean => EVM_TX_HASH_REGEX.test(text) || isSolanaTxSignature(text)

/** Convert string to lowercase and remove whitespace */
export function cleanNetworkName(networkName: string | undefined): string {
  if (!networkName) return ''

  return networkName.replace(/\s+/g, '').toLowerCase()
}

/**
 * Returns the difference in percentage between two numbers
 *
 * @export
 * @param {number} a
 * @param {number} b
 * @return {*}  {number}
 */
export function getPercentageDifference(a: number, b: number): number {
  const result = b ? ((a - b) / b) * 100 : 0

  if (Number.isNaN(result)) {
    return 0
  }

  return result
}
