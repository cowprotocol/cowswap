import { shouldHideCurrencyButton } from './shouldHideCurrencyButton'

const shown = {
  propsDisabled: false,
  isProviderNetworkUnsupported: false,
  isProviderNetworkDeprecated: false,
  showCurrencyOnUnsupportedNetwork: false,
}

describe('shouldHideCurrencyButton', () => {
  it('hides the token when the network is unsupported', () => {
    expect(shouldHideCurrencyButton({ ...shown, isProviderNetworkUnsupported: true })).toBe(true)
  })

  it('keeps the token when a locked widget is on an unsupported network', () => {
    expect(
      shouldHideCurrencyButton({
        ...shown,
        isProviderNetworkUnsupported: true,
        showCurrencyOnUnsupportedNetwork: true,
      }),
    ).toBe(false)
  })

  it('still hides the token when the field is disabled or the network is deprecated', () => {
    expect(
      shouldHideCurrencyButton({
        ...shown,
        propsDisabled: true,
        showCurrencyOnUnsupportedNetwork: true,
      }),
    ).toBe(true)

    expect(
      shouldHideCurrencyButton({
        ...shown,
        isProviderNetworkDeprecated: true,
        isProviderNetworkUnsupported: true,
        showCurrencyOnUnsupportedNetwork: true,
      }),
    ).toBe(true)
  })
})
