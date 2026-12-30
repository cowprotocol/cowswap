import { useMemo } from 'react'

import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { UiOrderType } from '@cowprotocol/types'
import { TokenAmount, TokenSymbol } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import iconArrowSrc from 'assets/icon/arrow.svg'
import SVG from 'react-inlinesvg'
import styled from 'styled-components/macro'
import { Nullish } from 'types'

import { IconSpinner } from '../IconSpinner'
import { NewModal, NewModalContentBottom, NewModalContentTop, NewModalProps } from '../NewModal'
import { Stepper, StepProps } from '../Stepper'

export type PermitModalProps = NewModalProps & {
  inputAmount: Nullish<CurrencyAmount<Currency>>
  outputAmount: Nullish<CurrencyAmount<Currency>>
  /** Partial permit amount; omit for an unlimited permit */
  amountToApprove?: CurrencyAmount<Currency>
  step: 'approve' | 'submit'
  orderType: UiOrderType
  icon?: React.ReactNode
}

/**
 * You probably want to use containers/PermitModal instead
 * This is the pure component for cosmos
 */
// TODO: Break down this large function into smaller functions
// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function PermitModal(props: PermitModalProps) {
  const { inputAmount, outputAmount, amountToApprove, step, icon: inputIcon, orderType, ...rest } = props
  const orderTypeLabel = getPermitOrderTypeLabel(orderType)

  const steps: StepProps[] = useMemo(
    () => [
      {
        stepState: step === 'approve' ? 'loading' : 'finished',
        stepNumber: 1,
        label: step === 'approve' ? t`Approve` : t`Approved`,
      },
      { stepState: step === 'submit' ? 'loading' : 'active', stepNumber: 2, label: t`Submit` },
    ],
    [step],
  )
  const icon = useMemo(
    () =>
      step === 'approve' ? (
        <IconSpinner currency={inputAmount?.currency} size={84} />
      ) : (
        <IconSpinner size={84}>{inputIcon}</IconSpinner>
      ),
    [inputAmount?.currency, inputIcon, step],
  )

  const title = useMemo(() => {
    if (step !== 'approve') return t`Confirm ${orderTypeLabel}`

    if (amountToApprove) {
      return (
        <Trans>
          Approve spending <TokenAmount amount={amountToApprove} tokenSymbol={amountToApprove.currency} /> <br /> on CoW
          Swap
        </Trans>
      )
    }

    return (
      <Trans>
        Approve spending <TokenSymbol token={inputAmount?.currency} /> <br /> on CoW Swap
      </Trans>
    )
  }, [amountToApprove, inputAmount?.currency, orderTypeLabel, step])

  const body = useMemo(
    () =>
      step === 'approve' ? null : (
        <p>
          <TokenAmount amount={inputAmount} tokenSymbol={inputAmount?.currency} /> <ArrowRight src={iconArrowSrc} />{' '}
          <TokenAmount amount={outputAmount} tokenSymbol={outputAmount?.currency} />
        </p>
      ),
    [inputAmount, outputAmount, step],
  )

  return (
    <NewModal {...rest}>
      <NewModalContentTop gap={24} paddingTop={90}>
        {icon}
        <span>
          <h3>{title}</h3>
          {body}
        </span>
      </NewModalContentTop>

      <NewModalContentBottom gap={24}>
        <SignDescription>
          <Trans>Sign (gas-free!) in your wallet...</Trans>
        </SignDescription>
        <Stepper maxWidth={'75%'} steps={steps} />
      </NewModalContentBottom>
    </NewModal>
  )
}

function getPermitOrderTypeLabel(orderType: UiOrderType): string {
  switch (orderType) {
    case UiOrderType.SWAP:
      return t`Swap`
    case UiOrderType.LIMIT:
      return t`Limit Order`
    case UiOrderType.TWAP:
      return t`TWAP`
    case UiOrderType.DCA:
      return t`DCA`
    case UiOrderType.HOOKS:
      return t`Hooks`
    case UiOrderType.YIELD:
      return t`Yield`
  }
}

const SignDescription = styled.p`
  margin: 50px auto 16px !important;
`

const ArrowRight = styled(SVG)`
  --size: 12px;
  width: var(--size);
  height: var(--size);
  margin: auto;

  > path {
    fill: currentColor;
  }
`
