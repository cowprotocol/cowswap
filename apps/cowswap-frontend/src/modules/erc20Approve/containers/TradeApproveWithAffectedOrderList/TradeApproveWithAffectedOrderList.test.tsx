import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { CurrencyAmount, Token } from '@cowprotocol/currency'

import { render, screen } from '@testing-library/react'

import { usePermitInfo } from 'modules/permit'

import { TradeType } from 'common/modules/tradeNavigation'

import { TradeApproveWithAffectedOrderList } from './TradeApproveWithAffectedOrderList'

import { MAX_APPROVE_AMOUNT } from '../../constants'
import { ApproveRequiredReason } from '../../hooks'

jest.mock('@cowprotocol/wallet', () => ({
  useIsTxBundlingSupported: jest.fn(() => false),
  useWalletDetails: jest.fn(() => ({ allowsOffchainSigning: true })),
}))

jest.mock('modules/permit', () => ({
  usePermitInfo: jest.fn(),
}))

const mockUseIsApprovalOrPermitRequired = jest.fn()
const mockUseIsPartialApprovalModeSelected = jest.fn()
const mockUseGetPartialAmountToSignApprove = jest.fn()
const mockUseGetAmountToSignApprove = jest.fn()
const mockUsePermitInfo = usePermitInfo as jest.MockedFunction<typeof usePermitInfo>

jest.mock('../../hooks', () => ({
  ApproveRequiredReason: {
    Unsupported: 'Unsupported',
    NotRequired: 'NotRequired',
    Required: 'Required',
    Eip2612PermitRequired: 'Eip2612PermitRequired',
    DaiLikePermitRequired: 'DaiLikePermitRequired',
    BundleApproveRequired: 'BundleApproveRequired',
  },
  useIsApprovalOrPermitRequired: () => mockUseIsApprovalOrPermitRequired(),
  useIsPartialApprovalModeSelected: () => mockUseIsPartialApprovalModeSelected(),
  useGetPartialAmountToSignApprove: () => mockUseGetPartialAmountToSignApprove(),
  useGetAmountToSignApprove: () => mockUseGetAmountToSignApprove(),
}))

jest.mock('../../state', () => ({
  useSetUserApproveAmountModalState: () => jest.fn(),
}))

jest.mock('../TradeApproveToggle', () => ({
  TradeApproveToggle: () => <div data-testid="trade-approve-toggle" />,
}))

jest.mock('../ActiveOrdersWithAffectedPermit', () => ({
  ActiveOrdersWithAffectedPermit: ({
    currency,
    approvalTarget,
  }: {
    currency: { symbol?: string }
    approvalTarget?: string
  }) => (
    <div data-testid="affected-permit-warning">
      {currency.symbol}:{approvalTarget ?? 'vault-relayer'}
    </div>
  ),
}))

const TOKEN = new Token(1, '0x0000000000000000000000000000000000000001', 18, 'COW', 'CoW')
const PARTIAL_AMOUNT = CurrencyAmount.fromRawAmount(TOKEN, '1000000000000000000')
const SOLANA_TOKEN = new Token(
  SupportedChainId.SOLANA,
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  6,
  'USDC',
  'USD Coin',
)
const SOLANA_PARTIAL_AMOUNT = CurrencyAmount.fromRawAmount(SOLANA_TOKEN, '1000000')
const SOLANA_MAX_AMOUNT = CurrencyAmount.fromRawAmount(SOLANA_TOKEN, MAX_APPROVE_AMOUNT.toString())
const MAX_AMOUNT = CurrencyAmount.fromRawAmount(TOKEN, MAX_APPROVE_AMOUNT.toString())

