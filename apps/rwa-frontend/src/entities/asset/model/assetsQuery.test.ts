/**
 * @jest-environment node
 */
import {
  filterAssets,
  filterByMarket,
  filterByQuery,
  getDefaultSortOrder,
  paginate,
  searchAssets,
  sortAssets,
} from './assetsQuery'
import { getAssets } from './registry'

import type { RwaAssetListItem, RwaMarketData, RwaToken } from './types'

function asset(
  ticker: string,
  title: string,
  priority: number,
  marketData: RwaMarketData | null,
  symbols: string[] = [],
  overrides: Partial<RwaAssetListItem> = {},
): RwaAssetListItem {
  return {
    ticker,
    coingeckoId: ticker.toLowerCase(),
    title,
    type: 'stock',
    priority,
    tokens: symbols.map((symbol) => token(symbol)),
    market: marketData,
    series: null,
    ...overrides,
  }
}

function market(overrides: Partial<RwaMarketData>): RwaMarketData {
  return {
    price: 1,
    change24h: 0,
    dayLow: 1,
    dayHigh: 1,
    marketCap: 1,
    volume24h: 1,
    tokens: {},
    sharesPerToken: {},
    updatedAt: null,
    ...overrides,
  }
}

function token(symbol: string, overrides: Partial<RwaToken> = {}): RwaToken {
  return {
    chainId: 1,
    address: '0x0000000000000000000000000000000000000001',
    symbol,
    name: symbol,
    decimals: 18,
    issuer: 'Ondo',
    ...overrides,
  }
}

const AAPL = asset('AAPL', 'Apple', 10, market({ marketCap: 100, change24h: 1 }), ['AAPLx', 'AAPLon'])
const MSFT = asset('MSFT', 'Microsoft', 10, market({ marketCap: 300, change24h: -2 }), ['MSFTx'])
const NVDA = asset('NVDA', 'NVIDIA', 9, market({ marketCap: 200, change24h: 3 }), ['NVDAon'])
const META = asset('META', 'Meta Platforms', 6, null, ['METAx'])

const tickers = (assets: { ticker: string }[]): string[] => assets.map(({ ticker }) => ticker)

describe('sortAssets', () => {
  it('sorts by priority desc with ticker as a tie-breaker', () => {
    expect(tickers(sortAssets([NVDA, META, MSFT, AAPL], 'priority', 'desc'))).toEqual(['AAPL', 'MSFT', 'NVDA', 'META'])
  })

  it('keeps assets without market data last in both orders', () => {
    expect(tickers(sortAssets([META, AAPL, NVDA, MSFT], 'marketCap', 'desc'))).toEqual(['MSFT', 'NVDA', 'AAPL', 'META'])
    expect(tickers(sortAssets([META, AAPL, NVDA, MSFT], 'marketCap', 'asc'))).toEqual(['AAPL', 'NVDA', 'MSFT', 'META'])
  })

  it('sorts by volume with missing market data last', () => {
    const withVolume = [
      asset('AAPL', 'Apple', 0, market({ volume24h: 5 })),
      asset('MSFT', 'Microsoft', 0, market({ volume24h: 50 })),
      asset('NVDA', 'NVIDIA', 0, null),
    ]

    expect(tickers(sortAssets(withVolume, 'volume24h', 'desc'))).toEqual(['MSFT', 'AAPL', 'NVDA'])
  })

  it('sorts by ticker alphabetically', () => {
    expect(tickers(sortAssets([NVDA, MSFT, AAPL], 'ticker', 'asc'))).toEqual(['AAPL', 'MSFT', 'NVDA'])
  })

  it('sorts by title case-insensitively', () => {
    const alphabet = asset('GOOGL', 'alphabet', 0, null)

    expect(tickers(sortAssets([AAPL, alphabet, MSFT], 'title', 'asc'))).toEqual(['GOOGL', 'AAPL', 'MSFT'])
  })

  it('defaults text fields to ascending and numbers to descending', () => {
    expect(getDefaultSortOrder('title')).toBe('asc')
    expect(getDefaultSortOrder('ticker')).toBe('asc')
    expect(getDefaultSortOrder('volume24h')).toBe('desc')
  })

  it('does not mutate the input', () => {
    const input = [NVDA, AAPL]
    sortAssets(input, 'ticker', 'asc')

    expect(tickers(input)).toEqual(['NVDA', 'AAPL'])
  })
})

