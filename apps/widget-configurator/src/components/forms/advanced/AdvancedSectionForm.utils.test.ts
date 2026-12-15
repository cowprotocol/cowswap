import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getRpcUrlsParam } from './AdvancedSectionForm.utils'

describe('getRpcUrlsParam', () => {
  it('keeps the trimmed https URL of each chain in dapp mode', () => {
    expect(
      getRpcUrlsParam('dapp', {
        [SupportedChainId.MAINNET]: ' https://eth.example.com/key ',
        [SupportedChainId.GNOSIS_CHAIN]: '',
      }),
    ).toEqual({ [SupportedChainId.MAINNET]: 'https://eth.example.com/key' })
  })

  it('drops entries that are not https URLs yet, so typing never breaks the preview', () => {
    expect(getRpcUrlsParam('dapp', { [SupportedChainId.MAINNET]: 'https:/' })).toBeUndefined()
    expect(getRpcUrlsParam('dapp', { [SupportedChainId.MAINNET]: 'http://eth.example.com' })).toBeUndefined()
  })

  it('returns undefined in standalone mode', () => {
    expect(getRpcUrlsParam('standalone', { [SupportedChainId.MAINNET]: 'https://eth.example.com' })).toBeUndefined()
  })
})
