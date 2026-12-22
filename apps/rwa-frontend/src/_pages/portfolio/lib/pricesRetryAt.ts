export function getPricesRetryAt(
  marketsError: Error | null,
  marketsData:
    | { marketsDegraded: boolean; marketsRetryAt: string | null; tokenMarketsRetryAt: string | null }
    | undefined,
  tokenPricesDegraded: boolean,
): number | null {
  if (marketsError || !marketsData) return null

  const retryAts = [
    marketsData.marketsDegraded ? parseRetryAt(marketsData.marketsRetryAt) : null,
    tokenPricesDegraded ? parseRetryAt(marketsData.tokenMarketsRetryAt) : null,
  ].flatMap((retryAt) => retryAt ?? [])

  return retryAts.length ? Math.max(...retryAts) : null
}

function parseRetryAt(retryAt: string | null | undefined): number | null {
  if (!retryAt) return null

  const timestamp = Date.parse(retryAt)

  return Number.isFinite(timestamp) ? timestamp : null
}
