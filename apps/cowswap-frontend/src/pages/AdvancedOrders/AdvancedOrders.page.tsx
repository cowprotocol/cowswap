import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { ReactNode, Suspense, useCallback, useEffect, useMemo } from 'react'

import { PAGE_TITLES } from '@cowprotocol/common-const'
import { useFeatureFlags, useMediaQuery } from '@cowprotocol/common-hooks'
import { Dialog, DialogOrInline, Media, Modal } from '@cowprotocol/ui'

import { useLingui } from '@lingui/react/macro'
import { useInjectedWidgetParams } from 'entities/injectedWidget'
import { TabOrderTypes } from 'entities/routes/routes.atom'
import { useParams, useSearchParams } from 'react-router'

import { Loading } from 'legacy/components/FlashingLoading'

import {
  advancedOrdersDerivedStateAtom,
  AdvancedOrdersWidget,
  SetupAdvancedOrderAmountsFromUrlUpdater,
  useAdvancedOrdersDerivedStateToFill,
} from 'modules/advancedOrders'
import { PageTitle } from 'modules/application'
import { limitOrdersSettingsAtom } from 'modules/limitOrders'
import { OrdersTableWidget, ordersTableStateAtom, useOrdersTable } from 'modules/ordersTable'
import { PriceChart } from 'modules/priceChart'
import * as styledEl from 'modules/trade'
import {
  TradeRouteRedirect,
  getLimitPriceFromReceiveAmount,
  getTwapVariant,
  lastAdvancedOrderModeAtom,
  useOrdersTableDrawerState,
  useSetOrdersTableDrawerOpen,
} from 'modules/trade'
import {
  DcaFormWidget,
  SetupFallbackHandlerWarning,
  TwapConfirmModal,
  TwapFormWidget,
  TwapSellAmountDescription,
  TwapUpdaters,
  useIsFallbackHandlerRequired,
  useMapTwapCurrencyInfo,
  useScaledReceiveAmountInfo,
  useTwapFormState,
  useTwapSlippage,
  TwapFormState,
  twapRateInvertedAtom,
} from 'modules/twap'

import { Routes } from 'common/constants/routes'
import { HydrateAtom } from 'common/state/HydrateAtom'
import { isTwapSupportedChain } from 'common/utils/isTwapSupportedChain'

const ADVANCED_ORDERS_MAX_WIDTH = '1800px'

export function AdvancedOrdersPage(): ReactNode {
  useOrdersTable(TabOrderTypes.ADVANCED)

  const { chainId } = useParams()
  const { isDcaEnabled } = useFeatureFlags()

  const [params] = useSearchParams()
  const variant = getTwapVariant(params)
  const canUseDca = isDcaEnabled && isTwapSupportedChain(Number(chainId))
  const rememberMode = useSetAtom(lastAdvancedOrderModeAtom)

  useEffect(() => {
    if (canUseDca && variant) rememberMode(variant)
  }, [canUseDca, variant, rememberMode])

  if (canUseDca && variant === 'dca') {
    return <DcaPage />
  }

  return <TwapPage />
}

function AdvancedOrdersTable({ isDialog }: { isDialog: boolean }): ReactNode {
  const { t } = useLingui()
  const { isOpen } = useOrdersTableDrawerState()
  const setOrdersTableDrawerOpen = useSetOrdersTableDrawerOpen()

  const handleOrdersTableDrawerOpenChange = useCallback(
    (open: boolean) => {
      setOrdersTableDrawerOpen(open)
    },
    [setOrdersTableDrawerOpen],
  )

  return (
    <DialogOrInline isDialog={isDialog} isOpen={isOpen} onOpenChange={handleOrdersTableDrawerOpenChange}>
      <Modal.Root className="trade-orders-table">
        {isDialog && (
          <Modal.Header
            sticky
            title={t`TWAP orders`}
            titleAs={Dialog.Title}
            onClose={() => setOrdersTableDrawerOpen(false)}
          />
        )}
        <styledEl.SecondaryWrapper $inDrawer={isDialog}>
          <Suspense fallback={<Loading />}>
            <OrdersTableWidget orderType={TabOrderTypes.ADVANCED} />
          </Suspense>
        </styledEl.SecondaryWrapper>
      </Modal.Root>
    </DialogOrInline>
  )
}

