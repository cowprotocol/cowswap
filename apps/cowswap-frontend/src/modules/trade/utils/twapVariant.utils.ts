export type TwapVariant = 'twap' | 'dca'

export const TWAP_VARIANT_PARAM = 'twapVariant'

export function getTwapVariant(params: URLSearchParams): TwapVariant | undefined {
  const value = params.get(TWAP_VARIANT_PARAM) ?? params.get('preset')
  return value === 'twap' || value === 'dca' ? value : undefined
}

export function setTwapVariant(params: URLSearchParams, variant: TwapVariant): void {
  params.set(TWAP_VARIANT_PARAM, variant)
  params.delete('preset')
}
