import type { Fraction } from '@cowprotocol/currency'

export type DcaPriceInputUnit = 'token' | 'usd'
export type DcaPriceProtectionDraft = DcaPriceProtectionInput & {
  pairKey: string
  priceProtectionKind: DcaPriceProtectionKind
}

export type DcaPriceProtectionInput =
  | { kind: 'preset'; percent: number }
  | {
      kind: 'custom'
      value: string
      source: DcaPriceSource
      marketAtEdit?: Fraction
    }

export type DcaPriceProtectionKind = 'cap' | 'floor'

export type DcaPriceSource = 'initial' | 'slider' | DcaPriceInputUnit
