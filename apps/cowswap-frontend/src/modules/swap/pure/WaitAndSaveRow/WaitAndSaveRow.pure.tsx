import { ReactNode, RefObject, useState } from 'react'

import svgStarShineSrc from '@cowprotocol/assets/cow-swap/star-shine.svg'
import { TooltipIcon } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'
import SVG from 'react-inlinesvg'

import { ThreeDots } from 'common/pure/ThreeDots/ThreeDots.pure'

import * as styledEl from './WaitAndSaveRow.styled'
import { WaitAndSaveTooltipContent } from './WaitAndSaveTooltipContent.pure'

export interface WaitAndSaveRowProps {
  isEnabled: boolean
  toggle: () => void
  joinsBatchInRef: RefObject<HTMLElement | null>
  hasError: boolean
  isLoading: boolean
  isFeeLoading: boolean
  isFetching: boolean
  onRetry: () => void
  saveAmount?: string
  batchIntervalLabel?: string
  isToggleDisabled?: boolean
}

export function WaitAndSaveRow({
  isEnabled,
  toggle,
  joinsBatchInRef,
  hasError,
  isLoading,
  isFeeLoading,
  isFetching,
  onRetry,
  saveAmount,
  batchIntervalLabel,
  isToggleDisabled = false,
}: WaitAndSaveRowProps): ReactNode {
  const { t } = useLingui()
  const [starSpinKey, setStarSpinKey] = useState(0)

  const handleToggle = (): void => {
    if (!isEnabled) {
      setStarSpinKey((key) => key + 1)
    }
    toggle()
  }

  return (
    <styledEl.Wrapper $hasError={hasError}>
      <styledEl.Content>
        <styledEl.Icon key={starSpinKey} $animate={starSpinKey > 0} aria-hidden>
          <SVG src={svgStarShineSrc} />
        </styledEl.Icon>

        <styledEl.TextColumn>
          <WaitAndSaveTitle
            hasError={hasError}
            isFeeLoading={isFeeLoading}
            saveAmount={saveAmount}
            batchIntervalLabel={batchIntervalLabel}
          />
          <WaitAndSaveDescription
            hasError={hasError}
            isEnabled={isEnabled}
            isFetching={isFetching}
            isLoading={isLoading}
            joinsBatchInRef={joinsBatchInRef}
            onRetry={onRetry}
            saveAmount={saveAmount}
          />
        </styledEl.TextColumn>
      </styledEl.Content>

      {hasError ? null : (
        <styledEl.WaitAndSaveToggle
          id="wait-and-save-toggle"
          checked={isEnabled}
          toggle={handleToggle}
          disabled={isToggleDisabled}
          variant="success"
          aria-label={t`Wait & save`}
        />
      )}
    </styledEl.Wrapper>
  )
}

function BatchCountdown({
  isLoading,
  joinsBatchInRef,
}: {
  isLoading: boolean
  joinsBatchInRef: RefObject<HTMLElement | null>
}): ReactNode {
  if (isLoading) {
    return <styledEl.BatchTimeSkeleton aria-hidden data-testid="batch-time-skeleton" />
  }

  return <span ref={joinsBatchInRef} />
}

function WaitAndSaveDescription({
  hasError,
  isEnabled,
  isFetching,
  isLoading,
  joinsBatchInRef,
  onRetry,
  saveAmount,
}: {
  hasError: boolean
  isEnabled: boolean
  isFetching: boolean
  isLoading: boolean
  joinsBatchInRef: RefObject<HTMLElement | null>
  onRetry: () => void
  saveAmount?: string
}): ReactNode {
  return (
    <styledEl.DescriptionRow>
      {hasError ? (
        <styledEl.ScheduleError>
          {isFetching ? (
            <Trans>
              Couldn’t load the next batch{' '}
              <span className="noBreak">
                time ·{' '}
                <styledEl.FetchingBatchTime>
                  Fetching batch time
                  <ThreeDots />
                </styledEl.FetchingBatchTime>
              </span>
            </Trans>
          ) : (
            <Trans>
              Couldn’t load the next batch{' '}
              <span className="noBreak">
                time ·{' '}
                <styledEl.RetryButton type="button" onClick={onRetry}>
                  Try again
                </styledEl.RetryButton>
              </span>
            </Trans>
          )}
        </styledEl.ScheduleError>
      ) : (
        <styledEl.NextBatch>
          {saveAmount ? (
            <Trans>
              <styledEl.NoVolumeFee $active={isEnabled}>No volume </styledEl.NoVolumeFee>
              <span className="noBreak">
                <styledEl.NoVolumeFee $active={isEnabled}>fee</styledEl.NoVolumeFee>
                {' · '}
                Joins
              </span>{' '}
              batch in <BatchCountdown isLoading={isLoading} joinsBatchInRef={joinsBatchInRef} />
            </Trans>
          ) : (
            <Trans>
              Joins batch in <BatchCountdown isLoading={isLoading} joinsBatchInRef={joinsBatchInRef} />
            </Trans>
          )}
        </styledEl.NextBatch>
      )}
    </styledEl.DescriptionRow>
  )
}

function WaitAndSaveTitle({
  hasError,
  isFeeLoading,
  saveAmount,
  batchIntervalLabel,
}: {
  hasError: boolean
  isFeeLoading: boolean
  saveAmount?: string
  batchIntervalLabel?: string
}): ReactNode {
  const { t } = useLingui()
  const visibleAmount = saveAmount && !hasError ? saveAmount : undefined
  const showAmountSlot = Boolean(visibleAmount) || (isFeeLoading && !hasError)

  const tooltip = (
    <styledEl.TitleTooltip>
      <TooltipIcon
        type="info"
        title={t`Wait & save`}
        interactive
        content={<WaitAndSaveTooltipContent saveAmount={visibleAmount} batchIntervalLabel={batchIntervalLabel} />}
      />
    </styledEl.TitleTooltip>
  )

  return (
    <styledEl.TitleRow>
      {showAmountSlot ? (
        <>{visibleAmount ? <Trans>Wait & save at least</Trans> : <Trans>Wait & save</Trans>} </>
      ) : (
        <Trans>
          Wait & <span className="noBreak">save {tooltip}</span>
        </Trans>
      )}

      {showAmountSlot ? (
        <span className="noBreak">
          <styledEl.TitleAmount>
            {visibleAmount ?? <styledEl.SaveAmountSkeleton aria-hidden data-testid="save-amount-skeleton" />}
          </styledEl.TitleAmount>
          {'\u00A0'}
          {tooltip}
        </span>
      ) : null}
    </styledEl.TitleRow>
  )
}
