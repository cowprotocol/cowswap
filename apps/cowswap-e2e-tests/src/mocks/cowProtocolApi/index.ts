import { matchEndpoint, parseCowApiUrl } from './endpoints'
import { resolveResponse, serializeBody } from './resolve'
import { reply } from './types'

import type { CowApiEndpointKey } from './endpoints'
import type { CowApiEnv, CowApiOverride, CowApiRequest } from './types'
import type { BrowserContext, Route } from '@playwright/test'

export { reply }
export type { CowApiEndpointKey, CowApiOverride, CowApiRequest }

const COW_API_URL_PATTERN = /^https:\/\/(?:barn\.)?api\.cow\.fi\//

export interface CowProtocolApiMock {
  /** Override an endpoint with a literal body, a `reply(status, body)`, or a factory. */
  set(key: CowApiEndpointKey, override: CowApiOverride): void
  clear(key: CowApiEndpointKey): void
  /** Suppress the teardown failure for un-mocked CoW API URLs in this test. */
  allowUnmocked(): void
  readonly posted: ReadonlyArray<PostedOrder>
  /**
   * Every served `/quote` response, request body alongside the (already-normalized) response
   * body, in call order. A spec that retypes an amount to dodge the UI's own auto-fill-default
   * race (see `AGENTS.md`'s "Typed sell amount reverts to '1'") can't tell from `waitForQuote()`
   * alone that the *retyped* amount's quote actually round-tripped — the app can still be holding
   * an earlier quote object (built from a stale amount) at the moment it posts the order, even
   * once the UI's own display has caught up. Polling this array for a response whose
   * `quote.sellAmount`/`buyAmount` matches the intended amount is a direct check on the same
   * object the app uses to build the order, not a proxy for it.
   */
  readonly quotes: ReadonlyArray<QuoteExchange>
  readonly unmatched: readonly string[]
  /** Messages from handler failures (a bad fixture, a throwing override, ...), fulfilled as HTTP 500 so requests never hang. */
  readonly mockErrors: readonly string[]
  /** Throws listing every un-mocked URL and every recorded mock error. Called by the shared fixture at teardown. */
  assertNoUnmatched(): void
  reset(): void
}

export interface PostedOrder {
  uid: string
  body: unknown
}

export interface QuoteExchange {
  request: unknown
  response: unknown
}

