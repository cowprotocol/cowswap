export type TwapVariant = 'twap' | 'dca'

export const TWAP_VARIANT_PARAM = 'variant'

export function addTwapVariantToRoute(routePath: string, variant: TwapVariant): string {
  const [path, search] = routePath.split('?')
  const params = new URLSearchParams(search)
  setTwapVariant(params, variant)
  return `${path}?${params}`
}

export function getTwapVariant(params: URLSearchParams): TwapVariant | undefined {
  const value = params.get(TWAP_VARIANT_PARAM)
  return value === 'twap' || value === 'dca' ? value : undefined
}

export function setTwapVariant(params: URLSearchParams, variant: TwapVariant): void {
  params.set(TWAP_VARIANT_PARAM, variant)
}
