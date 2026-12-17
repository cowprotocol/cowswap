import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { CurrencyAmount, Token } from '@cowprotocol/currency'
import { walletInfoAtom } from '@cowprotocol/wallet'

import { advancedOrdersDerivedStateAtom } from 'modules/advancedOrders'
import { getAppData } from 'modules/appData'
import { appDataInfoAtom } from 'modules/appData/state/atoms'

import { TradeType } from 'common/modules/tradeNavigation'

import { useScaledReceiveAmountInfo } from './useScaledReceiveAmountInfo'

import { dcaReviewAtom } from '../state/dcaDraft.atoms'
import { twapTimeIntervalAtom } from '../state/twapOrderAtom'
import { twapOrdersSettingsAtom } from '../state/twapOrdersSettingsAtom'
import { TWAPOrder } from '../types'

export function useTwapOrder(): TWAPOrder | null {
  const appDataHash = useAtomValue(appDataInfoAtom)?.appDataKeccak256
  const { account } = useAtomValue(walletInfoAtom)
  const { numberOfPartsValue } = useAtomValue(twapOrdersSettingsAtom)
  const timeInterval = useAtomValue(twapTimeIntervalAtom)
  const { inputCurrencyAmount, recipient, recipientAddress, tradeType } = useAtomValue(advancedOrdersDerivedStateAtom)
  const receiveAmountInfo = useScaledReceiveAmountInfo()

  const reviewedDcaOrder = useAtomValue(dcaReviewAtom)?.plan.order
  const receiver = recipientAddress || recipient || account || ''

  const twapOrder = useMemo(() => {
    if (!inputCurrencyAmount || !receiveAmountInfo) return null

    const { sellAmount, buyAmount } = receiveAmountInfo.amountsToSign
    return {
      sellAmount: sellAmount as CurrencyAmount<Token>,
      buyAmount: buyAmount as CurrencyAmount<Token>,
      receiver,
      numOfParts: numberOfPartsValue,
      startTime: 0, // Will be set to a block timestamp value from CurrentBlockTimestampFactory
      timeInterval,
      span: 0,
      appData: appDataHash || getAppData().appDataKeccak256,
    }
  }, [appDataHash, inputCurrencyAmount, numberOfPartsValue, receiveAmountInfo, receiver, timeInterval])

  const dcaOrder = useMemo(() => {
    if (!reviewedDcaOrder || !appDataHash) return null

    return { ...reviewedDcaOrder, appData: appDataHash }
  }, [reviewedDcaOrder, appDataHash])

  return tradeType === TradeType.DCA ? dcaOrder : twapOrder
}