describe('searchAssets', () => {
  const all = [AAPL, MSFT, NVDA, META]

  it('returns nothing for an empty query', () => {
    expect(searchAssets(all, '  ')).toEqual([])
  })

  it('matches ticker case-insensitively', () => {
    expect(tickers(searchAssets(all, 'nvda'))).toEqual(['NVDA'])
  })

  it('matches token symbols', () => {
    expect(tickers(searchAssets(all, 'aaplon'))).toEqual(['AAPL'])
  })

  it('matches title substrings', () => {
    expect(tickers(searchAssets(all, 'platforms'))).toEqual(['META'])
  })

  it('ranks exact ticker matches above partial ones', () => {
    const MS = asset('MS', 'Morgan Stanley', 0, null)

    expect(tickers(searchAssets([MSFT, MS], 'ms'))).toEqual(['MS', 'MSFT'])
  })

  describe('profile description', () => {
    const profile = (description: string): Partial<RwaAssetListItem> => ({
      profile: { description, sector: 'Communication Services · Interactive Media' },
    })
    const GOOGL = asset('GOOGL', 'Alphabet', 9, null, [], profile('Alphabet is the holding company that owns Google.'))
    const FB = asset('META', 'Meta Platforms', 6, null, [], profile('Meta owns Facebook, Instagram and WhatsApp.'))
    const GOOGLE_FAN = asset('FAN', 'Google Fan Club', 0, null)

    it('matches a word of the description', () => {
      expect(tickers(searchAssets([AAPL, GOOGL, FB], 'google'))).toEqual(['GOOGL'])
      expect(tickers(searchAssets([AAPL, GOOGL, FB], 'Facebook'))).toEqual(['META'])
    })

    it('matches a description word prefix and phrase, not a mid-word substring', () => {
      expect(tickers(searchAssets([GOOGL, FB], 'insta'))).toEqual(['META'])
      expect(tickers(searchAssets([GOOGL, FB], 'owns google'))).toEqual(['GOOGL'])
      expect(searchAssets([GOOGL, FB], 'oogle')).toEqual([])
    })

    it('ignores queries shorter than 3 chars', () => {
      expect(searchAssets([GOOGL], 'ow')).toEqual([])
    })

    it('ranks title matches above description matches', () => {
      expect(tickers(searchAssets([GOOGL, GOOGLE_FAN], 'google'))).toEqual(['FAN', 'GOOGL'])
    })
  })

  it('finds Anthropic by its name and by Claude', () => {
    expect(tickers(searchAssets(getAssets(), 'anthropic'))[0]).toBe('ANT')
    expect(tickers(searchAssets(getAssets(), 'claude'))).toContain('ANT')
  })

  describe('typos', () => {
    it('matches a title word with one typo', () => {
      expect(tickers(searchAssets(all, 'nvidea'))).toEqual(['NVDA'])
      expect(tickers(searchAssets(all, 'platfroms'))).toEqual(['META'])
    })

    it('matches a ticker or token symbol with one typo', () => {
      expect(tickers(searchAssets(all, 'msfy'))).toEqual(['MSFT'])
      expect(tickers(searchAssets(all, 'aaplox'))).toEqual(['AAPL'])
    })

    it('matches a swap of adjacent chars', () => {
      expect(tickers(searchAssets(all, 'nivdia'))).toEqual(['NVDA'])
      expect(tickers(searchAssets(all, 'mtea'))).toEqual(['META'])
    })

    it('needs at least 4 chars', () => {
      expect(searchAssets(all, 'mta')).toEqual([])
    })

    it('ranks exact matches above typo matches', () => {
      const APLE = asset('APLE', 'Apple Hospitality', 0, null)

      expect(tickers(searchAssets([AAPL, APLE], 'aple'))).toEqual(['APLE', 'AAPL'])
    })
  })
})

