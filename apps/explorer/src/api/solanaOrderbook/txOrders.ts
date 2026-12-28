import { SolverCompetitionResponse } from 'api/operator/types'

// A 64-byte signature is 86 to 88 base58 characters.
const SOLANA_TX_SIGNATURE_REGEX = /^[1-9A-HJ-NP-Za-km-z]{86,88}$/

type SolanaSolution = NonNullable<SolverCompetitionResponse['solutions']>[number] & {
  /** Base58 signature of the settlement, where an EVM solution carries `txHash`. */
  txSignature?: string | null
}

/**
 * The orders a transaction settled, read from its solver competition: the Solana order book has no
 * transaction-orders endpoint.
 */
export function getSettledOrderIds(competition: SolverCompetitionResponse | undefined, txSignature: string): string[] {
  const solutions: SolanaSolution[] = competition?.solutions ?? []
  const orderIds = solutions
    .filter((solution) => solution.txSignature === txSignature)
    .flatMap((solution) => solution.orders ?? [])
    .map((order) => order.id)
    .filter((id): id is string => !!id)

  return [...new Set(orderIds)]
}

export function isSolanaTxSignature(text: string): boolean {
  return SOLANA_TX_SIGNATURE_REGEX.test(text)
}
