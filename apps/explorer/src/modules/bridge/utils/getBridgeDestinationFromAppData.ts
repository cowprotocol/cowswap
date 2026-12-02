import { cowAppDataLatestScheme } from '@cowprotocol/cow-sdk'

export interface AppDataBridgeDestination {
  chainId: number
  tokenAddress: string
  estimatedAmount: string | undefined
}

const ATOMS_REGEX = /^\d+$/

export function getBridgeDestinationFromAppData(
  fullAppData: string | null | undefined,
): AppDataBridgeDestination | undefined {
  if (!fullAppData) return undefined

  try {
    const appData = JSON.parse(fullAppData) as cowAppDataLatestScheme.AppDataRootSchema
    const bridging = appData.metadata?.bridging

    if (!bridging) return undefined

    const chainId = Number(bridging.destinationChainId)

    const tokenAddress: unknown = bridging.destinationTokenAddress

    if (!Number.isInteger(chainId) || typeof tokenAddress !== 'string' || !tokenAddress) return undefined

    return {
      chainId,
      tokenAddress,
      estimatedAmount: getEstimatedAmountFromQuoteBody(bridging.quoteBody),
    }
  } catch {
    return undefined
  }
}

function getBungeeOutputAmount(quote: unknown): unknown {
  if (!isRecord(quote) || !isRecord(quote['route'])) return undefined

  const output = quote['route']['output']

  return isRecord(output) ? output['amount'] : undefined
}

function getEstimatedAmountFromQuoteBody(quoteBody: string | undefined): string | undefined {
  if (!quoteBody) return undefined

  try {
    const quote: unknown = JSON.parse(quoteBody)

    return toAtoms(getNearIntentsAmountOut(quote)) ?? toAtoms(getBungeeOutputAmount(quote))
  } catch {
    return undefined
  }
}

function getNearIntentsAmountOut(quote: unknown): unknown {
  return isRecord(quote) ? quote['amountOut'] : undefined
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toAtoms(value: unknown): string | undefined {
  return typeof value === 'string' && ATOMS_REGEX.test(value) ? value : undefined
}
