import { getPricesRetryAt } from './pricesRetryAt'

const MARKETS_RETRY_AT = '2026-12-22T17:28:13.327Z'
const TOKEN_RETRY_AT = '2026-12-22T17:30:13.327Z'

describe('getPricesRetryAt', () => {
  it('lets a retry run immediately after a request error', () => {
    expect(
      getPricesRetryAt(
        new Error('failed'),
        { marketsDegraded: true, marketsRetryAt: MARKETS_RETRY_AT, tokenMarketsRetryAt: TOKEN_RETRY_AT },
        true,
      ),
    ).toBeNull()
  })

  it('waits for the later degraded source that the shown prices use', () => {
    expect(
      getPricesRetryAt(
        null,
        { marketsDegraded: true, marketsRetryAt: MARKETS_RETRY_AT, tokenMarketsRetryAt: TOKEN_RETRY_AT },
        true,
      ),
    ).toBe(Date.parse(TOKEN_RETRY_AT))
  })

  it('ignores the token-market retry when holdings are not valued from token prices', () => {
    expect(
      getPricesRetryAt(
        null,
        { marketsDegraded: true, marketsRetryAt: MARKETS_RETRY_AT, tokenMarketsRetryAt: TOKEN_RETRY_AT },
        false,
      ),
    ).toBe(Date.parse(MARKETS_RETRY_AT))
  })
})