describe('filterAssets', () => {
  const SPY = asset('SPY', 'SPDR S&P 500 ETF', 8, null, [], {
    type: 'index',
    tokens: [token('SPYx', { issuer: 'xStocks', chainId: 56 }), token('SPYon')],
  })
  const QQQ = asset('QQQ', 'Invesco QQQ', 7, null, [], {
    type: 'index',
    tokens: [token('QQQx', { issuer: 'xStocks' })],
  })
  const all = [AAPL, MSFT, SPY, QQQ]

  it('returns everything without filters', () => {
    expect(tickers(filterAssets(all, {}))).toEqual(['AAPL', 'MSFT', 'SPY', 'QQQ'])
  })

  it('filters by type and keeps the order', () => {
    expect(tickers(filterAssets(all, { type: 'index' }))).toEqual(['SPY', 'QQQ'])
  })

  it('requires one token to match both the issuer and the network', () => {
    expect(tickers(filterAssets(all, { issuers: ['xStocks'] }))).toEqual(['SPY', 'QQQ'])
    expect(tickers(filterAssets(all, { issuers: ['xStocks'], chainIds: [56] }))).toEqual(['SPY'])
    expect(tickers(filterAssets(all, { issuers: ['Ondo'], chainIds: [56] }))).toEqual([])
  })

  it('matches any of the selected issuers and networks', () => {
    expect(tickers(filterAssets(all, { issuers: ['Ondo', 'xStocks'] }))).toEqual(['AAPL', 'MSFT', 'SPY', 'QQQ'])
    expect(tickers(filterAssets(all, { issuers: ['xStocks'], chainIds: [1, 56] }))).toEqual(['SPY', 'QQQ'])
    expect(tickers(filterAssets(all, { issuers: [], chainIds: [] }))).toEqual(['AAPL', 'MSFT', 'SPY', 'QQQ'])
  })

  it('drops description and typo matches when a ticker, title or symbol matches', () => {
    const META = asset('META', 'Meta Platforms', 6, null, ['METAx'])
    const SLV = asset('SLV', 'iShares Silver Trust', 5, null, [], {
      profile: { description: 'Tracks the price of silver, a precious metal.', sector: 'ETF · Commodities' },
    })

    expect(tickers(filterByQuery([SLV, META], 'meta'))).toEqual(['META'])
    expect(tickers(filterByQuery([SLV, META], 'silver'))).toEqual(['SLV'])
    expect(tickers(filterByQuery([SLV, META], 'precious'))).toEqual(['SLV'])
    expect(tickers(filterByQuery([SLV, META], 'mtea'))).toEqual(['META'])
  })

  it('keeps description matches when the field match was filtered out beforehand', () => {
    const SLV = asset('SLV', 'iShares Silver Trust', 5, null, [], {
      profile: { description: 'Tracks the price of silver, a precious metal.', sector: 'ETF · Commodities' },
    })

    expect(tickers(filterByQuery([SLV], 'meta'))).toEqual(['SLV'])
  })

  it('filters by query and tickers', () => {
    expect(tickers(filterByQuery(all, 'invesco'))).toEqual(['QQQ'])
    expect(tickers(filterByQuery(all, '  '))).toEqual(['AAPL', 'MSFT', 'SPY', 'QQQ'])
    expect(tickers(filterAssets(all, { tickers: ['MSFT', 'QQQ'] }))).toEqual(['MSFT', 'QQQ'])
    expect(filterAssets(all, { tickers: [] })).toEqual([])
  })
})

describe('filterByMarket', () => {
  const all = [AAPL, MSFT, NVDA, META]

  it('keeps assets at or above the minimums and drops the ones without market data', () => {
    expect(tickers(filterByMarket(all, {}))).toEqual(['AAPL', 'MSFT', 'NVDA', 'META'])
    expect(tickers(filterByMarket(all, { minMarketCap: 200 }))).toEqual(['MSFT', 'NVDA'])
    expect(tickers(filterByMarket(all, { minVolume24h: 1 }))).toEqual(['AAPL', 'MSFT', 'NVDA'])
    expect(tickers(filterByMarket(all, { minMarketCap: 200, minVolume24h: 2 }))).toEqual([])
  })
})

describe('paginate', () => {
  const items = [1, 2, 3, 4, 5]

  it('returns the requested page', () => {
    expect(paginate(items, 2, 2)).toEqual({ items: [3, 4], totalPages: 3 })
  })

  it('returns an empty page beyond the end', () => {
    expect(paginate(items, 4, 2)).toEqual({ items: [], totalPages: 3 })
  })

  it('reports at least one page for an empty list', () => {
    expect(paginate([], 1, 20)).toEqual({ items: [], totalPages: 1 })
  })
})