function DcaPage(): ReactNode {
  const { hideOrdersTable } = useInjectedWidgetParams()

  return (
    <styledEl.PageWrapper isUnlocked maxWidth={ADVANCED_ORDERS_MAX_WIDTH} hideOrdersTable={hideOrdersTable}>
      <styledEl.PrimaryWrapper>
        <DcaFormWidget />
      </styledEl.PrimaryWrapper>
      {!hideOrdersTable && (
        <styledEl.SecondaryColumn>
          <AdvancedOrdersTable isDialog={false} />
        </styledEl.SecondaryColumn>
      )}
    </styledEl.PageWrapper>
  )
}

function TwapPage(): ReactNode {
  const params = useParams()
  const { i18n, t } = useLingui()
  const [isInverted, setIsInverted] = useAtom(twapRateInvertedAtom)
  const { ordersTableOnLeft } = useAtomValue(limitOrdersSettingsAtom)

  const { pendingOrders } = useAtomValue(ordersTableStateAtom)
  const isFallbackHandlerRequired = useIsFallbackHandlerRequired()

  const twapFormValidation = useTwapFormState()
  const twapSlippage = useTwapSlippage()
  const mapTwapCurrencyInfo = useMapTwapCurrencyInfo()
  const { hideOrdersTable } = useInjectedWidgetParams()
  const isUpToMedium = useMediaQuery(Media.upToMedium(false))

  const disablePriceImpact =
    twapFormValidation === TwapFormState.SELL_AMOUNT_TOO_SMALL ||
    twapFormValidation === TwapFormState.RECEIVE_ZERO_FROM_NETWORK_COSTS
  const advancedWidgetParams = { disablePriceImpact }
  const advancedOrdersDerivedStateToFill = useAdvancedOrdersDerivedStateToFill(twapSlippage)
  const { inputCurrency, outputCurrency, isUnlocked } = advancedOrdersDerivedStateToFill
  const receiveAmountInfo = useScaledReceiveAmountInfo()
  const worstAcceptablePrice = useMemo(
    () => (receiveAmountInfo ? getLimitPriceFromReceiveAmount(receiveAmountInfo) : null),
    [receiveAmountInfo],
  )
  const referenceLines = useMemo(
    () => [
      {
        id: 'trade:worst-acceptable-price',
        label: t`Worst acceptable price`,
        price: worstAcceptablePrice,
        variant: 'worst-acceptable-price' as const,
      },
    ],
    [worstAcceptablePrice, t],
  )

  if (!params.chainId) {
    return <TradeRouteRedirect route={Routes.ADVANCED_ORDERS} />
  }

  if (!isTwapSupportedChain(Number(params.chainId))) {
    return <TradeRouteRedirect route={Routes.SWAP} />
  }

  return (
    <HydrateAtom atom={advancedOrdersDerivedStateAtom} state={advancedOrdersDerivedStateToFill}>
      <PageTitle title={i18n._(PAGE_TITLES.ADVANCED)} />
      <SetupAdvancedOrderAmountsFromUrlUpdater />
      <styledEl.PageWrapper
        isUnlocked={isUnlocked}
        maxWidth={ADVANCED_ORDERS_MAX_WIDTH}
        secondaryOnLeft={ordersTableOnLeft}
        hideOrdersTable={hideOrdersTable || isUpToMedium || !isUnlocked}
      >
        <styledEl.PrimaryWrapper>
          {isFallbackHandlerRequired && pendingOrders.length > 0 && <SetupFallbackHandlerWarning />}
          <AdvancedOrdersWidget
            updaters={<TwapUpdaters />}
            confirmContent={<TwapConfirmModal />}
            params={advancedWidgetParams}
            mapCurrencyInfo={mapTwapCurrencyInfo}
            topContent={<TwapSellAmountDescription />}
          >
            {(tradeWarnings, captcha) => (
              <>
                {/*TODO: conditionally display a widget for current advanced order type*/}
                <TwapFormWidget tradeWarnings={tradeWarnings} captcha={captcha} />
              </>
            )}
          </AdvancedOrdersWidget>
        </styledEl.PrimaryWrapper>

        {isUnlocked && (
          <styledEl.SecondaryColumn>
            <PriceChart
              inputCurrency={inputCurrency}
              outputCurrency={outputCurrency}
              selectedCurrency={isInverted ? outputCurrency : inputCurrency}
              onSelectCurrency={(currency) => setIsInverted(Boolean(outputCurrency?.equals(currency)))}
              referenceLines={referenceLines}
            />
            {!hideOrdersTable && <AdvancedOrdersTable isDialog={isUpToMedium} />}
          </styledEl.SecondaryColumn>
        )}
      </styledEl.PageWrapper>
    </HydrateAtom>
  )
}
