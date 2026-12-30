import { OrderStatus } from '@cowprotocol/cow-sdk'

import { isOrderClosed } from './isOrderClosed'

import { orderBookApi, programmaticOrderApi } from '@/shared/api'

jest.mock('@/shared/api', () => ({
  orderBookApi: { getOrder: jest.fn() },
  programmaticOrderApi: { getTwapOrder: jest.fn() },
}))

const getOrderMock = orderBookApi.getOrder as jest.Mock
const getTwapOrderMock = programmaticOrderApi.getTwapOrder as jest.Mock
const ORDER_UID = `0x${'ab'.repeat(56)}`
const TWAP_ID = '175000000000000000001'

describe('isOrderClosed', () => {
  it.each([
    [OrderStatus.OPEN, false],
    [OrderStatus.PRESIGNATURE_PENDING, false],
    [OrderStatus.FULFILLED, true],
    [OrderStatus.CANCELLED, true],
    [OrderStatus.EXPIRED, true],
  ])('reads the status of an order: %s', async (status, isClosed) => {
    getOrderMock.mockResolvedValue({ status })

    expect(await isOrderClosed(ORDER_UID, 1)).toBe(isClosed)
    expect(getOrderMock).toHaveBeenCalledWith(ORDER_UID, { chainId: 1 })
  })

  it.each([
    [{ status: 'open' }, false],
    [{ status: 'cancelled' }, true],
    [null, false],
  ])('reads the status of a TWAP: %p', async (twap, isClosed) => {
    getTwapOrderMock.mockResolvedValue(twap)

    expect(await isOrderClosed(TWAP_ID, 1)).toBe(isClosed)
    expect(getTwapOrderMock).toHaveBeenCalledWith({ eventId: TWAP_ID, chainId: 1 })
  })

  it('does not treat an order as closed when its status fails to load', async () => {
    getOrderMock.mockRejectedValue(new Error('Rate limited'))

    expect(await isOrderClosed(ORDER_UID, 1)).toBe(false)
  })
})
