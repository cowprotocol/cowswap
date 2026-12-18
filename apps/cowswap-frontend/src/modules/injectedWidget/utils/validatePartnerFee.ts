import { getAddress } from 'viem'

import { isTruthy, normalizeError } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { PartnerFee, resolveFlexibleConfigValues } from '@cowprotocol/widget-lib'

import { t } from '@lingui/core/macro'

import { getAddressValidationStrategy } from 'common/utils/addressValidation/addressValidationStrategy'

import { PARTNER_FEE_MAX_BPS } from '../consts'

const solanaAddressStrategy = getAddressValidationStrategy(SupportedChainId.SOLANA)

export function validatePartnerFee(input: PartnerFee | undefined): string[] | undefined {
  if (!input) return undefined

  const bpss = resolveFlexibleConfigValues(input.bps)
  const recipients = resolveFlexibleConfigValues(input.recipient)

  const feeTooHighError = bpss.some((value) => value > PARTNER_FEE_MAX_BPS)
    ? t`Partner fee can not be more than ${PARTNER_FEE_MAX_BPS} BPS!`
    : undefined
  const feeTooLowError = bpss.some((value) => value < 0) ? t`Partner fee can not be less than 0!` : undefined
  const recipientErrors = validateRecipients(recipients)

  const errors = [feeTooHighError, feeTooLowError, ...recipientErrors].filter(isTruthy)

  return errors.length > 0 ? errors : undefined
}

/**
 * A recipient is checked for being an address at all, not for matching the chain it is listed
 * under: `recipient` can be one value for every network, and which networks a widget runs on is
 * not known here. `volumeFeeAtom` is where a recipient the settling chain cannot pay is dropped.
 */
function validateRecipientAddress(recipient: string): string | undefined {
  if (solanaAddressStrategy.isValidAddress(recipient)) return undefined

  try {
    getAddress(recipient)
  } catch (err: unknown) {
    return normalizeError(err).message
  }

  return undefined
}

function validateRecipients(recipients: PartnerFee['recipient'][]): (string | undefined)[] {
  return recipients.map((recipient) => {
    if (!recipient) return t`Partner fee recipient must be set!`

    if (typeof recipient === 'string') return validateRecipientAddress(recipient)

    const errors = Object.values(recipient).map(validateRecipientAddress).filter(isTruthy)

    return errors.length > 0 ? errors.join(', ') : undefined
  })
}
