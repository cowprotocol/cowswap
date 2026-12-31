import { programmaticOrdersApi, type TwapOrderItem } from 'modules/twap'

import { fetchDcaParts } from './dcaPastTrades.service'

jest.mock('modules/twap', () => ({ programmaticOrdersApi: { fetchEoaTwapPartOrders: jest.fn() } }))

const fetchPage = jest.mocked(programmaticOrdersApi.fetchEoaTwapPartOrders)
const order = { id: 'plan', chainId: 1, partOrdersCount: 365 } as TwapOrderItem

describe('DCA part history', () => {
  beforeEach(() => {
    fetchPage.mockReset()
  })

  it('fetches in bounded batches and preserves the page order', async () => {
    const parts = Array.from({ length: 365 }, (_, i) => ({ orderUid: String(i) }))
    fetchPage.mockImplementation(
      async (_, __, page, size) =>
        ({
          items: parts.slice((page - 1) * size, page * size),
          totalCount: parts.length,
        }) as Awaited<ReturnType<typeof fetchPage>>,
    )
    const result = fetchDcaParts(order)
    expect(fetchPage).toHaveBeenCalledTimes(3)
    await expect(result).resolves.toEqual(parts)
    expect(fetchPage).toHaveBeenCalledTimes(4)
  })

  it('rejects repeated parts across pages', async () => {
    const part = { orderUid: 'duplicate' }
    fetchPage.mockImplementation(
      async (_, __, page) =>
        ({
          items: Array(page === 4 ? 65 : 100).fill(part),
          totalCount: 365,
        }) as Awaited<ReturnType<typeof fetchPage>>,
    )
    await expect(fetchDcaParts(order)).rejects.toThrow('Duplicate DCA part')
  })

  it('rejects partial pages instead of displaying stale totals', async () => {
    fetchPage.mockResolvedValue({ items: [], totalCount: 365 } as Awaited<ReturnType<typeof fetchPage>>)
    await expect(fetchDcaParts(order)).rejects.toThrow('Incomplete DCA order history')
  })
})
