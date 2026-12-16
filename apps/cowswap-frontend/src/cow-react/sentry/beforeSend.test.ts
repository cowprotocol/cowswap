import { ErrorEvent as SentryErrorEvent } from '@sentry/types'

import { beforeSend } from './beforeSend'

function buildEvent(overrides: Partial<SentryErrorEvent> = {}): SentryErrorEvent {
  return {
    type: undefined,
    exception: {
      values: [
        {
          type: 'Error',
          value: 'Something went wrong',
        },
      ],
    },
    ...overrides,
  } as SentryErrorEvent
}

describe('beforeSend', () => {
  it('passes through regular errors', () => {
    const event = buildEvent()
    expect(beforeSend(event, {})).toBe(event)
  })

  it('ignores network errors originating from the LaunchDarkly SDK', () => {
    const event = buildEvent({
      exception: {
        values: [
          {
            type: 'NetworkError',
            value: 'A network error occurred.',
            stacktrace: {
              frames: [
                {
                  filename:
                    '../../../node_modules/.pnpm/launchdarkly-js-client-sdk@3.1.3/node_modules/launchdarkly-js-client-sdk/dist/ldclient.es.js',
                },
                { filename: '[native code]' },
              ],
            },
          },
        ],
      },
    })

    expect(beforeSend(event, {})).toBeNull()
  })

  it('does NOT ignore network errors from unrelated sources', () => {
    const event = buildEvent({
      exception: {
        values: [
          {
            type: 'NetworkError',
            value: 'A network error occurred.',
            stacktrace: {
              frames: [{ filename: '../../../node_modules/some-other-lib/dist/index.js' }],
            },
          },
        ],
      },
    })

    expect(beforeSend(event, {})).toBe(event)
  })

  it('ignores LaunchDarkly XHR failures identified by the request URL', () => {
    const event = buildEvent({
      exception: {
        values: [
          {
            type: 'NetworkError',
            value:
              "Failed to execute 'send' on 'XMLHttpRequest': Failed to load 'https://events.launchdarkly.com/events/bulk/x'.",
            stacktrace: { frames: [{ filename: 'https://swap.cow.fi/static/index-abc.js' }] },
          },
        ],
      },
    })

    expect(beforeSend(event, {})).toBeNull()
  })

  it('ignores minified sync XHR network errors raised from an instrumented listener', () => {
    const event = buildEvent({
      exception: {
        values: [
          {
            type: 'NetworkError',
            value: ' A network error occurred.',
            mechanism: { type: 'instrument', handled: false },
            stacktrace: { frames: [{ filename: 'https://swap.cow.fi/static/index-abc.js' }] },
          },
        ],
      },
    })

    expect(beforeSend(event, {})).toBeNull()
  })

  it('ignores user rejections anywhere in the exception chain', () => {
    const event = buildEvent({
      exception: {
        values: [
          { type: 'UserRejectedRequestError', value: 'User rejected the request.' },
          { type: 'TransactionExecutionError', value: 'User rejected the request.' },
        ],
      },
    })

    expect(beforeSend(event, {})).toBeNull()
  })

  it('ignores errors based on extra serialized code', () => {
    const event = buildEvent({
      extra: { __serialized__: { code: -32000, message: 'header not found' } },
    })

    expect(beforeSend(event, {})).toBeNull()
  })

  it('ignores "Load failed" TypeError caused by a fetch', () => {
    const event = buildEvent({
      exception: {
        values: [{ type: 'TypeError', value: 'Load failed' }],
      },
      breadcrumbs: [
        {
          level: 'error',
          category: 'fetch',
          timestamp: Date.now() / 1000,
          data: { url: 'https://eth.blockscout.com/api/v2/tokens' },
        },
      ],
    })

    expect(beforeSend(event, {})).toBeNull()
  })
})
