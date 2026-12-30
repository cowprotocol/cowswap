/**
 * @jest-environment node
 */
import { coingeckoProvider, toCandles, toCandlesFromPoints, toChartPoints } from './marketData'

const mockCacheEntries = new Map<string, unknown>()

// Like the Next data cache, keeps the first successful entry and serves it however old it is
jest.mock('next/cache', () => ({
  unstable_cache: <T extends unknown[], R>(load: (...args: T) => Promise<R>, keyParts: string[]) => {
    return async (...args: T): Promise<R> => {
      const key = JSON.stringify([keyParts, args])
      const cached = mockCacheEntries.get(key)

      if (cached !== undefined) return cached as R

      const result = await load(...args)
      mockCacheEntries.set(key, result)

      return result
    }
  },
}))

jest.mock('@/shared/api/coingecko/retryBackoff', () => ({
  withRetryBackoff: <T>(_key: string, load: () => Promise<T>) => load(),
}))

jest.mock('../model/registry', () => ({
  getAllAssets: () => mockRegistryAssets,
}))

import type { RwaAsset } from '../model/types'

let mockRegistryAssets: RwaAsset[] = []

const NVDA: RwaAsset = {
  ticker: 'NVDA',
  coingeckoId: 'nvda',
  title: 'NVIDIA',
  type: 'stock',
  priority: 9,
  tokens: [
    {
      chainId: 1,
      address: '0x2D1F7226Bd1F780AF6B9A49DCC0aE00E8Df4bDEE',
      symbol: 'NVDAon',
      name: 'NVIDIA (Ondo Tokenized)',
      decimals: 18,
      issuer: 'Ondo',
      coingeckoId: 'nvidia-ondo-tokenized-stock',
    },
    {
      chainId: 56,
      address: '0xA9ee28c80F960B889DFbd1902055218cba016F75',
      symbol: 'NVDAon',
      name: 'NVIDIA (Ondo Tokenized)',
      decimals: 18,
      issuer: 'Ondo',
      coingeckoId: 'nvidia-ondo-tokenized-stock',
    },
    {
      chainId: 1,
      address: '0xc845b2894dBddd03858fd2D643B4eF725fE0849d',
      symbol: 'NVDAx',
      name: 'NVIDIA xStock',
      decimals: 18,
      issuer: 'xStocks',
      coingeckoId: 'nvidia-xstock',
    },
  ],
}

const FULL_RWA_PAGE = Array.from({ length: 250 }, (_, index) => ({
  id: `rwa-${index}`,
  image: null,
  tokenized_market_data: null,
}))

const NO_DATA: RwaAsset = { ...NVDA, ticker: 'NONE', tokens: [{ ...NVDA.tokens[0], coingeckoId: undefined }] }

/** An asset with `count` tokens on mainnet, `filler-<n>` coins at `0x<n>` addresses */
function fillerAsset(count: number): RwaAsset {
  return {
    ...NVDA,
    ticker: 'FILLER',
    coingeckoId: 'filler',
    tokens: Array.from({ length: count }, (_, index) => ({
      ...NVDA.tokens[0],
      address: `0x${String(index).padStart(40, '0')}`,
      coingeckoId: `filler-${String(index).padStart(3, '0')}`,
    })),
  }
}

beforeEach(() => {
  mockRegistryAssets = [NVDA]
  mockCacheEntries.clear()
})

function mockFetch(body: unknown, ok = true): jest.Mock {
  const fetchMock = jest.fn().mockResolvedValue({ ok, status: ok ? 200 : 429, json: () => Promise.resolve(body) })
  global.fetch = fetchMock

  return fetchMock
}

describe('toChartPoints', () => {
  it('converts ms timestamps to seconds and keeps time strictly ascending', () => {
    expect(
      toChartPoints([
        [1_000, 1],
        [2_000, 2],
        [2_500, 3],
        [3_000, 4],
      ]),
    ).toEqual([
      { time: 1, value: 1 },
      { time: 2, value: 3 },
      { time: 3, value: 4 },
    ])
  })
})

