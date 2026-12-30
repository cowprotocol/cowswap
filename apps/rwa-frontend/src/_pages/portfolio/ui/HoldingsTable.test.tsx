import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { fireEvent, render, screen } from '@testing-library/react'

import { HoldingsTable } from './HoldingsTable'

import type { Holding } from '../lib/holdings'
import type { RwaTokenSummary } from '@/entities/asset'

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }))
jest.mock('@/features/connect-wallet', () => ({ ConnectButton: () => null }))

function cellStartingWith(text: string) {
  return (_content: string, element: Element | null): boolean =>
    element?.tagName === 'TD' && (element.textContent ?? '').startsWith(text)
}

function token(symbol: string, chainId: number, address: string, issuer: string): RwaTokenSummary {
  return { chainId, address, symbol, decimals: 18, issuer }
}

const NVDAX = token('NVDAx', 1, '0x0000000000000000000000000000000000000001', 'xStocks')
const NVDAON = token('NVDAon', 56, '0x0000000000000000000000000000000000000002', 'Ondo')
const AAPLX = token('AAPLx', 1, '0x0000000000000000000000000000000000000003', 'xStocks')

const HOLDINGS: Holding[] = [
  {
    asset: { ticker: 'NVDA', title: 'NVIDIA', type: 'stock', tokens: [NVDAX, NVDAON] },
    price: 225,
    tokens: [
      { token: NVDAX, balance: '3000012345000000000', shares: 3, value: 675 },
      { token: NVDAON, balance: '2000000000000000000', shares: 2.11, value: 474.65 },
    ],
    shares: 5.11,
    value: 1149.65,
  },
  {
    asset: { ticker: 'AAPL', title: 'Apple', type: 'stock', tokens: [AAPLX] },
    price: null,
    tokens: [{ token: AAPLX, balance: '4000000000000000000', shares: 4, value: null }],
    shares: 4,
    value: null,
  },
]