export async function installCowProtocolApi(context: BrowserContext): Promise<CowProtocolApiMock> {
  const overrides = new Map<CowApiEndpointKey, CowApiOverride>()
  const posted: PostedOrder[] = []
  const quotes: QuoteExchange[] = []
  const unmatched: string[] = []
  const mockErrors: string[] = []
  let unmatchedAllowed = false

  const handler = async (route: Route): Promise<void> => {
    const request = route.request()
    const rawUrl = request.url()
    const parsed = parseCowApiUrl(rawUrl)

    if (!parsed) return route.fallback()

    const matched = matchEndpoint(request.method(), parsed.path)
    if (!matched) {
      unmatched.push(`${request.method()} ${rawUrl}`)
      return route.abort('blockedbyclient')
    }

    try {
      const req = buildCowApiRequest(route, parsed.env, parsed.network, parsed.chainId, matched.params)
      const override = overrides.get(matched.endpoint.key as CowApiEndpointKey)

      const { status, body, contentType } =
        matched.endpoint.key === 'ordersByUids' && override === undefined
          ? await resolveOrdersByUids(req, overrides.get('order'))
          : await resolveResponse({ endpoint: matched.endpoint, req, override })

      if (matched.endpoint.key === 'postOrder' && typeof body === 'string') {
        posted.push({ uid: body, body: req.body })
      }

      if (matched.endpoint.key === 'quote') {
        quotes.push({ request: req.body, response: body })
      }

      await route.fulfill({ status, contentType, body: serializeBody(body, contentType) })
    } catch (error) {
      // A hung request produces a confusing navigation/action timeout far from the real cause
      // (a deleted fixture, a re-recorded fixture with a different shape, a throwing spec
      // override, ...). Fulfil with a 500 so the app surfaces a real failure immediately, and
      // record the message so `assertNoUnmatched` can still fail the test with the real cause.
      mockErrors.push(await fulfillMockError(route, error))
    }
  }

  await context.route(COW_API_URL_PATTERN, handler)

  return {
    posted,
    quotes,
    unmatched,
    mockErrors,
    set(key, override) {
      overrides.set(key, override)
    },
    clear(key) {
      overrides.delete(key)
    },
    allowUnmocked() {
      unmatchedAllowed = true
    },
    assertNoUnmatched() {
      const messages: string[] = []

      if (!unmatchedAllowed && unmatched.length > 0) {
        const list = [...new Set(unmatched)].map((u) => `  - ${u}`).join('\n')
        messages.push(
          `Un-mocked CoW Protocol API requests were blocked during this test:\n${list}\n\n` +
            `Add a catalogue entry in src/mocks/cowProtocolApi/endpoints.ts (and a fixture via ` +
            `\`pnpm e2e:record-mocks\`), or call mocks.cowApi.allowUnmocked() for a work-in-progress spec.`,
        )
      }

      // Not suppressible by allowUnmocked(): that escape hatch is for routes with no catalogue
      // entry yet, not for a mock that matched but then failed to serve a response.
      if (mockErrors.length > 0) {
        const list = mockErrors.map((e) => `  - ${e}`).join('\n')
        messages.push(`CoW Protocol API mock errors were recorded during this test:\n${list}`)
      }

      if (messages.length === 0) return
      throw new Error(messages.join('\n\n'))
    },
    reset() {
      overrides.clear()
      posted.length = 0
      quotes.length = 0
      unmatched.length = 0
      mockErrors.length = 0
      unmatchedAllowed = false
    },
  }
}

function buildCowApiRequest(
  route: Route,
  env: CowApiEnv,
  network: string,
  chainId: number | undefined,
  params: Record<string, string>,
): CowApiRequest {
  const request = route.request()
  const url = new URL(request.url())
  return {
    env,
    network,
    chainId,
    method: request.method(),
    url,
    params,
    query: url.searchParams,
    body: parseRequestBody(route),
    defaults: undefined,
  }
}

/** Fulfils the route with a 500 so the request never hangs, and returns the message to record. */
async function fulfillMockError(route: Route, error: unknown): Promise<string> {
  const request = route.request()
  const message = `${request.method()} ${request.url()}: ${String(error)}`
  await route.fulfill({
    status: 500,
    contentType: 'application/json',
    body: JSON.stringify({ mockError: String(error) }),
  })
  return message
}

function parseRequestBody(route: Route): unknown {
  try {
    return route.request().postDataJSON() as unknown
  } catch {
    return undefined
  }
}

/**
 * Answers each UID the way `GET /orders/{uid}` would, so a spec that scripts an order through an
 * `order` override drives the batched poll too. A UID answered with anything but 200 is left out,
 * like an order the real endpoint doesn't know.
 */
async function resolveOrdersByUids(
  req: CowApiRequest,
  orderOverride: CowApiOverride | undefined,
): Promise<{ status: number; body: unknown; contentType: string }> {
  const uids: unknown[] = Array.isArray(req.body) ? req.body : []
  const orders: Array<{ order: unknown }> = []

  for (const uid of uids) {
    const matched = matchEndpoint('GET', `/api/v1/orders/${String(uid)}`)
    if (!matched) continue

    const { status, body } = await resolveResponse({
      endpoint: matched.endpoint,
      req: { ...req, method: 'GET', params: matched.params, body: undefined },
      override: orderOverride,
    })

    if (status === 200) orders.push({ order: body })
  }

  return { status: 200, body: orders, contentType: 'application/json' }
}
