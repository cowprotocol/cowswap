import { t } from '@lingui/core/macro'

import { EoaTwapSigningPhase, EoaTwapSigningStepState, EoaTwapSigningSteps } from '../../state/eoaTwapSigningStepAtom'
export type EoaTwapLeaveConfirmationVariant = 'default' | 'walletRequest'

export interface EoaTwapLeaveSetupModalContent {
  title: string
  description: string
  infoBannerTitle: string
  infoBannerDescription: string
}

export function getEoaTwapLeaveConfirmationVariant(
  signingStep: EoaTwapSigningStepState | null,
): EoaTwapLeaveConfirmationVariant | null {
  if (!signingStep || signingStep.step === EoaTwapSigningSteps.Success || signingStep.lockDismiss) {
    return null
  }

  return signingStep.phase === EoaTwapSigningPhase.Sign ? 'walletRequest' : 'default'
}

export function getEoaTwapLeaveSetupModalContent(
  variant: EoaTwapLeaveConfirmationVariant,
  symbol: string,
  isDca = false,
): EoaTwapLeaveSetupModalContent {
  const title = isDca ? t`Leave DCA setup?` : t`Leave TWAP setup?`

  if (variant === 'walletRequest') {
    return {
      title,
      description: isDca
        ? t`Your DCA draft will be saved. Closing this tracker won't cancel the wallet request.`
        : t`You'll return to the TWAP form with your values preserved and a fresh quote. Closing this tracker won't cancel the wallet request.`,
      infoBannerTitle: t`Reject the wallet request to stop`,
      infoBannerDescription: t`If you approve it after leaving, the order may still be submitted.`,
    }
  }

  return {
    title,
    description: isDca
      ? t`You'll return to your DCA draft with a fresh quote. The plan won't be submitted.`
      : t`You'll return to the TWAP form with your values preserved and a fresh quote. This order won't be submitted.`,
    infoBannerTitle: t`Your ${symbol} approval stays valid`,
    infoBannerDescription: t`You won't need to approve it again unless your allowance changes.`,
  }
}
