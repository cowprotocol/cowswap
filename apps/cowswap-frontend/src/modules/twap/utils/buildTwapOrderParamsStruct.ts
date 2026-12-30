import { encodeAbiParameters, isHex, padHex, toHex, type Hex } from 'viem'

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { twapOrderToStruct } from './twapOrderToStruct'

import { TWAP_HANDLER_ADDRESS, TWAP_ORDER_STRUCT } from '../const'
import { ConditionalOrderParams, TWAPOrder } from '../types'

export function buildTwapOrderParamsStruct(
  chainId: SupportedChainId,
  order: TWAPOrder,
  salt?: Hex,
): ConditionalOrderParams {
  const { partSellAmount, minPartLimit, t0, n, t, span, ...rest } = twapOrderToStruct(order)

  return {
    handler: TWAP_HANDLER_ADDRESS[chainId] as `0x${string}`,
    salt: salt ?? padHex(toHex(Date.now()), { size: 32 }),
    staticInput: encodeAbiParameters(TWAP_ORDER_STRUCT, [
      {
        ...rest,
        sellToken: rest.sellToken as `0x${string}`,
        buyToken: rest.buyToken as `0x${string}`,
        receiver: rest.receiver as `0x${string}`,
        appData: rest.appData as `0x${string}`,
        partSellAmount: BigInt(partSellAmount),
        minPartLimit: BigInt(minPartLimit),
        t0: BigInt(t0),
        n: BigInt(n),
        t: BigInt(t),
        span: BigInt(span),
      },
    ]),
  }
}

// TODO: support other conditional orders (stop loss, GAT, etc.)
/** 32-byte salt shared by TWAP params and ComposableCowPoller schedule id. */
const DCA_SALT_PREFIX = '0xdca0beefcafe0001'

export function createDcaSalt(): Hex {
  return `${DCA_SALT_PREFIX}${createTwapOrderSalt().slice(DCA_SALT_PREFIX.length)}`
}

export function createTwapOrderSalt(): Hex {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return toHex(bytes)
}

export function isDcaSalt(salt: string): boolean {
  return salt.toLowerCase().startsWith(DCA_SALT_PREFIX)
}

const TWAP_ORDER_SALT_HEX_LENGTH = 66

/** Narrows a TWAP `salt` to a 32-byte hex string. */
export function assertTwapOrderSalt(salt: string | undefined): Hex {
  if (!isHex(salt, { strict: true }) || salt.length !== TWAP_ORDER_SALT_HEX_LENGTH) {
    throw new Error('TWAP order salt must be a 32-byte hex value')
  }

  return salt
}
