import { isSolanaChain, OrderClass, OrderKind, OrderStatus, SigningScheme } from '@cowprotocol/cow-sdk'

import { Network } from 'types'

import { RawOrder, RawTrade } from 'api/operator/types'

import { SolanaOrderKind, SolanaOrderStatus, SolanaRawOrder, SolanaRawTrade } from './types'

/**
 * Solana order-book payloads expressed as the EVM ones, so the shared order helpers and UI work
 * unchanged. What has no EVM counterpart travels on `order.solana` rather than being dropped.
 */

/**
 * Response mapper for a chain, identity on EVM. The Solana book mirrors the EVM paths, so the SDK
 * reaches it unchanged and types its reply as an EVM order without it being one.
 */
export function orderNormalizer(networkId: Network): (order: RawOrder) => RawOrder {
  if (!isSolanaChain(networkId)) return (order) => order

  return (order) => toRawOrder(order as unknown as SolanaRawOrder)
}

/** @see {@link orderNormalizer} */
export function tradesNormalizer(networkId: Network): (trades: RawTrade[]) => RawTrade[] {
  if (!isSolanaChain(networkId)) return (trades) => trades

  return (trades) => trades.map((trade) => toRawTrade(trade as unknown as SolanaRawTrade))
}

const ORDER_KIND: Record<SolanaOrderKind, OrderKind> = {
  sell: OrderKind.SELL,
  buy: OrderKind.BUY,
}

/** Spelled identically on both sides; mapped rather than cast so a new state breaks the build. */
const ORDER_STATUS: Record<SolanaOrderStatus, OrderStatus> = {
  open: OrderStatus.OPEN,
  fulfilled: OrderStatus.FULFILLED,
  cancelled: OrderStatus.CANCELLED,
  expired: OrderStatus.EXPIRED,
}

export function toRawOrder(order: SolanaRawOrder): RawOrder {
  const {
    uid,
    owner,
    receiver,
    sellToken,
    buyToken,
    sellTokenAccount,
    buyTokenAccount,
    orderPda,
    sellAmount,
    buyAmount,
    validTo,
    kind,
    partiallyFillable,
    appData,
    fullAppData,
    creationDate,
    executedSellAmount,
    executedSellAmountBeforeFees,
    executedBuyAmount,
    executedFee,
    executedFeeToken,
    status,
  } = order

  return {
    uid,
    owner,
    sellToken,
    buyToken,
    sellAmount,
    buyAmount,
    validTo,
    kind: ORDER_KIND[kind],
    partiallyFillable,
    appData,
    fullAppData,
    creationDate,
    executedSellAmount,
    executedBuyAmount,
    status: ORDER_STATUS[status],
    receiver: buyTokenAccount,
    feeAmount: '0',
    // The deprecated user-signed fee, which no Solana order carries. `isOrderFilled` subtracts it
    // from `executedSellAmount`, so the fee the solver took must not be reported here.
    executedFeeAmount: '0',
    totalFee: executedFee,
    executedFee,
    executedFeeToken,
    executedSellAmountBeforeFees,
    invalidated: status === 'cancelled',
    // Authorised on-chain by `CreateOrder`, which is what presign means on EVM.
    signingScheme: SigningScheme.PRESIGN,
    // Not carried by these endpoints.
    signature: '',
    settlementContract: '',
    // No order classes on Solana; the UI order type is read from `fullAppData`.
    class: OrderClass.MARKET,
    // No EVM counterpart. Its presence is also what marks the order as Solana's.
    solana: { orderPda, sellTokenAccount, buyTokenAccount, receiverWallet: receiver ?? undefined },
  }
}

/**
 * `blockNumber` carries a slot, which means nothing to an EVM RPC — never pass it to
 * `web3.eth.getBlock`. `0` stands in for a settlement that is not indexed yet.
 */
export function toRawTrade(trade: SolanaRawTrade): RawTrade {
  const {
    orderUid,
    owner,
    sellToken,
    buyToken,
    sellAmount,
    buyAmount,
    txSignature,
    instructionIndex,
    slot,
    executedProtocolFees,
  } = trade

  return {
    orderUid,
    owner,
    sellToken,
    buyToken,
    sellAmount,
    buyAmount,
    // The book nets no fee out of the sell side, so the fill amount is its own before-fees amount.
    sellAmountBeforeFees: sellAmount,
    executedProtocolFees,
    // Base58 signature, not a 0x hash.
    txHash: txSignature,
    logIndex: instructionIndex,
    blockNumber: slot ?? 0,
  }
}