describe('coingeckoProvider.getRwaChart', () => {
  const env = { ...process.env }

  beforeEach(() => {
    process.env.COINGECKO_API_KEY = 'key'
    process.env.COINGECKO_API_PLAN = 'pro'
  })

  afterEach(() => {
    process.env = { ...env }
    jest.restoreAllMocks()
  })

  it('charts the tokenized prices of the RWA', async () => {
    const fetchMock = mockFetch({
      tokenized_prices: [
        [1_000_000, 10],
        [1_300_000, 11],
      ],
    })

    expect(await coingeckoProvider.getRwaChart('nvidia', '1W')).toEqual([
      { time: 1000, value: 10 },
      { time: 1300, value: 11 },
    ])
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      'https://pro-api.coingecko.com/api/v3/rwas/nvidia/market_chart?vs_currency=usd&days=7',
    )
  })

  it('builds the candles from the tokenized prices of the RWA', async () => {
    mockFetch({
      tokenized_prices: [
        [0, 10],
        [600_000, 12],
        [1_200_000, 9],
        [1_800_000, 11],
      ],
    })

    expect(await coingeckoProvider.getRwaCandles('nvidia', '1D')).toEqual([
      { time: 0, open: 10, high: 12, low: 9, close: 9 },
      { time: 1800, open: 11, high: 11, low: 11, close: 11 },
    ])
  })

  it('returns null without the Pro plan', async () => {
    process.env.COINGECKO_API_PLAN = 'demo'
    const fetchMock = mockFetch({})

    expect(await coingeckoProvider.getRwaChart('nvidia', '1D')).toBeNull()
    expect(await coingeckoProvider.getRwaCandles('nvidia', '1D')).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('toCandlesFromPoints', () => {
  it('groups the points into candles stamped with their open time', () => {
    expect(
      toCandlesFromPoints(
        [
          { time: 3600, value: 5 },
          { time: 5400, value: 7 },
          { time: 7200, value: 6 },
          { time: 14_399, value: 4 },
        ],
        3600 * 2,
      ),
    ).toEqual([
      { time: 0, open: 5, high: 7, low: 5, close: 7 },
      { time: 7200, open: 6, high: 6, low: 4, close: 4 },
    ])
  })

  it('returns no candles without points', () => {
    expect(toCandlesFromPoints([], 3600)).toEqual([])
  })
})

describe('coingeckoProvider.getNetworkStats', () => {
  it('keeps the DEX volume of every token', async () => {
    const [ondo, xstock] = [NVDA.tokens[0], NVDA.tokens[2]]
    const fetchMock = mockFetch({
      data: [
        {
          attributes: {
            address: ondo?.address.toLowerCase(),
            normalized_total_supply: '1000.5',
            volume_usd: { h24: '814560.89' },
          },
        },
        { attributes: { address: xstock?.address, normalized_total_supply: null, volume_usd: { h24: '0.0' } } },
      ],
    })

    const stats = await coingeckoProvider.getNetworkStats(
      1,
      [ondo, xstock].filter((t) => t !== undefined),
    )

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      `/networks/eth/tokens/multi/${ondo?.address},${xstock?.address}`,
    )
    expect(stats).toEqual([
      { address: ondo?.address, dexVolume24h: 814560.89 },
      { address: xstock?.address, dexVolume24h: 0 },
    ])
  })

  it('requests the registry batch holding the tokens, shared with the other assets of the batch', async () => {
    const filler = fillerAsset(40)
    mockRegistryAssets = [filler]
    const fetchMock = mockFetch({ data: [] })
    const token = filler.tokens[35]

    await coingeckoProvider.getNetworkStats(1, token ? [token] : [])

    const addresses = filler.tokens.slice(30).map(({ address }) => address)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0][0])).toContain(`/tokens/multi/${addresses.join(',')}`)
  })

  it('throws when the upstream reports an error with HTTP 200', async () => {
    mockFetch({ status: { error_code: 429, error_message: 'Rate limited' } })

    const [ondo] = NVDA.tokens

    await expect(coingeckoProvider.getNetworkStats(1, ondo ? [ondo] : [])).rejects.toThrow('responded with 429')
  })

  it('returns empty stats on a network the onchain API does not index', async () => {
    const fetchMock = mockFetch({})

    const [ondo] = NVDA.tokens

    expect(await coingeckoProvider.getNetworkStats(57073, ondo ? [ondo] : [])).toEqual([
      { address: ondo?.address, dexVolume24h: null },
    ])
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('coingeckoProvider.getHourlyDexVolume', () => {
  const NOW_SECONDS = 1_790_000_000
  const LAST_HOUR = 1_789_999_200
  const env = { ...process.env }

  beforeEach(() => {
    process.env.COINGECKO_API_KEY = 'key'
    process.env.COINGECKO_API_PLAN = 'pro'
    jest.spyOn(Date, 'now').mockReturnValue(NOW_SECONDS * 1000)
  })

  afterEach(() => {
    process.env = { ...env }
    jest.restoreAllMocks()
  })

  const [ondoEth, ondoBsc] = NVDA.tokens
  const tokens = [ondoEth, ondoBsc].filter((t) => t !== undefined)

  it('sums hourly candle volumes of every token into a 24h window', async () => {
    const fetchMock = mockFetch({
      data: {
        attributes: {
          ohlcv_list: [
            [LAST_HOUR, 1, 1, 1, 1, 10],
            [LAST_HOUR - 3600, 1, 1, 1, 1, 5],
          ],
        },
      },
    })

    const series = await coingeckoProvider.getHourlyDexVolume(tokens)

    expect(String(fetchMock.mock.calls[0][0])).toBe(
      `https://pro-api.coingecko.com/api/v3/onchain/networks/eth/tokens/${ondoEth?.address}/ohlcv/hour?aggregate=1&limit=24&currency=usd`,
    )
    expect(series).toHaveLength(24)
    expect(series?.[23]).toEqual({ time: LAST_HOUR, value: 20 })
    expect(series?.[22]).toEqual({ time: LAST_HOUR - 3600, value: 10 })
    expect(series?.[0]).toEqual({ time: LAST_HOUR - 23 * 3600, value: 0 })
  })

  it('treats 404 as a token without candles', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 404, json: () => Promise.resolve({}) })

    const series = await coingeckoProvider.getHourlyDexVolume(tokens)

    expect(series).toHaveLength(24)
    expect(series?.every(({ value }) => value === 0)).toBe(true)
  })

  it('returns null without the Pro plan', async () => {
    process.env.COINGECKO_API_PLAN = 'demo'
    const fetchMock = mockFetch({})

    expect(await coingeckoProvider.getHourlyDexVolume(tokens)).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('throws on other upstream errors', async () => {
    mockFetch({}, false)

    await expect(coingeckoProvider.getHourlyDexVolume(tokens)).rejects.toThrow('responded with 429')
  })
})

describe('coingeckoProvider.getRwaMarkets', () => {
  it('pages until a short page and maps the tokenized market data', async () => {
    const lastPage = [
      {
        id: 'nvidia',
        image: 'nvda.png',
        tokenized_market_data: {
          current_price: 180,
          market_cap: 1000,
          total_volume: 50,
          high_24h: 182,
          low_24h: 175,
          price_change_percentage_24h: 1.5,
          last_updated: '2026-10-02T13:00:00Z',
          sparkline_in_7d: { price: [170, 180] },
        },
      },
    ]
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve(FULL_RWA_PAGE) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve(lastPage) })
    global.fetch = fetchMock

    const { byId: markets, stale } = await coingeckoProvider.getRwaMarkets(1)

    expect(stale).toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(String(fetchMock.mock.calls[0][0])).toContain('/rwas/markets?per_page=250&page=1&sparkline=true')
    expect(String(fetchMock.mock.calls[1][0])).toContain('/rwas/markets?per_page=250&page=2&sparkline=true')
    expect(markets.size).toBe(251)
    expect(markets.get('nvidia')).toEqual({
      price: 180,
      change24h: 1.5,
      dayLow: 175,
      dayHigh: 182,
      marketCap: 1000,
      volume24h: 50,
      updatedAt: '2026-10-02T13:00:00Z',
      sparkline7d: [170, 180],
    })
    expect(markets.get('rwa-0')).toEqual({
      price: null,
      change24h: null,
      dayLow: null,
      dayHigh: null,
      marketCap: null,
      volume24h: null,
      updatedAt: null,
      sparkline7d: [],
    })
  })

  it('requests the expected pages concurrently', async () => {
    const pending: ((page: unknown[]) => void)[] = []
    const fetchMock = jest.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          pending.push((page) => resolve({ ok: true, status: 200, json: () => Promise.resolve(page) }))
        }),
    )
    global.fetch = fetchMock

    const result = coingeckoProvider.getRwaMarkets(400)
    await Promise.resolve()

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('&page=2&')

    pending[0]?.(FULL_RWA_PAGE)
    pending[1]?.([{ id: 'nvidia', image: null, tokenized_market_data: null }])

    expect((await result).byId.size).toBe(251)
  })

  it('continues past the expected pages while the last page is full', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve(FULL_RWA_PAGE) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve([]) })
    global.fetch = fetchMock

    const { byId: markets } = await coingeckoProvider.getRwaMarkets(250)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(markets.size).toBe(250)
  })

  it('maps keys missing inside tokenized_market_data to null', async () => {
    mockFetch([{ id: 'sparse', tokenized_market_data: { current_price: 5 } }] as unknown as Record<string, unknown>[])

    const { byId: markets } = await coingeckoProvider.getRwaMarkets(1)

    expect(markets.get('sparse')).toEqual({
      price: 5,
      change24h: null,
      dayLow: null,
      dayHigh: null,
      marketCap: null,
      volume24h: null,
      updatedAt: null,
      sparkline7d: [],
    })
  })

  it('throws on upstream errors', async () => {
    mockFetch({}, false)

    await expect(coingeckoProvider.getRwaMarkets(1)).rejects.toThrow('responded with 429')
  })

  it('serves a snapshot younger than two revalidate periods', async () => {
    const now = 1_790_000_000_000
    jest.spyOn(Date, 'now').mockReturnValue(now)
    const fetchMock = mockFetch([{ id: 'nvidia', tokenized_market_data: { current_price: 180 } }])

    await coingeckoProvider.getRwaMarkets(1)
    jest.spyOn(Date, 'now').mockReturnValue(now + 360_000)

    const { byId, stale } = await coingeckoProvider.getRwaMarkets(1)

    expect(stale).toBe(false)
    expect(byId.get('nvidia')?.price).toBe(180)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    jest.restoreAllMocks()
  })

  it('marks a snapshot stale when its aged refresh fails', async () => {
    const now = 1_790_000_000_000
    jest.spyOn(Date, 'now').mockReturnValue(now)
    jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve([{ id: 'nvidia', tokenized_market_data: { current_price: 180 } }]),
      })
      .mockResolvedValue({ ok: false, status: 429, json: () => Promise.resolve({}) })
    global.fetch = fetchMock

    await coingeckoProvider.getRwaMarkets(1)
    jest.spyOn(Date, 'now').mockReturnValue(now + 360_001)

    const { byId, stale } = await coingeckoProvider.getRwaMarkets(1)

    expect(stale).toBe(true)
    expect(byId.get('nvidia')?.price).toBe(180)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    jest.restoreAllMocks()
  })
})