describe('TradeApproveWithAffectedOrderList', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUseIsPartialApprovalModeSelected.mockReturnValue(true)
    mockUseGetPartialAmountToSignApprove.mockReturnValue(PARTIAL_AMOUNT)
    mockUseGetAmountToSignApprove.mockReturnValue(PARTIAL_AMOUNT)
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.NotRequired,
      currentAllowance: 0n,
    })
    mockUsePermitInfo.mockReturnValue(undefined)
  })

  it('shows the affected-permit warning for a partial EIP-2612 permit', () => {
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.Eip2612PermitRequired,
      currentAllowance: 0n,
    })

    render(<TradeApproveWithAffectedOrderList />)

    expect(screen.getByTestId('affected-permit-warning').textContent).toBe('COW:vault-relayer')
  })

  it('shows the affected-permit warning when approvalTarget is poller (EOA TWAP)', () => {
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.Required,
      currentAllowance: 0n,
    })

    render(<TradeApproveWithAffectedOrderList approvalTarget="poller" />)

    expect(screen.getByTestId('affected-permit-warning').textContent).toBe('COW:poller')
  })

  it('hides the approval controls when poller allowance already covers the trade', () => {
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.NotRequired,
      currentAllowance: BigInt(PARTIAL_AMOUNT.quotient.toString()),
    })
    mockUseGetAmountToSignApprove.mockReturnValue(CurrencyAmount.fromRawAmount(TOKEN, '0'))

    render(<TradeApproveWithAffectedOrderList approvalTarget="poller" />)

    expect(screen.queryByTestId('trade-approve-toggle')).toBeNull()
    expect(screen.queryByTestId('affected-permit-warning')).toBeNull()
  })

  it('does not show the warning for a partial on-chain approve', () => {
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.Required,
      currentAllowance: 0n,
    })

    render(<TradeApproveWithAffectedOrderList />)

    expect(screen.getByTestId('trade-approve-toggle')).not.toBeNull()
    expect(screen.queryByTestId('affected-permit-warning')).toBeNull()
  })

  it('does not show the warning for a partial bundled approve (Safe)', () => {
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.BundleApproveRequired,
      currentAllowance: 0n,
    })

    render(<TradeApproveWithAffectedOrderList />)

    expect(screen.getByTestId('trade-approve-toggle')).not.toBeNull()
    expect(screen.queryByTestId('affected-permit-warning')).toBeNull()
  })

  it('shows the warning for a partial Solana delegation', () => {
    mockUseGetPartialAmountToSignApprove.mockReturnValue(SOLANA_PARTIAL_AMOUNT)
    mockUseGetAmountToSignApprove.mockReturnValue(SOLANA_PARTIAL_AMOUNT)
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.BundleApproveRequired,
      currentAllowance: 0n,
    })

    render(<TradeApproveWithAffectedOrderList />)

    expect(screen.getByTestId('affected-permit-warning').textContent).toBe('USDC:vault-relayer')
  })

  it('does not show the warning for an unlimited Solana delegation', () => {
    mockUseGetPartialAmountToSignApprove.mockReturnValue(SOLANA_PARTIAL_AMOUNT)
    mockUseGetAmountToSignApprove.mockReturnValue(SOLANA_MAX_AMOUNT)
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.BundleApproveRequired,
      currentAllowance: 0n,
    })

    render(<TradeApproveWithAffectedOrderList />)

    expect(screen.queryByTestId('affected-permit-warning')).toBeNull()
  })

  it('does not show the warning when the user selected unlimited approval', () => {
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.Eip2612PermitRequired,
      currentAllowance: 0n,
    })
    mockUseGetAmountToSignApprove.mockReturnValue(MAX_AMOUNT)

    render(<TradeApproveWithAffectedOrderList />)

    expect(screen.getByTestId('trade-approve-toggle')).not.toBeNull()
    expect(screen.queryByTestId('affected-permit-warning')).toBeNull()
  })

  it('does not show the warning for unlimited approval even when approvalTarget is poller', () => {
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.Required,
      currentAllowance: 0n,
    })
    mockUseGetAmountToSignApprove.mockReturnValue(MAX_AMOUNT)

    render(<TradeApproveWithAffectedOrderList approvalTarget="poller" />)

    expect(screen.queryByTestId('affected-permit-warning')).toBeNull()
  })

  it('does not show the warning when no approval or permit is required', () => {
    render(<TradeApproveWithAffectedOrderList />)

    expect(screen.queryByTestId('affected-permit-warning')).toBeNull()
    expect(screen.queryByTestId('trade-approve-toggle')).toBeNull()
  })

  it('hides the approve toggle for dai-like tokens even when on-chain approval is required (EOA TWAP)', () => {
    mockUseIsApprovalOrPermitRequired.mockReturnValue({
      reason: ApproveRequiredReason.Required,
      currentAllowance: 0n,
    })
    mockUsePermitInfo.mockReturnValue({ type: 'dai-like', name: 'DAI', version: '1' })

    render(<TradeApproveWithAffectedOrderList approvalTarget="poller" />)

    expect(screen.queryByTestId('trade-approve-toggle')).toBeNull()
    expect(mockUsePermitInfo).toHaveBeenCalledWith(PARTIAL_AMOUNT.currency, TradeType.SWAP)
  })
})
