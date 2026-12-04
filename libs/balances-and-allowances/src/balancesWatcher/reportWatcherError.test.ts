import { captureError } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { reportWatcherError, TRANSPORT_ERROR_SAMPLE_RATE } from './reportWatcherError'
import { BalancesWatcherApiError, BalancesWatcherStreamError } from './types'

jest.mock('@cowprotocol/common-utils', () => ({
  captureError: jest.fn(),
  createCowLogger: () => ({ debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() }),
  normalizeError: (err: unknown) => (err instanceof Error ? err : new Error(String(err))),
}))

const captureErrorMock = captureError as jest.Mock

describe('reportWatcherError', () => {
  beforeEach(() => {
    captureErrorMock.mockReset()
  })

  it('tags a 429 session error as a distinct rate-limit error', () => {
    const error = new BalancesWatcherApiError(429, { code: 429, message: 'Too many requests' })
    reportWatcherError({ error, phase: 'session', chainId: SupportedChainId.MAINNET })

    expect(captureErrorMock).toHaveBeenCalledTimes(1)
    const [capturedError, , params, tags] = captureErrorMock.mock.calls[0]
    expect(capturedError.name).toBe('BalancesWatcherRateLimitError')
    expect(tags).toMatchObject({
      scope: 'BalancesWatcher',
      errorType: 'BalancesWatcherRateLimitError',
      phase: 'session',
      httpStatus: '429',
      rateLimited: 'true',
    })
    expect(params).toMatchObject({ chainId: SupportedChainId.MAINNET, phase: 'session', httpStatus: 429, apiCode: 429 })
  })

  it('preserves the backend code for a non-429 session limit error', () => {
    const error = new BalancesWatcherApiError(400, { code: 4001, message: 'Token limit exceeded' })
    reportWatcherError({ error, phase: 'session', chainId: SupportedChainId.GNOSIS_CHAIN })

    const [capturedError, , params, tags] = captureErrorMock.mock.calls[0]
    expect(capturedError.name).toBe('BalancesWatcherSessionError')
    expect(tags).toMatchObject({ httpStatus: '400', phase: 'session' })
    expect(tags.rateLimited).toBeUndefined()
    expect(params).toMatchObject({ httpStatus: 400, apiCode: 4001 })
  })

  describe('transport errors', () => {
    afterEach(() => jest.restoreAllMocks())

    it('reports a sampled transport error with its sample rate', () => {
      jest.spyOn(Math, 'random').mockReturnValue(TRANSPORT_ERROR_SAMPLE_RATE / 2)
      reportWatcherError({
        error: new Error('SSE transport error'),
        phase: 'stream',
        chainId: SupportedChainId.MAINNET,
      })

      expect(captureErrorMock).toHaveBeenCalledTimes(1)
      expect(captureErrorMock.mock.calls[0][3]).toMatchObject({ sampleRate: String(TRANSPORT_ERROR_SAMPLE_RATE) })
    })

    it('skips a transport error outside the sample', () => {
      jest.spyOn(Math, 'random').mockReturnValue(TRANSPORT_ERROR_SAMPLE_RATE)
      reportWatcherError({
        error: new Error('SSE transport error'),
        phase: 'stream',
        chainId: SupportedChainId.MAINNET,
      })

      expect(captureErrorMock).not.toHaveBeenCalled()
    })

    it('always reports server stream errors', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.99)
      const error = new BalancesWatcherStreamError({ code: 500, message: 'stream closed' })
      reportWatcherError({ error, phase: 'stream', chainId: SupportedChainId.MAINNET })

      expect(captureErrorMock).toHaveBeenCalledTimes(1)
    })
  })

  it('tags a terminal stream error with its code and no httpStatus', () => {
    const error = new BalancesWatcherStreamError({ code: 500, message: 'stream closed' })
    reportWatcherError({ error, phase: 'stream', chainId: SupportedChainId.ARBITRUM_ONE })

    const [capturedError, , params, tags] = captureErrorMock.mock.calls[0]
    expect(capturedError.name).toBe('BalancesWatcherStreamError')
    expect(tags.httpStatus).toBeUndefined()
    expect(tags.phase).toBe('stream')
    expect(params).toMatchObject({ apiCode: 500 })
  })

  it('tags a first-snapshot timeout distinctly', () => {
    reportWatcherError({
      error: new Error('No snapshot received'),
      phase: 'first-snapshot-timeout',
      chainId: SupportedChainId.BASE,
    })

    const [capturedError, , , tags] = captureErrorMock.mock.calls[0]
    expect(capturedError.name).toBe('BalancesWatcherSnapshotTimeout')
    expect(tags.phase).toBe('first-snapshot-timeout')
  })
})