describe('coingeckoProvider.getTokenMarkets', () => {
  it('requests the registry batch holding the coins and keys the requested ones by coin id', async () => {
    mockRegistryAssets = [
      NVDA,
      { ...NVDA, ticker: 'AAPL', tokens: [{ ...NVDA.tokens[0], coingeckoId: 'apple-xstock' }] },
    ]
    const fetchMock = mockFetch([
      {
        id: 'apple-xstock',
        current_price: 250,
        market_cap: 10,
        total_volume: 1,
        image: 'apple.png',
        high_24h: 251,
        low_24h: 249,
        price_change_percentage_24h: 0.1,
        last_updated: '2026-09-28T13:00:00.000Z',
      },
      {
        id: 'nvidia-xstock',
        current_price: 231.8,
        market_cap: 43,
        total_volume: 5,
        image: 'xstock.png',
        high_24h: 232,
        low_24h: 223,
        price_change_percentage_24h: 2.6,
        last_updated: '2026-09-28T13:00:00.000Z',
      },
    ])

    const { byId: markets, stale } = await coingeckoProvider.getTokenMarkets(NVDA.tokens)

    expect(stale).toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0][0])).toContain('ids=apple-xstock,nvidia-ondo-tokenized-stock,nvidia-xstock')
    expect(markets).toEqual({ 'nvidia-xstock': { price: 231.8, marketCap: 43, volume24h: 5, logoUrl: 'xstock.png' } })
  })

  it('requests only the registry batches holding the coins', async () => {
    const filler = fillerAsset(300)
    mockRegistryAssets = [filler]
    const fetchMock = mockFetch([])

    await coingeckoProvider.getTokenMarkets(filler.tokens.slice(260, 262))

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0][0])).toContain('ids=filler-250,')
  })

  it('makes no request when no token has a coingeckoId', async () => {
    const fetchMock = mockFetch([])

    expect(await coingeckoProvider.getTokenMarkets(NO_DATA.tokens)).toEqual({ byId: {}, stale: false })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('marks token markets stale when an aged refresh fails', async () => {
    const now = 1_790_000_000_000
    jest.spyOn(Date, 'now').mockReturnValue(now)
    jest.spyOn(console, 'warn').mockImplementation(() => undefined)
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve([
            {
              id: 'nvidia-xstock',
              current_price: 231.8,
              market_cap: 43,
              total_volume: 5,
              image: 'xstock.png',
            },
          ]),
      })
      .mockResolvedValue({ ok: false, status: 429, json: () => Promise.resolve({}) })
    global.fetch = fetchMock

    await coingeckoProvider.getTokenMarkets(NVDA.tokens)
    jest.spyOn(Date, 'now').mockReturnValue(now + 120_001)

    const { byId, stale } = await coingeckoProvider.getTokenMarkets(NVDA.tokens)

    expect(stale).toBe(true)
    expect(byId['nvidia-xstock']?.price).toBe(231.8)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    jest.restoreAllMocks()
  })
})

describe('toCandles', () => {
  it('stamps candles with their open time and keeps time strictly ascending', () => {
    expect(
      toCandles(
        [
          [3_600_000, 1, 2, 0.5, 1.5],
          [5_400_000, 1.5, 3, 1, 2],
          [5_400_000, 9, 9, 9, 9],
        ],
        1_800,
      ),
    ).toEqual([
      { time: 1_800, open: 1, high: 2, low: 0.5, close: 1.5 },
      { time: 3_600, open: 1.5, high: 3, low: 1, close: 2 },
    ])
  })
})
