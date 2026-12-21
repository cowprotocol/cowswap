import { useSetAtom } from 'jotai'
import { ReactElement, useEffect } from 'react'

import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { SnackbarPopup } from '@cowprotocol/snackbars'
import { font } from '@cowprotocol/ui'
import { walletInfoAtom } from '@cowprotocol/wallet'

import { Trans } from '@lingui/react/macro'
import { AlertTriangle, CheckCircle } from 'react-feather'
import styled from 'styled-components/macro'

import { TransactionContentWithLink } from './index'

const ACCOUNT = '0x95222290dd7278aa3ddd389cc1e1d165cc4bafe5'
const TX_HASH = '0x54a982fbce9ba5bc9287dfcbf9c19ad2449334e29657dd58d0fdb31c4ca9731e'
const ORDER_UID =
  '0x62baf4be8adec4766d26a2169999cc170c3ead90ae11a28d658e6d75edc05b185b0abe214ab7875562adee331deff0fe1912fe42644d2bb7'

interface LinkFixture {
  label: string
  icon: 'success' | 'alert'
  content: ReactElement
  transactionHash?: string
  orderUid?: string
}

const FIXTURES: LinkFixture[] = [
  {
    label: 'Onchain transaction mined',
    icon: 'success',
    transactionHash: TX_HASH,
    content: <>Wrapped 1 ETH to WETH</>,
  },
  {
    label: 'Onchain transaction failed',
    icon: 'alert',
    transactionHash: TX_HASH,
    content: <>Failed to place order selling ETH</>,
  },
  {
    label: 'Transaction cancelled, not broadcast',
    icon: 'alert',
    transactionHash: TX_HASH,
    content: <Trans>Transaction cancelled: it was not submitted to the blockchain.</Trans>,
  },
  {
    label: 'Order notification before the order loads',
    icon: 'success',
    transactionHash: TX_HASH,
    orderUid: ORDER_UID,
    content: <strong>Order filled</strong>,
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

function MockConnectedWallet(): null {
  const updateWalletInfo = useSetAtom(walletInfoAtom)

  useEffect(() => {
    updateWalletInfo({ chainId: SupportedChainId.MAINNET, account: ACCOUNT })
  }, [updateWalletInfo])

  return null
}

function renderFixture({ label, icon, content, transactionHash, orderUid }: LinkFixture): ReactElement {
  return (
    <ToastFrame>
      <MockConnectedWallet />
      <SnackbarPopup
        id={label}
        duration={0}
        icon={icon === 'alert' ? <AlertIcon size={24} /> : <SuccessIcon size={24} />}
        onExpire={() => undefined}
      >
        <TransactionContentWithLink transactionHash={transactionHash} orderUid={orderUid}>
          {content}
        </TransactionContentWithLink>
      </SnackbarPopup>
    </ToastFrame>
  )
}

const TransactionContentWithLinkFixtures: Record<string, ReactElement> = {
  'All variants': <AllVariants />,
  ...Object.fromEntries(FIXTURES.map((fixture) => [fixture.label, renderFixture(fixture)])),
}

export default TransactionContentWithLinkFixtures
