import type { ReactNode } from 'react'

import { CurrencyAmount } from '@cowprotocol/currency'

import { useUsdAmount } from 'modules/usdAmount'

import { DcaCancelRequest, type DcaCancelRequestProps } from '../pure/DcaOrderActions/DcaCancelRequest.pure'

type DcaCancelWithFeeProps = DcaCancelRequestProps
export function DcaCancelWithFee(props: DcaCancelWithFeeProps): ReactNode {
  const { txCost, nativeCurrency } = props
  const fee = txCost ? CurrencyAmount.fromRawAmount(nativeCurrency, txCost) : undefined
  const { value } = useUsdAmount(fee)
  return <DcaCancelRequest {...props} feeUsd={value?.toFixed(2)} />
}
