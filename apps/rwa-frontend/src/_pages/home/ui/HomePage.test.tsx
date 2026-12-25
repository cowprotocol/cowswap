import { createStore, Provider } from 'jotai'

import { QueryClient } from '@tanstack/query-core'

import { act, fireEvent, render, type RenderResult, screen, waitFor, within } from '@testing-library/react'
import { queryClientAtom } from 'jotai-tanstack-query'

import { HomePage } from './HomePage'

import { formatRefTime } from '../lib/formatRefTime'
import { DEFAULT_ASSETS_PAGE_QUERY } from '../model/assetsPageQuery'

import {
  assetsPageQueryOptions,
  type RwaAssetListItem,
  type RwaAssetsPage,
  type RwaMarketOverview,
  type RwaMarketOverviewItem,
} from '@/entities/asset'

const NVDA: RwaMarketOverviewItem = {
  ticker: 'NVDA',
  title: 'NVIDIA',
  logoUrl: null,
  change24h: 0.8,
  volume24h: 12_400_000,
  series: [
    { time: 0, value: 1 },
    { time: 1, value: 2 },
  ],
}

const UPDATED_AT = '2026-10-01T14:00:00.000Z'

const OVERVIEW: RwaMarketOverview = {
  totals: {
    marketCap: 526_000_000,
    volume24h: 29_000_000,
    marketCapSeries: [
      { time: 0, value: 1 },
      { time: 1, value: 2 },
    ],
  },
  mostTraded: [{ ...NVDA, series: null }],
  gainers: [NVDA],
  losers: [],
  updatedAt: UPDATED_AT,
  tradingTime: { title: 'US market open', start: '09:30', end: '16:00', timeZone: 'America/New_York' },
  degraded: false,
}

const NVDA_LIST_ITEM: RwaAssetListItem = {
  ticker: 'NVDA',
  coingeckoId: 'nvda',
  title: 'NVIDIA',
  type: 'stock',
  priority: 10,
  tokens: [
    {
      chainId: 1,
      address: '0x0000000000000000000000000000000000000001',
      symbol: 'NVDAx',
      name: 'NVIDIA xStock',
      decimals: 18,
      issuer: 'xStocks',
    },
    {
      chainId: 1,
      address: '0x0000000000000000000000000000000000000002',
      symbol: 'NVDAon',
      name: 'NVIDIA (Ondo Tokenized)',
      decimals: 18,
      issuer: 'Ondo',
    },
  ],
  market: {
    price: 180,
    change24h: 0.8,
    dayLow: 175,
    dayHigh: 182,
    marketCap: 180_000_000,
    volume24h: 12_400_000,
    updatedAt: '2026-10-01T14:00:00.000Z',
    tokens: {},
    sharesPerToken: {},
  },
  series: null,
}

const ASSETS_PAGE: RwaAssetsPage = {
  items: [NVDA_LIST_ITEM],
  page: 1,
  pageSize: 10,
  total: 1,
  typeTotal: 1,
  totalPages: 1,
  issuers: ['Ondo', 'xStocks'],
  chainIds: [1],
  degraded: false,
  marketsDegraded: false,
  tokenMarketsDegraded: false,
  marketsRetryAt: null,
  tokenMarketsRetryAt: null,
}

const DEGRADED_ASSETS_PAGE: RwaAssetsPage = {
  ...ASSETS_PAGE,
  items: [],
  total: 0,
  totalPages: 0,
  degraded: true,
  marketsDegraded: true,
  tokenMarketsDegraded: true,
}

interface RenderHomePageOptions {
  /** The default table page the server renders */
  serverAssetsPage?: RwaAssetsPage
  queryClient?: QueryClient
}

function mockApi(overview: RwaMarketOverview | null, assetsPage: RwaAssetsPage | null = null): void {
  global.fetch = jest.fn((url: string) => {
    const body = url.endsWith('/market-overview') ? overview : url.includes('/assets?') ? assetsPage : null

    return Promise.resolve(
      body
        ? { ok: true, status: 200, json: () => Promise.resolve(body) }
        : { ok: false, status: 500, json: () => Promise.resolve({ error: 'Upstream failed' }) },
    )
  }) as unknown as typeof fetch
}

function mockPendingAssetsApi(overview: RwaMarketOverview): void {
  global.fetch = jest.fn((url: string) =>
    url.includes('/assets?')
      ? new Promise(() => undefined)
      : Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(overview) }),
  ) as unknown as typeof fetch
}

function renderHomePage({
  serverAssetsPage,
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } }),
}: RenderHomePageOptions = {}): RenderResult {
  const store = createStore()

  if (serverAssetsPage)
    queryClient.setQueryData(assetsPageQueryOptions(DEFAULT_ASSETS_PAGE_QUERY).queryKey, serverAssetsPage)
  store.set(queryClientAtom, queryClient)

  return render(
    <Provider store={store}>
      <HomePage />
    </Provider>,
  )
}

