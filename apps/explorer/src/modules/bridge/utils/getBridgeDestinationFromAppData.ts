import { cowAppDataLatestScheme } from '@cowprotocol/cow-sdk'

export interface AppDataBridgeDestination {
  chainId: number
  tokenAddress: string
  estimatedAmount: string | undefined
  recipient: string | undefined
}

const ATOMS_REGEX = /^\d+$/
const NEAR_INTENTS_DESTINATION_RECIPIENT = 'DESTINATION_CHAIN'

export function getBridgeDestinationFromAppData(
  fullAppData: string | null | undefined,
): AppDataBridgeDestination | undefined {
  if (!fullAppData) return undefined

  try {
    const appData = JSON.parse(fullAppData) as cowAppDataLatestScheme.AppDataRootSchema
    const bridging = appData.metadata?.bridging

    if (!bridging) return undefined

    const chainId = toChainId(bridging.destinationChainId)

    const tokenAddress: unknown = bridging.destinationTokenAddress

    if (chainId === undefined || typeof tokenAddress !== 'string' || !tokenAddress) return undefined

    const quote = parseQuoteBody(bridging.quoteBody)

    return {
      chainId,
      tokenAddress,
      estimatedAmount: getEstimatedAmount(quote),
      recipient: toAddress(getNearIntentsRecipient(quote)) ?? toAddress(getBungeeRecipient(quote)),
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

function getBungeeRecipient(quote: unknown): unknown {
  return isRecord(quote) ? quote['receiverAddress'] : undefined
}

function getEstimatedAmount(quote: unknown): string | undefined {
  return (
    toAtoms(getNearIntentsMinAmountOut(quote)) ??
    toAtoms(getNearIntentsAmountOut(quote)) ??
    toAtoms(getBungeeOutputAmount(quote))
  )
}

function getNearIntentsAmountOut(quote: unknown): unknown {
  return isRecord(quote) ? quote['amountOut'] : undefined
}

function getNearIntentsMinAmountOut(quote: unknown): unknown {
  return isRecord(quote) ? quote['minAmountOut'] : undefined
}

function getNearIntentsRecipient(quote: unknown): unknown {
  if (!isRecord(quote)) return undefined

  const recipientType = quote['recipientType']

  if (recipientType !== undefined && recipientType !== NEAR_INTENTS_DESTINATION_RECIPIENT) return undefined

  return quote['recipient']
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseQuoteBody(quoteBody: string | undefined): unknown {
  if (!quoteBody) return undefined

  try {
    return JSON.parse(quoteBody)
  } catch {
    return undefined
  }
}

function toAddress(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

function toAtoms(value: unknown): string | undefined {
  return typeof value === 'string' && ATOMS_REGEX.test(value) ? value : undefined
}

function toChainId(value: unknown): number | undefined {
  const chainId = Number(value)

  return Number.isInteger(chainId) && chainId > 0 ? chainId : undefined
}
