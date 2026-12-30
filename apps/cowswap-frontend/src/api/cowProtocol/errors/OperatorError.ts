import { i18n, MessageDescriptor } from '@lingui/core'

import { msg } from '@lingui/core/macro'

export interface ApiErrorObject {
  errorType: ApiErrorCodes
  description: string
  // TODO: Replace any with proper type definitions
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any
}

// Conforms to backend API
// https://github.com/cowprotocol/services/blob/d66ff0b0c5a187264f3b0f86810ef04da21255e8/crates/orderbook/openapi.yml#L1214-L1239
export enum ApiErrorCodes {
  AlreadyCancelled = 'AlreadyCancelled',
  AmountIsZero = 'AmountIsZero',
  AppDataHashMismatch = 'AppDataHashMismatch',
  AppdataFromMismatch = 'AppdataFromMismatch',
  DuplicatedOrder = 'DuplicatedOrder',
  ExcessiveValidTo = 'ExcessiveValidTo',
  IncompatibleSigningScheme = 'IncompatibleSigningScheme',
  InsufficientAllowance = 'InsufficientAllowance',
  InsufficientBalance = 'InsufficientBalance',
  InsufficientFee = 'InsufficientFee',
  InsufficientValidTo = 'InsufficientValidTo',
  InvalidAppData = 'InvalidAppData',
  InvalidEip1271Signature = 'InvalidEip1271Signature',
  InvalidNativeSellToken = 'InvalidNativeSellToken',
  InvalidQuote = 'InvalidQuote',
  InvalidSignature = 'InvalidSignature',
  MissingFrom = 'MissingFrom',
  MissingOrderData = 'MissingOrderData',
  NoLiquidity = 'NoLiquidity',
  NotFound = 'NotFound',
  OrderExpired = 'OrderExpired',
  OrderFullyExecuted = 'OrderFullyExecuted',
  OrderNotFound = 'OrderNotFound',
  QuoteNotFound = 'QuoteNotFound',
  SameBuyAndSellToken = 'SameBuyAndSellToken',
  SellAmountDoesNotCoverFee = 'SellAmountDoesNotCoverFee',
  SellAmountOverflow = 'SellAmountOverflow',
  TooManyLimitOrders = 'TooManyLimitOrders',
  TransferEthToContract = 'TransferEthToContract',
  TransferSimulationFailed = 'TransferSimulationFailed',
  UnsupportedBuyTokenDestination = 'UnsupportedBuyTokenDestination',
  UnsupportedOrderType = 'UnsupportedOrderType',
  UnsupportedSellTokenSource = 'UnsupportedSellTokenSource',
  UnsupportedToken = 'UnsupportedToken',
  WrongOwner = 'WrongOwner',
  ZeroAmount = 'ZeroAmount',
  UNHANDLED_GET_ERROR = 'UNHANDLED_GET_ERROR',
  UNHANDLED_CREATE_ERROR = 'UNHANDLED_CREATE_ERROR',
  UNHANDLED_DELETE_ERROR = 'UNHANDLED_DELETE_ERROR',
}

const API_ERROR_MESSAGES: Partial<Record<ApiErrorCodes, MessageDescriptor>> = {
  [ApiErrorCodes.AlreadyCancelled]: msg`Order is already cancelled.`,
  [ApiErrorCodes.AmountIsZero]: msg`Cannot place order with 0 amounts.`,
  [ApiErrorCodes.DuplicatedOrder]: msg`There was another identical order already submitted. Please try again.`,
  [ApiErrorCodes.ExcessiveValidTo]: msg`Order expiration too far in the future. Please try again with a shorter expiration.`,
  [ApiErrorCodes.InsufficientAllowance]: msg`The account needs to approve the selling token in order to trade.`,
  [ApiErrorCodes.InsufficientBalance]: msg`The account doesn't have enough funds.`,
  [ApiErrorCodes.InsufficientFee]: msg`The signed fee is insufficient. It's possible that is higher now due to a change in the gas price, ether price, or the sell token price. Please try again to get an updated fee quote.`,
  [ApiErrorCodes.InsufficientValidTo]: msg`The order you are signing is already expired. This can happen if you set a short expiration in the settings and waited too long before signing the transaction. Please try again.`,
  [ApiErrorCodes.InvalidSignature]: msg`The order signature is invalid. Check whether your Wallet app supports off-chain signing.`,
  [ApiErrorCodes.MissingOrderData]: msg`The order has missing information.`,
  [ApiErrorCodes.NoLiquidity]: msg`Token pair selected has insufficient liquidity.`,
  [ApiErrorCodes.NotFound]: msg`Token is not found.`,
  [ApiErrorCodes.OrderExpired]: msg`Order is expired.`,
  [ApiErrorCodes.OrderFullyExecuted]: msg`Order is already filled.`,
  [ApiErrorCodes.OrderNotFound]: msg`The order you are trying to cancel does not exist.`,
  [ApiErrorCodes.QuoteNotFound]: msg`Quote expired. Please try again and sign the order faster.`,
  [ApiErrorCodes.SameBuyAndSellToken]: msg`Sell and buy token can not be the same.`,
  [ApiErrorCodes.SellAmountDoesNotCoverFee]: msg`Sell amount does not sufficiently cover the current fee.`,
  [ApiErrorCodes.TooManyLimitOrders]: msg`The limit of open limit orders has been reached. You can currently have up to 50 open limit orders.`,
  [ApiErrorCodes.TransferEthToContract]: msg`Sending native currency to smart contract wallets is not currently supported.`,
  [ApiErrorCodes.TransferSimulationFailed]: msg`Transfer simulation of native currency failed. This is likely due to the current unsupported state of smart contract wallets.`,
  [ApiErrorCodes.UnsupportedBuyTokenDestination]: msg`Buy token destination is unsupported. Please try again with a different destination.`,
  [ApiErrorCodes.UnsupportedOrderType]: msg`Order type unsupported. Please try again with a different order type.`,
  [ApiErrorCodes.UnsupportedSellTokenSource]: msg`Sell token source is unsupported. Please try again with a different source.`,
  [ApiErrorCodes.UnsupportedToken]: msg`One of the tokens you are trading is unsupported. Please read the FAQ for more info.`,
  [ApiErrorCodes.WrongOwner]: msg({
    message:
      "The signature is invalid.\n\nIt's likely that the signing method provided by your wallet doesn't comply with the standards required by CoW Swap.\n\nCheck whether your Wallet app supports off-chain signing (EIP-712 or ETHSIGN).",
  }),
  [ApiErrorCodes.ZeroAmount]: msg`Order amount cannot be zero.`,
  [ApiErrorCodes.UNHANDLED_GET_ERROR]: msg`Order fetch failed. This may be due to a server or network connectivity issue. Please try again later.`,
  [ApiErrorCodes.UNHANDLED_CREATE_ERROR]: msg`The order was not accepted by the network.`,
  [ApiErrorCodes.UNHANDLED_DELETE_ERROR]: msg`The order cancellation was not accepted by the network.`,
}

export class OperatorError extends Error {
  name = 'OperatorError'
  type: ApiErrorCodes
  description: ApiErrorObject['description']

  constructor(apiError: ApiErrorObject) {
    super(apiError.description)

    this.type = apiError.errorType
    this.description = apiError.description
    this.message = getApiErrorTypeMessage(apiError.errorType) ?? this.description
  }
}

export function getApiErrorTypeMessage(errorType: ApiErrorCodes): string | undefined {
  const message = API_ERROR_MESSAGES[errorType]

  return message ? i18n._(message) : undefined
}