describe('HoldingsTable', () => {
  it('starts with the tokens of a multi-token asset shown and of a single-token asset hidden', () => {
    render(
      <HoldingsTable
        holdings={HOLDINGS}
        getLogoUrl={() => null}
        isWalletEmpty={false}
        isFiltered={false}
        arePricesLoading={false}
      />,
    )

    expect(screen.getByRole('button', { name: 'Hide NVIDIA stock tokens', expanded: true })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Show Apple stock tokens', expanded: false })).toBeTruthy()
    expect(screen.getByText(cellStartingWith('3.0000 NVDAx'))).toBeTruthy()
    expect(screen.getByText(cellStartingWith('≈\u00A0$1,149.65'))).toBeTruthy()
    expect(screen.queryByText(cellStartingWith('4.0000 AAPLx'))).toBeNull()
  })

  it('shows the exact amount of a token on hover', () => {
    render(
      <HoldingsTable
        holdings={HOLDINGS}
        getLogoUrl={() => null}
        isWalletEmpty={false}
        isFiltered={false}
        arePricesLoading={false}
      />,
    )

    fireEvent.focus(screen.getByText('3.0000'))

    expect(screen.getByRole('tooltip').textContent).toBe('3.000012345')
  })

  it('has no tooltip on an amount that is not rounded', () => {
    render(
      <HoldingsTable
        holdings={HOLDINGS}
        getLogoUrl={() => null}
        isWalletEmpty={false}
        isFiltered={false}
        arePricesLoading={false}
      />,
    )

    const cell = screen.getByText(cellStartingWith('2.0000 NVDAon'))

    expect(cell.querySelector('[tabindex]')).toBe(null)
  })

  it('shows a shimmer instead of a dash while prices are loading', () => {
    const unpricedHoldings = HOLDINGS.map((holding) => ({
      ...holding,
      price: null,
      value: null,
      tokens: holding.tokens.map((tokenHolding) => ({ ...tokenHolding, value: null })),
    }))

    render(
      <HoldingsTable
        holdings={unpricedHoldings}
        getLogoUrl={() => null}
        isWalletEmpty={false}
        isFiltered={false}
        arePricesLoading
      />,
    )

    expect(screen.queryByText('—')).toBeNull()
    expect(screen.getByRole('table').getAttribute('aria-busy')).toBe('true')
    expect(document.querySelectorAll('.valueSkeleton')).toHaveLength(4)
  })

  it('shows a dash without the approximation sign for an unpriced asset, and toggles its tokens', () => {
    render(
      <HoldingsTable
        holdings={HOLDINGS}
        getLogoUrl={() => null}
        isWalletEmpty={false}
        isFiltered={false}
        arePricesLoading={false}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Show Apple stock tokens' }))

    expect(screen.getByText(cellStartingWith('4.0000 AAPLx'))).toBeTruthy()
    expect(screen.getAllByText('—')).toHaveLength(2)
  })

  it('links a listed asset and a Robinhood-only asset, and shows an asset on an unlisted network unlinked', () => {
    const run = token('RUN', SupportedChainId.ROBINHOOD, '0x0000000000000000000000000000000000000005', 'Robinhood')
    const sepolia = token('SEPL', SupportedChainId.SEPOLIA, '0x0000000000000000000000000000000000000007', 'Test')
    const robinhoodHolding: Holding = {
      asset: { ticker: 'RUN', title: 'Sunrun', type: 'stock', tokens: [run] },
      price: null,
      tokens: [{ token: run, balance: '1000000000000000000', shares: 1, value: null }],
      shares: 1,
      value: null,
    }
    const sepoliaHolding: Holding = {
      asset: { ticker: 'SEPL', title: 'Sepolia Only', type: 'stock', tokens: [sepolia] },
      price: null,
      tokens: [{ token: sepolia, balance: '1000000000000000000', shares: 1, value: null }],
      shares: 1,
      value: null,
    }

    render(
      <HoldingsTable
        holdings={[...HOLDINGS, robinhoodHolding, sepoliaHolding]}
        getLogoUrl={() => null}
        isWalletEmpty={false}
        isFiltered={false}
        arePricesLoading={false}
      />,
    )

    expect(screen.getByRole('link', { name: 'NVIDIA' }).getAttribute('href')).toBe('/asset/NVDA?from=portfolio')
    expect(screen.getByRole('link', { name: 'Sunrun' }).getAttribute('href')).toBe('/asset/RUN?from=portfolio')
    expect(screen.getByRole('button', { name: 'Sunrun actions' })).toBeTruthy()
    expect(screen.getByText('Sepolia Only')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Sepolia Only' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Sepolia Only actions' })).toBeNull()
  })

  it('links each token to its asset page with the token selected', () => {
    render(
      <HoldingsTable
        holdings={HOLDINGS}
        getLogoUrl={() => null}
        isWalletEmpty={false}
        isFiltered={false}
        arePricesLoading={false}
      />,
    )

    expect(screen.getByRole('link', { name: 'NVDAon · Ondo' }).getAttribute('href')).toBe(
      '/asset/NVDA?token=56%3A0x0000000000000000000000000000000000000002&from=portfolio',
    )
  })

  it('links a Robinhood token of a listed asset, and shows a token on an unlisted network unlinked', () => {
    const nvdaRobinhood = token(
      'NVDA',
      SupportedChainId.ROBINHOOD,
      '0x0000000000000000000000000000000000000006',
      'Robinhood',
    )
    const nvdaSepolia = token('NVDA', SupportedChainId.SEPOLIA, '0x0000000000000000000000000000000000000008', 'Test')
    const [nvidia] = HOLDINGS
    const holding: Holding = {
      ...nvidia,
      asset: { ...nvidia.asset, tokens: [...nvidia.asset.tokens, nvdaRobinhood, nvdaSepolia] },
      tokens: [
        ...nvidia.tokens,
        { token: nvdaRobinhood, balance: '1000000000000000000', shares: 1, value: null },
        { token: nvdaSepolia, balance: '1000000000000000000', shares: 1, value: null },
      ],
    }

    render(
      <HoldingsTable
        holdings={[holding]}
        getLogoUrl={() => null}
        isWalletEmpty={false}
        isFiltered={false}
        arePricesLoading={false}
      />,
    )

    expect(screen.getByRole('link', { name: 'NVDA · Robinhood' }).getAttribute('href')).toBe(
      '/asset/NVDA?token=4663%3A0x0000000000000000000000000000000000000006&from=portfolio',
    )
    expect(screen.getByText('NVDA · Test')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'NVDA · Test' })).toBeNull()
    expect(screen.getByRole('link', { name: 'NVDAon · Ondo' })).toBeTruthy()
  })

  it('invites an empty wallet to explore assets', () => {
    render(
      <HoldingsTable holdings={[]} getLogoUrl={() => null} isWalletEmpty isFiltered={false} arePricesLoading={false} />,
    )

    expect(screen.getByRole('heading', { name: 'No stock tokens in this wallet yet' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Explore assets' }).getAttribute('href')).toBe('/')
  })

  it('tells a wallet with holdings that none match the filters', () => {
    render(
      <HoldingsTable holdings={[]} getLogoUrl={() => null} isWalletEmpty={false} isFiltered arePricesLoading={false} />,
    )

    expect(screen.getByText('No positions match the filters')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Explore assets' })).toBeNull()
  })

  it('blames the networks that loaded, not the filters, when none is set', () => {
    render(
      <HoldingsTable
        holdings={[]}
        getLogoUrl={() => null}
        isWalletEmpty={false}
        isFiltered={false}
        arePricesLoading={false}
      />,
    )

    expect(screen.getByText('No positions on the networks that loaded')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Explore assets' })).toBeNull()
  })
})
