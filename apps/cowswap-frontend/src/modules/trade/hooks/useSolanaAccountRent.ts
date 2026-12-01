import { useMemo } from 'react'

import { getCurrencyAddress, isSellOrder } from '@cowprotocol/common-utils'
import { areAddressesEqual, isSolanaAddress, type OrderKind } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { useWalletInfo } from '@cowprotocol/wallet'

import { PublicKey } from '@solana/web3.js'
import { Nullish } from 'types'

import { isSolanaQuoteAndPost, useQuoteParamsRecipient, useTradeQuote } from 'modules/tradeQuote'

import { useDerivedTradeState } from './useDerivedTradeState'

import { type BuyAtaQuote, getIsBuyAtaCreationSkipped } from '../services/solanaFlow/planCreateBuyAtaStep'
import { positiveIntegerAtom } from '../utils/positiveIntegerAtom'

export interface SolanaAccountRent {
  /** In atoms of the quote's `costs.token`: the buy token of a sell order, the sell token of a buy one. */
  amount: CurrencyAmount<Currency>
  /** The account the deposit opens is the buy token's, whichever token the deposit is charged in. */
  buyTokenSymbol: string | undefined
}

interface QuotedForm {
  inputCurrency: Currency
  outputCurrency: Currency
  orderKind: OrderKind
  receiver: Nullish<string>
}

/** The fields of the quote's `tradeParameters` that say which form state it was priced for. */
interface QuotedTradeParams {
  kind: OrderKind
  sellToken: string
  buyToken: string
  receiver?: Nullish<string>
}

/**
 * The one-off deposit opening the receiver's buy token account costs, which the settlement cuts out
 * of the fill of every order, read from the quote's `costs`.
 *
 * The swap breakdown instead restores it from the quoted amounts (`splitSolanaAccountRent`), which a
 * limit order cannot do: it signs amounts of the user's own, and the quote only prices the market.
 *
 * Only for a self-paid order, which is every limit order: a sponsored one posts a receiver, and the
 * account that receiver is told about is created at settle whoever else the bundle names.
 *
 * `null` off Solana, on a deployment that reports no costs, and once the account exists.
 */
export function useSolanaAccountRent(): SolanaAccountRent | null {
  const { quote } = useTradeQuote()
  const derivedState = useDerivedTradeState()
  const { account } = useWalletInfo()
  const { receiver } = useQuoteParamsRecipient()

  const solanaQuoteAndPost = isSolanaQuoteAndPost(quote) ? quote : undefined
  const solanaQuote = solanaQuoteAndPost?.solanaQuote
  const costs = solanaQuote?.costs
  const quoteParams = solanaQuoteAndPost?.quoteResults.tradeParameters
  const inputCurrency = derivedState?.inputCurrency
  const outputCurrency = derivedState?.outputCurrency
  const orderKind = derivedState?.orderKind

  return useMemo(() => {
    if (!costs || !quoteParams || !solanaQuote) return null

    const form = toQuotedForm(inputCurrency, outputCurrency, orderKind, receiver)
    const rentAtoms = positiveIntegerAtom(costs.buyTokenAtaCosts)

    if (!form || !rentAtoms) return null
    if (!isCutFromFill(solanaQuote, account)) return null
    if (!isQuoteForForm(quoteParams, form)) return null

    return {
      amount: CurrencyAmount.fromRawAmount(
        isSellOrder(quoteParams.kind) ? form.outputCurrency : form.inputCurrency,
        rentAtoms.toString(),
      ),
      buyTokenSymbol: form.outputCurrency.symbol,
    }
  }, [costs, quoteParams, solanaQuote, account, inputCurrency, outputCurrency, orderKind, receiver])
}

/**
 * Only an account the driver opens at settle is cut from the fill. When the bundle creates it instead
 * — a custom recipient, whose account the order book is never told about — the owner funds the rent in
 * SOL and `useSolanaTradeOverhead` already prices it into the `Tx cost` row.
 */
function isCutFromFill(quote: BuyAtaQuote, account: Nullish<string>): boolean {
  // Decoding an EVM account as base58 throws, and this runs during render, where the error boundary
  // turns that into a blank page — same guard as `useSolanaTradeOverhead`.
  if (!isSolanaAddress(account)) return false

  return getIsBuyAtaCreationSkipped({ quote, owner: new PublicKey(account) })
}

/**
 * A quote is only dropped when the chain changes, and a failed fetch leaves the last one in place, so
 * one priced for another pair, side or recipient can still be in state while the form has moved on.
 * Read as current it would name a deposit charged in another token, at another token's decimals, or —
 * once a recipient is set — one the wallet funds rather than the fill.
 *
 * Addresses go through `getCurrencyAddress` and `useQuoteParamsRecipient`, which is what
 * `useQuoteParams` built the request with, so a native sell still matches its own quote.
 */
function isQuoteForForm(quoteParams: QuotedTradeParams, form: QuotedForm): boolean {
  return (
    quoteParams.kind === form.orderKind &&
    areAddressesEqual(quoteParams.sellToken, getCurrencyAddress(form.inputCurrency)) &&
    areAddressesEqual(quoteParams.buyToken, getCurrencyAddress(form.outputCurrency)) &&
    areAddressesEqual(quoteParams.receiver, form.receiver)
  )
}

function toQuotedForm(
  inputCurrency: Nullish<Currency>,
  outputCurrency: Nullish<Currency>,
  orderKind: OrderKind | undefined,
  receiver: Nullish<string>,
): QuotedForm | null {
  if (!inputCurrency || !outputCurrency || !orderKind) return null

  return { inputCurrency, outputCurrency, orderKind, receiver }
}
