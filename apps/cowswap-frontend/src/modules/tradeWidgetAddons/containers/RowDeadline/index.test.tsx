import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'

import {
  MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
  WAIT_AND_SAVE_VALID_TO_MARGIN_SECONDS,
} from '@cowprotocol/common-const'
import { useCountdown } from '@cowprotocol/common-hooks'
import { formatApproximateBatchCountdown } from '@cowprotocol/common-utils'

import { render } from '@testing-library/react'
import { ThemeProvider } from 'styled-components/macro'
import { getCowswapTheme } from 'theme'

import { useWaitAndSaveBatchData, type WaitAndSaveBatchData } from 'modules/appData'
import { useIsEoaEthFlow, useIsWrapOrUnwrap } from 'modules/trade'

import { RowDeadline } from './index'

const NOW_SEC = 1_700_000_000
const USER_DEADLINE_SECONDS = 30 * 60

jest.mock('@cowprotocol/common-hooks', () => ({
  ...jest.requireActual('@cowprotocol/common-hooks'),
  useCountdown: jest.fn(),
  useLocalTimeOffset: () => 0,
}))
jest.mock('modules/appData', () => ({
  useWaitAndSaveBatchData: jest.fn(),
}))
jest.mock('modules/trade', () => ({
  useIsEoaEthFlow: jest.fn(),
  useIsWrapOrUnwrap: jest.fn(),
}))
jest.mock('lib/hooks/useNativeCurrency', () => ({ __esModule: true, default: () => ({ symbol: 'ETH' }) }))

const useCountdownMock = jest.mocked(useCountdown)
const useWaitAndSaveBatchDataMock = jest.mocked(useWaitAndSaveBatchData)
const useIsEoaEthFlowMock = jest.mocked(useIsEoaEthFlow)
const useIsWrapOrUnwrapMock = jest.mocked(useIsWrapOrUnwrap)

function batch(nextBatchValidTo: number): WaitAndSaveBatchData {
  return { nextBatch: nextBatchValidTo - 120, nextBatchValidTo }
}

function renderDeadline(deadline = USER_DEADLINE_SECONDS): void {
  render(
    <I18nProvider i18n={i18n}>
      <ThemeProvider theme={getCowswapTheme(false)}>
        <RowDeadline deadline={deadline} />
      </ThemeProvider>
    </I18nProvider>,
  )
}

describe('RowDeadline', () => {
  beforeEach(() => {
    useCountdownMock.mockClear()
    useIsEoaEthFlowMock.mockReturnValue(true)
    useIsWrapOrUnwrapMock.mockReturnValue(false)
    useWaitAndSaveBatchDataMock.mockReturnValue(undefined)
    jest.spyOn(Date, 'now').mockReturnValue(NOW_SEC * 1000)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('shows the saved eth-flow deadline when Wait & Save is off', () => {
    renderDeadline()

    expect(document.body.textContent).toContain('Transaction expiration')
    expect(document.body.textContent).toContain('(modified)')
    expect(document.body.textContent).toContain('30 minutes')
    expect(useCountdownMock).toHaveBeenCalledWith(expect.objectContaining({ targetEpochSec: undefined }))
  })

  it('shows the 15 minute Wait & Save floor instead of the saved deadline when the batch expires sooner', () => {
    useWaitAndSaveBatchDataMock.mockReturnValue(batch(NOW_SEC + 100))

    renderDeadline()

    expect(document.body.textContent).toContain('~15 min')
    expect(document.body.textContent).not.toContain('30 minutes')
    expect(useCountdownMock).toHaveBeenCalledWith(
      expect.objectContaining({
        targetEpochSec: NOW_SEC + MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
        format: formatApproximateBatchCountdown,
      }),
    )
  })

  it('shows the batch expiry when it is later than the 15 minute floor and the saved deadline', () => {
    useWaitAndSaveBatchDataMock.mockReturnValue(batch(NOW_SEC + 1_200))

    renderDeadline(10 * 60)

    expect(document.body.textContent).toContain('~21 min')
    expect(document.body.textContent).not.toContain('10 minutes')
    expect(useCountdownMock).toHaveBeenCalledWith(
      expect.objectContaining({
        targetEpochSec: NOW_SEC + 1_200 + WAIT_AND_SAVE_VALID_TO_MARGIN_SECONDS,
      }),
    )
  })

  it.each<[string, boolean, boolean]>([
    ['the order is not eth-flow', false, false],
    ['the trade is a wrap or unwrap', true, true],
  ])('renders nothing when %s', (_, isEoaEthFlow, isWrapOrUnwrap) => {
    useIsEoaEthFlowMock.mockReturnValue(isEoaEthFlow)
    useIsWrapOrUnwrapMock.mockReturnValue(isWrapOrUnwrap)
    useWaitAndSaveBatchDataMock.mockReturnValue(batch(NOW_SEC + 100))

    renderDeadline()

    expect(document.body.textContent).toBe('')
  })
})