describe('HomePage', () => {
  afterEach(() => {
    jest.useRealTimers()
    localStorage.clear()
  })

  it('renders the heading and the table search', () => {
    mockApi(OVERVIEW)
    renderHomePage()

    expect(screen.getByRole('heading', { level: 1, name: 'Tokenized stocks, ETFs and commodities' })).toBeTruthy()
    expect(screen.getByRole('searchbox', { name: 'Search assets' })).toBeTruthy()
  })

  it('renders the type toggles with All selected and the asset rows', async () => {
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    expect(await screen.findByText('$180M')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'All', pressed: true })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Stocks', pressed: false })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'ETFs', pressed: false })).toBeTruthy()
    expect(screen.getByText('2 issuers')).toBeTruthy()
    expect(screen.getByText('on Ethereum')).toBeTruthy()
  })

  it('selects one type at a time and unselects All', async () => {
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    fireEvent.click(await screen.findByRole('button', { name: 'ETFs' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Commodities' }))

    expect(await screen.findByRole('button', { name: 'Commodities', pressed: true })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'ETFs', pressed: false })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'All', pressed: false })).toBeTruthy()
    await waitFor(() => expect(String((global.fetch as jest.Mock).mock.calls.at(-1)?.[0])).toContain('type=commodity'))
  })

  it('keeps the type filter through the market refresh', async () => {
    const { refetchInterval } = assetsPageQueryOptions(DEFAULT_ASSETS_PAGE_QUERY)
    if (typeof refetchInterval !== 'number') throw new Error('The assets page has no market refresh interval')

    jest.useFakeTimers()
    mockApi(OVERVIEW, ASSETS_PAGE)
    const fetchMock = global.fetch as jest.Mock
    renderHomePage()

    fireEvent.click(await screen.findByRole('button', { name: 'ETFs' }))
    await waitFor(() => expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain('type=index'))
    const callsBeforeRefresh = fetchMock.mock.calls.length

    await act(() => jest.advanceTimersByTimeAsync(refetchInterval))

    const refreshedAssetsUrls = fetchMock.mock.calls
      .slice(callsBeforeRefresh)
      .map(([url]) => String(url))
      .filter((url) => url.includes('/assets?'))

    expect(refreshedAssetsUrls).not.toHaveLength(0)
    expect(refreshedAssetsUrls.every((url) => url.includes('type=index'))).toBe(true)
    expect(screen.getByRole('button', { name: 'ETFs', pressed: true })).toBeTruthy()
  })

  it('toggles a type off when it is selected again', async () => {
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    fireEvent.click(await screen.findByRole('button', { name: 'ETFs' }))
    fireEvent.click(await screen.findByRole('button', { name: 'ETFs', pressed: true }))

    await screen.findByRole('button', { name: 'ETFs', pressed: false })
    expect(screen.getByRole('button', { name: 'All', pressed: true })).toBeTruthy()
    expect(String((global.fetch as jest.Mock).mock.calls.at(-1)?.[0])).not.toContain('type=')
  })

  it('returns to all types with All', async () => {
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    fireEvent.click(await screen.findByRole('button', { name: 'ETFs' }))
    fireEvent.click(await screen.findByRole('button', { name: 'All', pressed: false }))

    expect(await screen.findByRole('button', { name: 'All', pressed: true })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'ETFs', pressed: false })).toBeTruthy()
    expect(String((global.fetch as jest.Mock).mock.calls.at(-1)?.[0])).not.toContain('type=')

    fireEvent.click(screen.getByRole('button', { name: 'All', pressed: true }))

    expect(screen.getByRole('button', { name: 'All', pressed: true })).toBeTruthy()
  })

  it('counts the set filters without the type and clears them with the type', async () => {
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    await screen.findByText('$180M')
    fireEvent.click(screen.getByRole('button', { name: 'ETFs' }))
    fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Ondo' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'xStocks' }))
    fireEvent.click(
      within(screen.getByRole('radiogroup', { name: 'Tokenized market cap' })).getByRole('radio', { name: '$10M+' }),
    )

    expect(await screen.findByRole('button', { name: 'Filters 2 active' })).toBeTruthy()
    expect(screen.getByText('2 of 2')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))

    expect(await screen.findByRole('button', { name: 'Filters' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
    expect(screen.getByRole('button', { name: 'All', pressed: true })).toBeTruthy()
    expect(
      within(screen.getByRole('radiogroup', { name: 'Tokenized market cap' })).getByRole('radio', { name: 'Any' }),
    ).toHaveProperty('checked', true)
  })

  it('restores the filters stored by a previous visit', async () => {
    localStorage.setItem(
      'rwaAssetsFilters:v1',
      JSON.stringify({ type: 'index', issuers: ['Ondo'], chainIds: [1], minMarketCap: null, minVolume24h: 1000000 }),
    )
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    expect(await screen.findByRole('button', { name: 'Filters 3 active' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'ETFs', pressed: true })).toBeTruthy()
    await waitFor(() =>
      expect(String((global.fetch as jest.Mock).mock.calls.at(-1)?.[0])).toContain(
        'type=index&issuer=Ondo&chainId=1&minVolume24h=1000000',
      ),
    )
  })

  it('hides the server-rendered rows while the stored filters load', async () => {
    localStorage.setItem('rwaAssetsFilters:v1', JSON.stringify({ type: 'index' }))
    mockPendingAssetsApi(OVERVIEW)
    renderHomePage({ serverAssetsPage: ASSETS_PAGE })

    expect(await screen.findByRole('button', { name: 'ETFs', pressed: true })).toBeTruthy()
    expect(screen.queryByText('$180M')).toBeNull()
  })

  it('keeps the server-rendered rows while a filter picked on the page loads', async () => {
    mockPendingAssetsApi(OVERVIEW)
    renderHomePage({ serverAssetsPage: ASSETS_PAGE })

    expect(await screen.findByText('$180M')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'ETFs' }))

    expect(await screen.findByRole('button', { name: 'ETFs', pressed: true })).toBeTruthy()
    expect(screen.getByText('$180M')).toBeTruthy()
  })

  it('shows the scope of a filtered table in the footer', async () => {
    mockApi(OVERVIEW, { ...ASSETS_PAGE, typeTotal: 5 })
    renderHomePage()

    expect(await screen.findByText('Showing 1 of 5 assets')).toBeTruthy()
  })

  it('shows a dash in the 24h chart column of an asset without a series', async () => {
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    const chartCell = (await screen.findByText('$180M')).closest('tr')?.lastElementChild

    expect(chartCell?.querySelector('svg')).toBeNull()
    expect(chartCell?.textContent).toBe('—')
  })

  it('requests the selected type, issuer and sort', async () => {
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    fireEvent.click(await screen.findByRole('button', { name: 'ETFs' }))
    fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'xStocks' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Ondo' }))
    fireEvent.click(
      within(screen.getByRole('radiogroup', { name: '24h total volume' })).getByRole('radio', { name: '$1M+' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Asset' }))

    await waitFor(() =>
      expect(screen.getByRole('columnheader', { name: 'Asset' }).getAttribute('aria-sort')).toBe('ascending'),
    )
    const lastUrl = String((global.fetch as jest.Mock).mock.calls.at(-1)?.[0])

    expect(lastUrl).toContain('type=index')
    expect(lastUrl).toContain('issuer=Ondo%2CxStocks')
    expect(lastUrl).toContain('minVolume24h=1000000')
    expect(lastUrl).toContain('sort=title')
    expect(lastUrl).toContain('order=asc')
  })

  it('sorts by 24h volume by default and ignores the v2 stored sort', async () => {
    localStorage.setItem('rwaAssetsSort:v2', JSON.stringify({ sort: 'marketCap', order: 'desc' }))
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    const header = await screen.findByRole('columnheader', { name: /^24h total volume/ })

    expect(header.getAttribute('aria-sort')).toBe('descending')
    expect(screen.getByRole('columnheader', { name: 'Tokenized market cap' })).toBeTruthy()
    expect(
      (global.fetch as jest.Mock).mock.calls
        .map(([url]) => String(url))
        .some((url) => url.includes('/assets?') && url.includes('sort=volume24h')),
    ).toBe(true)
    expect(
      (global.fetch as jest.Mock).mock.calls
        .map(([url]) => String(url))
        .every((url) => !url.includes('/assets?') || !url.includes('sort=marketCap')),
    ).toBe(true)
  })

  it('requests 10 assets per page', async () => {
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    await screen.findByText('$180M')

    expect(
      (global.fetch as jest.Mock).mock.calls
        .map(([url]) => String(url))
        .some((url) => url.includes('/assets?') && url.includes('pageSize=10')),
    ).toBe(true)
  })

  it('labels the totals and most traded with the tokenized market figures, at a local reference time', async () => {
    mockApi(OVERVIEW)
    renderHomePage()

    const totals = await screen.findByRole('region', { name: 'Market overview' })

    expect(totals.textContent).toContain('Tokenized market cap')
    expect(totals.textContent).toContain('24h total volume')
    expect(await screen.findByText(`Ref. ${formatRefTime(UPDATED_AT)}`)).toBeTruthy()

    const mostTraded = screen.getByRole('region', { name: 'Most traded' })
    const topMovers = screen.getByRole('region', { name: 'Top movers' })

    expect(mostTraded.textContent).toContain('24h total volume · DEX volume chart · All networks')
    expect(within(mostTraded).getByRole('img', { name: 'About total volume' })).toBeTruthy()
    expect(within(topMovers).getByRole('img', { name: 'About market data' })).toBeTruthy()
  })

  it('stores starred assets and requests them in the watchlist mode', async () => {
    mockApi(OVERVIEW, ASSETS_PAGE)
    renderHomePage()

    fireEvent.click(await screen.findByRole('button', { name: 'Save NVIDIA to watchlist' }))

    expect(screen.getByRole('button', { name: 'Remove NVIDIA from watchlist' })).toBeTruthy()
    expect(JSON.parse(localStorage.getItem('rwaWatchlist:v1') ?? '[]')).toEqual(['NVDA'])

    fireEvent.click(screen.getByRole('button', { name: 'Watchlist' }))
    await screen.findByRole('button', { name: 'Watchlist', pressed: true })

    expect(String((global.fetch as jest.Mock).mock.calls.at(-1)?.[0])).toContain('tickers=NVDA')
  })

  it('renders the cards from the overview', async () => {
    mockApi(OVERVIEW)
    renderHomePage()

    expect(await screen.findByText('$526M')).toBeTruthy()
    expect(screen.getByText('$29M')).toBeTruthy()
    expect(screen.getByText('$12.4M')).toBeTruthy()
    expect(screen.getByText('+0.80%')).toBeTruthy()
    expect(screen.getAllByRole('link', { name: /NVIDIA/ })[0]?.getAttribute('href')).toBe('/asset/NVDA')
  })

  it('renders rows with a dash instead of the sparkline when series is null', async () => {
    mockApi(OVERVIEW)
    renderHomePage()

    await screen.findByText('$12.4M')
    const mostTraded = screen.getByRole('region', { name: 'Most traded' })

    expect(mostTraded.querySelector('polyline')).toBeNull()
    expect(mostTraded.textContent).toContain('NVIDIA')
    expect(within(mostTraded).getAllByText('—').length).toBeGreaterThan(0)
  })

  it('shows the empty text for an empty list', async () => {
    mockApi(OVERVIEW)
    renderHomePage()

    await screen.findByText('+0.80%')
    fireEvent.click(screen.getByRole('button', { name: 'Losers' }))

    expect(screen.getByText('No losers in the last 24 hours')).toBeTruthy()
  })

  it('labels retained overview totals as outdated', async () => {
    mockApi({ ...OVERVIEW, degraded: true })
    renderHomePage()

    const totals = await screen.findByRole('region', { name: 'Market overview' })

    expect(await within(totals).findByText('Market data may be outdated')).toBeTruthy()
    expect(within(totals).getByText('Last load')).toBeTruthy()
    expect(within(totals).queryByText('Today')).toBeNull()
  })

  it('labels retained volume as outdated when market cap is missing', async () => {
    mockApi({
      ...OVERVIEW,
      totals: { ...OVERVIEW.totals, marketCap: null },
      degraded: true,
    })
    renderHomePage()

    const totals = await screen.findByRole('region', { name: 'Market overview' })

    expect(await within(totals).findByText('Market data may be outdated')).toBeTruthy()
    expect(within(totals).getByText('Last load')).toBeTruthy()
    expect(within(totals).queryByText('Today')).toBeNull()
    expect(within(totals).getByText('$29M')).toBeTruthy()
  })

  it('shows dashes for null totals', async () => {
    mockApi({ ...OVERVIEW, totals: { marketCap: null, volume24h: null, marketCapSeries: null }, degraded: true })
    renderHomePage()

    const totals = await screen.findByRole('region', { name: 'Market overview' })

    expect(await within(totals).findAllByText('—')).toHaveLength(2)
    expect(totals.querySelector('polyline')).toBeNull()
  })

  it('tells degraded data apart from an empty market', async () => {
    mockApi({ ...OVERVIEW, mostTraded: [], gainers: [], degraded: true }, DEGRADED_ASSETS_PAGE)
    renderHomePage()

    expect(await screen.findAllByText('Data temporarily unavailable')).toHaveLength(2)
    expect(await screen.findAllByText('Market data is temporarily unavailable')).toHaveLength(1)
    expect(screen.queryByText('No trades in the last 24 hours')).toBeNull()
    expect(screen.queryByText('No gainers in the last 24 hours')).toBeNull()
  })

  it('shows an error when the overview fails', async () => {
    mockApi(null)
    renderHomePage()

    expect(await screen.findByText(/Failed to load the market overview/)).toBeTruthy()
  })
})
