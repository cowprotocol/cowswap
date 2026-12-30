import { useAtomValue } from 'jotai'
import { type ReactNode } from 'react'

import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { ButtonPrimary, ButtonSize } from '@cowprotocol/ui'
import { isSafeWalletAtom, isSafeViaWcAtom } from '@cowprotocol/wallet'

import { Trans, useLingui } from '@lingui/react/macro'

import { useToggleWalletModal } from 'legacy/state/application/hooks'

import { useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { AffiliateTraderRewardsRow, useIsRewardsRowEnabled } from 'modules/affiliate'
import { TradeApproveWithAffectedOrderList } from 'modules/erc20Approve'
import { TradeRows } from 'modules/trade'
import { TradeFormButtons, useTradeFormButtonContext } from 'modules/tradeFormValidation'
import { PrimaryActionButton, useTwapFormState } from 'modules/twap'

import { DcaPlanSummary } from './DcaPlanSummary.container'
import { DcaPriceFields } from './DcaPriceFields.container'
import { DcaRateSummary } from './DcaRateSummary.container'
import { DcaScheduleFields } from './DcaScheduleFields.container'

import { useDcaPriceUnitWarning } from '../hooks/useDcaPriceUnitWarning'
import { useDcaReviewAction } from '../hooks/useDcaReviewAction'
import * as styledEl from '../pure/DcaFormLayout/DcaFormLayout.styled'
import { dcaIntervalAtom } from '../state/dcaDraft.atoms'

import type { DcaSetup } from '../hooks/useDcaSetup'

interface DcaFormProps {
  feeConsent: ReactNode
  feeWarningAccepted: boolean
  captcha: ReactNode
  setup: DcaSetup
}

export function DcaForm({ captcha, setup, feeConsent, feeWarningAccepted }: DcaFormProps): ReactNode {
  const isRewardsRowEnabled = useIsRewardsRowEnabled()
  const isSafe = useAtomValue(isSafeWalletAtom)
  const isSafeViaWc = useAtomValue(isSafeViaWcAtom)
  const { isTwapEoaEnabled } = useFeatureFlags()
  const isEoaTwap = !!isTwapEoaEnabled && !isSafe && !isSafeViaWc
  const { dca } = useAdvancedOrdersDerivedState()
  const interval = useAtomValue(dcaIntervalAtom)
  const validation = useTwapFormState({
    partTime: interval / 1000,
    numberOfParts: setup.tradeCount,
    sellAmountPartFiat: dca?.sellFiatAmountPerTrade ?? null,
  })
  const connect = useToggleWalletModal()
  const { t } = useLingui()
  const unitWarning = useDcaPriceUnitWarning(setup)
  const blocked = unitWarning?.accepted === false
  const { connected, canReview, openReview } = useDcaReviewAction(setup, feeWarningAccepted && !blocked)
  const context = useTradeFormButtonContext(t`DCA plan`, openReview, true)

  return (
    <styledEl.Setup aria-label={t`DCA plan`}>
      <style>{styledEl.dcaFieldRowStackCss}</style>
      <DcaScheduleFields
        startInPast={setup.startInPast}
        tradeCount={setup.tradeCount}
        tradePresets={setup.tradePresets}
        widgetDeadline={setup.widgetDeadline}
      >
        <DcaPriceFields
          unitWarning={unitWarning}
          pair={setup.pair}
          side={setup.side}
          sellToken={setup.sellToken}
          buyToken={setup.buyToken}
          tokenValue={setup.limit?.value ?? ''}
          pricePreset={setup.pricePreset}
          price={setup.price}
          marketPrice={setup.marketPrice}
        />
      </DcaScheduleFields>
      <DcaPlanSummary
        schedule={setup.schedule}
        hideSummary={blocked}
        startInPast={setup.startInPast}
        side={setup.side}
        sellSymbol={setup.sellToken?.symbol}
        buySymbol={setup.buyToken?.symbol}
      >
        <DcaRateSummary minimum={setup.minimum} quote={setup.quote} tradeCount={setup.tradeCount} />
      </DcaPlanSummary>
      {setup.review && (
        <TradeRows>
          <TradeApproveWithAffectedOrderList approvalTarget={isEoaTwap ? 'poller' : undefined} />
        </TradeRows>
      )}
      {isRewardsRowEnabled && (
        <TradeRows>
          <AffiliateTraderRewardsRow />
        </TradeRows>
      )}
      {captcha}
      {feeConsent}
      {!connected ? (
        <ButtonPrimary buttonSize={ButtonSize.BIG} onClick={connect}>
          <Trans>Connect wallet</Trans>
        </ButtonPrimary>
      ) : validation ? (
        <PrimaryActionButton state={validation} context={{ confirmTrade: openReview }} />
      ) : setup.validation !== null && context ? (
        <TradeFormButtons confirmText={t`Review DCA plan`} validation={setup.validation} context={context} />
      ) : (
        <ButtonPrimary buttonSize={ButtonSize.BIG} disabled={!canReview} onClick={openReview}>
          <Trans>Review DCA plan</Trans>
        </ButtonPrimary>
      )}
    </styledEl.Setup>
  )
}
