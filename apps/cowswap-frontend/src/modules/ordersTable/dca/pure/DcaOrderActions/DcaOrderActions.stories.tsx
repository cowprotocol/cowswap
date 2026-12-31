import { USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { UI } from '@cowprotocol/ui'

import { MAINNET_NATIVE_CURRENCY } from 'lib/hooks/useNativeCurrency'

import { DcaCancelRequest } from './DcaCancelRequest.pure'
import { DcaOrderActionsMenu } from './DcaOrderActionsMenu.pure'

import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = { title: 'Cowswap/DCA/Actions', parameters: { layout: 'centered' } } satisfies Meta
export default meta
const noop = (): void => undefined
export const Menu: StoryObj = {
  name: '35 · Plan actions',
  render: () => (
    <DcaOrderActionsMenu
      repeat={noop}
      cancel={noop}
      pastTradesCount={150}
      onViewPastTrades={noop}
      link="https://explorer.cow.fi"
    />
  ),
}
export const Cancel: StoryObj = {
  name: '36 · Cancel plan',
  render: () => (
    <div style={{ maxWidth: 470, background: `var(${UI.COLOR_PAPER})`, borderRadius: 24 }}>
      <DcaCancelRequest
        partSellAmount="100000000"
        inputToken={USDC_MAINNET}
        outputToken={WETH_MAINNET}
        recipient="alice.eth"
        cadence="Every day"
        counts={{ filled: 142, skipped: 8, open: 1, scheduled: 214 }}
        feeUsd="0.40"
        txCost={160000000000000n}
        nativeCurrency={MAINNET_NATIVE_CURRENCY}
        defaultType="onChain"
        shortId="0x1"
        onDismiss={noop}
        triggerCancellation={noop}
      />
    </div>
  ),
}
