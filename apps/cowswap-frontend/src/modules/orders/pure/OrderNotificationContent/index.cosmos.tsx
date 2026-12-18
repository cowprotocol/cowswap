import { ReactElement } from 'react'

import { USDC_ARBITRUM_ONE, USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { getChainInfo, OrderKind, SupportedChainId } from '@cowprotocol/cow-sdk'
import { CurrencyAmount } from '@cowprotocol/currency'
import { ToastMessageType } from '@cowprotocol/events'
import { SnackbarPopup } from '@cowprotocol/snackbars'
import { UiOrderType } from '@cowprotocol/types'
import { ExternalLink, font, LinkStyledButton } from '@cowprotocol/ui'

import { AlertTriangle, CheckCircle } from 'react-feather'
import styled from 'styled-components/macro'

import { SurplusWrapper } from '../../containers/FulfilledOrderInfo/styled'
import { OrderNotificationInfo } from '../../types'

import { OrderNotificationContent, OrderNotificationContentProps } from './index'

const ORDER_UID =
  '0x62baf4be8adec4766d26a2169999cc170c3ead90ae11a28d658e6d75edc05b185b0abe214ab7875562adee331deff0fe1912fe42644d2bb7'
const OWNER = '0x95222290dd7278aa3ddd389cc1e1d165cc4bafe5'
const RECEIVER = '0x4675c7e5baafbffbca748158becba61ef3b0a263'

const SELL_AMOUNT = CurrencyAmount.fromRawAmount(WETH_MAINNET, '1500000000000000000')
const BUY_AMOUNT = CurrencyAmount.fromRawAmount(USDC_MAINNET, '3200000000')
const BRIDGE_BUY_AMOUNT = CurrencyAmount.fromRawAmount(USDC_ARBITRUM_ONE, '3200000000')

const MAINNET = getChainInfo(SupportedChainId.MAINNET)
const ARBITRUM = getChainInfo(SupportedChainId.ARBITRUM_ONE)

const BASE_ORDER_INFO: OrderNotificationInfo = {
  orderUid: ORDER_UID,
  orderType: UiOrderType.SWAP,
  kind: OrderKind.SELL,
  isEthFlowOrder: false,
  owner: OWNER,
  receiver: OWNER,
  inputAmount: SELL_AMOUNT,
  outputAmount: BUY_AMOUNT,
}

const EXPLORER_LINK = (
  <p>
    <ExternalLink href="https://explorer.cow.fi">View on Explorer ↗</ExternalLink>
  </p>
)

const RECREATE_ORDER = (
  <p>
    <LinkStyledButton>Recreate order</LinkStyledButton>
  </p>
)

const FILLED_SURPLUS = (
  <>
    <p>Traded 1.5 WETH for a total of 3,200 USDC</p>
    <SurplusWrapper>
      <span>Order surplus:</span>
      <span>12.4 USDC</span>
    </SurplusWrapper>
  </>
)

interface NotificationFixture {
  label: string
  icon: 'success' | 'alert'
  props: OrderNotificationContentProps
}

const FIXTURES: NotificationFixture[] = [
  {
    label: 'Order submitted',
    icon: 'success',
    props: {
      title: 'Order submitted',
      messageType: ToastMessageType.ORDER_CREATED,
      orderInfo: BASE_ORDER_INFO,
    },
  },
  {
    label: 'Order submitted (buy)',
    icon: 'success',
    props: {
      title: 'Order submitted',
      messageType: ToastMessageType.ORDER_CREATED,
      orderInfo: { ...BASE_ORDER_INFO, kind: OrderKind.BUY },
    },
  },
  {
    label: 'Order submitted with receiver',
    icon: 'success',
    props: {
      title: 'Order submitted',
      messageType: ToastMessageType.ORDER_CREATED,
      orderInfo: { ...BASE_ORDER_INFO, receiver: RECEIVER },
    },
  },
  {
    label: 'Order submitted bridge',
    icon: 'success',
    props: {
      title: 'Order submitted',
      messageType: ToastMessageType.ORDER_CREATED,
      orderInfo: { ...BASE_ORDER_INFO, outputAmount: BRIDGE_BUY_AMOUNT },
      srcChainData: MAINNET,
      dstChainData: ARBITRUM,
    },
  },
  {
    label: 'Order submitted with explorer link',
    icon: 'success',
    props: {
      title: 'Order submitted',
      messageType: ToastMessageType.ORDER_CREATED,
      orderInfo: BASE_ORDER_INFO,
      bottomContent: EXPLORER_LINK,
    },
  },
  {
    label: 'Order submitted with receiver and explorer link',
    icon: 'success',
    props: {
      title: 'Order submitted',
      messageType: ToastMessageType.ORDER_CREATED,
      orderInfo: { ...BASE_ORDER_INFO, receiver: RECEIVER },
      bottomContent: EXPLORER_LINK,
    },
  },
  {
    label: 'Order filled',
    icon: 'success',
    props: {
      title: 'Order filled',
      messageType: ToastMessageType.ORDER_FULFILLED,
      orderInfo: BASE_ORDER_INFO,
    },
  },
  {
    label: 'Order filled bridge',
    icon: 'success',
    props: {
      title: 'Swap order filled',
      messageType: ToastMessageType.ORDER_FULFILLED,
      orderInfo: { ...BASE_ORDER_INFO, receiver: RECEIVER, outputAmount: BRIDGE_BUY_AMOUNT },
      srcChainData: MAINNET,
      dstChainData: ARBITRUM,
      hideReceiver: true,
    },
  },
  {
    label: 'Order filled with surplus',
    icon: 'success',
    props: {
      title: 'Order filled',
      messageType: ToastMessageType.ORDER_FULFILLED,
      orderInfo: BASE_ORDER_INFO,
      children: FILLED_SURPLUS,
    },
  },
  {
    label: 'Order cancelled',
    icon: 'success',
    props: {
      title: 'Order cancelled',
      messageType: ToastMessageType.ORDER_CANCELLED,
      orderInfo: BASE_ORDER_INFO,
    },
  },
  {
    label: 'Order expired',
    icon: 'alert',
    props: {
      title: 'Order expired',
      messageType: ToastMessageType.ORDER_EXPIRED,
      orderInfo: { ...BASE_ORDER_INFO, orderType: UiOrderType.LIMIT },
      bottomContent: RECREATE_ORDER,
    },
  },
  {
    label: 'Order presigned',
    icon: 'success',
    props: {
      title: 'Order presigned',
      messageType: ToastMessageType.ORDER_PRESIGNED,
      orderInfo: BASE_ORDER_INFO,
    },
  },
]

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 28px;
  max-height: calc(100vh - 64px);
  overflow: auto;
  padding: 8px;
`

const VariantLabel = styled.p`
  ${font('FONT_NORMAL', 'semibold')}
  margin: 0 0 8px;
`

const ToastFrame = styled.div`
  width: 360px;
`

const SuccessIcon = styled(CheckCircle)`
  color: ${({ theme }) => theme.green1};
`

const AlertIcon = styled(AlertTriangle)`
  color: ${({ theme }) => theme.danger};
`

function AllVariants(): ReactElement {
  return (
    <Stack>
      {FIXTURES.map((fixture) => (
        <div key={fixture.label}>
          <VariantLabel>{fixture.label}</VariantLabel>
          {renderFixture(fixture)}
        </div>
      ))}
    </Stack>
  )
}

function renderFixture({ label, icon, props }: NotificationFixture): ReactElement {
  return (
    <ToastFrame>
      <SnackbarPopup
        id={label}
        duration={0}
        icon={icon === 'alert' ? <AlertIcon size={24} /> : <SuccessIcon size={24} />}
        onExpire={() => undefined}
      >
        <OrderNotificationContent {...props} skipExplorerLink />
      </SnackbarPopup>
    </ToastFrame>
  )
}

const OrderNotificationContentFixtures: Record<string, ReactElement> = {
  'All variants': <AllVariants />,
  ...Object.fromEntries(FIXTURES.map((fixture) => [fixture.label, renderFixture(fixture)])),
}

export default OrderNotificationContentFixtures
