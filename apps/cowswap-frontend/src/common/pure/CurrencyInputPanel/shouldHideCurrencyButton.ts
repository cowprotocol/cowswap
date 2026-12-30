interface ShouldHideCurrencyButtonInput {
  propsDisabled: boolean
  isProviderNetworkUnsupported: boolean
  isProviderNetworkDeprecated: boolean
  showCurrencyOnUnsupportedNetwork: boolean
}

export function shouldHideCurrencyButton({
  propsDisabled,
  isProviderNetworkUnsupported,
  isProviderNetworkDeprecated,
  showCurrencyOnUnsupportedNetwork,
}: ShouldHideCurrencyButtonInput): boolean {
  return (
    propsDisabled || isProviderNetworkDeprecated || (isProviderNetworkUnsupported && !showCurrencyOnUnsupportedNetwork)
  )
}
