import { atom, useAtom } from 'jotai'

import { USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { formatInputAmount, isSupportedChainId, tryParseCurrencyAmount } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { Currency, CurrencyAmount, Fraction } from '@cowprotocol/currency'

import { useParams } from 'react-router'

import { Field } from 'legacy/state/types'

interface DcaAssetDraft {
  sell: Currency | null
  buy: Currency | null
  amount: string
}

const assetsByChainAtom = atom<Partial<Record<SupportedChainId, DcaAssetDraft>>>({})
const ETHEREUM_DRAFT = { sell: USDC_MAINNET, buy: WETH_MAINNET, amount: '100' }
const EMPTY_DRAFT = { sell: null, buy: null, amount: '' }
const WETH_PRICE = new Fraction(2_500)

interface DcaAssetAmounts {
  sellAmount: CurrencyAmount<Currency> | null
  buyAmount: CurrencyAmount<Currency> | null
  fiatAmount: CurrencyAmount<Currency> | null
  balance: CurrencyAmount<Currency> | null
}

interface DcaAssetFixture {
  rate: Fraction
  usdRate: Fraction
  balance: CurrencyAmount<Currency>
  buy: Currency
}

interface DcaAssets extends DcaAssetAmounts {
  chainId: SupportedChainId | undefined
  sell: Currency | null
  buy: Currency | null
  switchAssets(): void
  selectAsset(field: Field, currency: Currency): void
  updateSellAmount(field: Field, amount: string): void
}

export function useDcaAssets(): DcaAssets {
  const routeChainId = Number(useParams().chainId)
  const chainId = isSupportedChainId(routeChainId) ? routeChainId : undefined
  const [assetsByChain, setAssetsByChain] = useAtom(assetsByChainAtom)
  const initialDraft = chainId === SupportedChainId.MAINNET ? ETHEREUM_DRAFT : EMPTY_DRAFT
  const draft = (chainId && assetsByChain[chainId]) || initialDraft
  const { sell, buy } = draft
  const amounts = getAssetAmounts(draft)

  function update(patch: Partial<DcaAssetDraft>): void {
    if (chainId === undefined) return
    setAssetsByChain((current) => ({ ...current, [chainId]: { ...(current[chainId] ?? initialDraft), ...patch } }))
  }

  function switchAssets(): void {
    if (!sell || !buy) return
    update({ sell: buy, buy: sell, amount: formatInputAmount(amounts.buyAmount, null, true) })
  }

  function selectAsset(field: Field, currency: Currency): void {
    if (currency.chainId !== chainId) return
    const isSell = field === Field.INPUT
    const current = isSell ? sell : buy
    const opposite = isSell ? buy : sell
    if (current?.equals(currency)) return
    if (opposite?.equals(currency)) {
      if (current) switchAssets()
      return
    }
    update(isSell ? { sell: currency, amount: '' } : { buy: currency })
  }

  function updateSellAmount(field: Field, amount: string): void {
    if (field === Field.INPUT) update({ amount })
  }

  return {
    chainId,
    sell,
    buy,
    ...amounts,
    switchAssets,
    selectAsset,
    updateSellAmount,
  }
}

function getAssetAmounts({ sell, buy, amount }: DcaAssetDraft): DcaAssetAmounts {
  const fixture = getFixture(sell, buy)
  const sellAmount = tryParseCurrencyAmount(amount, sell ?? undefined) ?? null
  const quote = fixture && sellAmount ? getFixtureQuote(fixture, sellAmount) : { buyAmount: null, fiatAmount: null }

  return {
    ...quote,
    sellAmount,
    balance: fixture?.balance ?? null,
  }
}

function getFixture(sell: Currency | null, buy: Currency | null): DcaAssetFixture | null {
  if (sell?.equals(USDC_MAINNET) && buy?.equals(WETH_MAINNET)) {
    return { rate: WETH_PRICE.invert(), usdRate: new Fraction(1), buy, balance: tryParseCurrencyAmount('5000', sell) }
  }
  if (sell?.equals(WETH_MAINNET) && buy?.equals(USDC_MAINNET)) {
    return { rate: WETH_PRICE, usdRate: WETH_PRICE, buy, balance: tryParseCurrencyAmount('2', sell) }
  }
  return null
}

function getFixtureQuote(
  fixture: DcaAssetFixture,
  sellAmount: CurrencyAmount<Currency>,
): Pick<DcaAssetAmounts, 'buyAmount' | 'fiatAmount'> {
  if (!sellAmount.greaterThan(0)) return { buyAmount: null, fiatAmount: null }

  const sellUnits = new Fraction(sellAmount.quotient, sellAmount.decimalScale)
  const quote = tryParseCurrencyAmount(sellUnits.multiply(fixture.rate), fixture.buy)
  const buyAmount = quote ? CurrencyAmount.fromRawAmount(quote.currency, quote.quotient) : null
  return {
    buyAmount: buyAmount?.greaterThan(0) ? buyAmount : null,
    fiatAmount: tryParseCurrencyAmount(sellUnits.multiply(fixture.usdRate), USDC_MAINNET) ?? null,
  }
}
