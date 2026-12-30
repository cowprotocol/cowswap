import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { buildWidgetParams } from './useWidgetParamsAndSettings'

import {
  DEFAULT_CONFIGURATOR_FORM_VALUES,
  DEFAULT_DARK_PALETTE,
  DEFAULT_LIGHT_PALETTE,
} from '../configurator.constants'
import { buildConfiguratorState } from '../configurator.utils'

import type { ConfiguratorFormValues } from '../configurator.types'

function paramsFor(
  formValues: Partial<ConfiguratorFormValues>,
  effectiveChainId: SupportedChainId,
): ReturnType<typeof buildWidgetParams> {
  return buildWidgetParams(
    buildConfiguratorState({
      formValues: { ...DEFAULT_CONFIGURATOR_FORM_VALUES, ...formValues },
      effectiveChainId,
      colorPalette: DEFAULT_LIGHT_PALETTE,
      defaultPalette: DEFAULT_DARK_PALETTE,
      disableToastMessages: false,
    }),
  )
}

describe('buildWidgetParams', () => {
  it('hands the widget the bridge destination together with the buy token', () => {
    const params = paramsFor(
      {
        chainId: SupportedChainId.ARBITRUM_ONE,
        sellToken: '0xweth-arb',
        buyToken: '0xusdc',
        targetChainId: SupportedChainId.MAINNET,
      },
      SupportedChainId.ARBITRUM_ONE,
    )

    // Without the chain the buy asset would be looked up on Arbitrum, where it is not.
    expect(params?.buy).toMatchObject({ asset: '0xusdc' })
    expect(params?.targetChainId).toBe(SupportedChainId.MAINNET)
  })

  it('names no destination for a pair on one chain', () => {
    const params = paramsFor(
      { chainId: SupportedChainId.MAINNET, targetChainId: SupportedChainId.MAINNET },
      SupportedChainId.MAINNET,
    )

    expect(params?.targetChainId).toBeUndefined()
  })
})
