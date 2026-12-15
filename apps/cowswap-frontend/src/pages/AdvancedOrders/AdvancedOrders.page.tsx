import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { ReactNode, Suspense, useCallback, useEffect, useMemo } from 'react'

import { PAGE_TITLES } from '@cowprotocol/common-const'
import { useMediaQuery } from '@cowprotocol/common-hooks'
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
  useAdvancedOrderMode,
  useAdvancedOrdersDerivedStateToFill,
} from 'modules/advancedOrders'
import { PageTitle } from 'modules/application'
import { ApprovalAmountContext } from 'modules/erc20Approve'
import { limitOrdersSettingsAtom } from 'modules/limitOrders'
import { OrdersTableWidget, ordersTableStateAtom, useOrdersTable } from 'modules/ordersTable'
import { PriceChart } from 'modules/priceChart'
import * as styledEl from 'modules/trade'
import {
  TradeRouteRedirect,
  getTwapVariant,
  lastAdvancedOrderModeAtom,
  getLimitPriceFromReceiveAmount,
  useOrdersTableDrawerState,
  useSetOrdersTableDrawerOpen,
} from 'modules/trade'
import {
  DcaForm,
  DcaConfirmModal,
  DcaAssetFields,
  SetupFallbackHandlerWarning,
  TwapConfirmModal,
  TwapFormWidget,
  TwapUpdaters,
  useDcaApprovalAmount,
  useIsFallbackHandlerRequired,
  useMapTwapCurrencyInfo,
  useScaledReceiveAmountInfo,
  useTwapFormState,
  useTwapSlippage,
  TwapFormState,
  twapRateInvertedAtom,
} from 'modules/twap'

import { Routes } from 'common/constants/routes'
import { featureFlagsStatusAtom } from 'common/state/featureFlagsState'
import { HydrateAtom } from 'common/state/HydrateAtom'
import { isTwapSupportedChain } from 'common/utils/isTwapSupportedChain'

const ADVANCED_ORDERS_MAX_WIDTH = '1800px'

// eslint-disable-next-line max-lines-per-function
export function AdvancedOrdersPage(): ReactNode {
  useOrdersTable(TabOrderTypes.ADVANCED)

  const params = useParams()
  const [search] = useSearchParams()
  const mode = useAdvancedOrderMode()
  const isDca = mode === 'dca'
  const waitForDca = useWaitForDca(getTwapVariant(search))
  const rememberMode = useSetAtom(lastAdvancedOrderModeAtom)
  useEffect(() => {
    if (getTwapVariant(search) === mode) rememberMode(mode)
  }, [search, mode, rememberMode])
  const { i18n, t } = useLingui()
  const [isInverted, setIsInverted] = useAtom(twapRateInvertedAtom)
  const { ordersTableOnLeft } = useAtomValue(limitOrdersSettingsAtom)

  const { pendingOrders } = useAtomValue(ordersTableStateAtom)
  const isFallbackHandlerRequired = useIsFallbackHandlerRequired()

  const twapFormValidation = useTwapFormState()
  const twapSlippage = useTwapSlippage()
  const mapTwapCurrencyInfo = useMapTwapCurrencyInfo()
  const { hideOrdersTable } = useInjectedWidgetParams()
  const { isOpen: isOrdersTableDrawerOpen } = useOrdersTableDrawerState()
  const setOrdersTableDrawerOpen = useSetOrdersTableDrawerOpen()
  const isUpToMedium = useMediaQuery(Media.upToMedium(false))

  const handleOrdersTableDrawerOpenChange = useCallback(
    (open: boolean) => {
      setOrdersTableDrawerOpen(open)
    },
    [setOrdersTableDrawerOpen],
  )

  const disablePriceImpact =
    twapFormValidation === TwapFormState.SELL_AMOUNT_TOO_SMALL ||
    twapFormValidation === TwapFormState.RECEIVE_ZERO_FROM_NETWORK_COSTS
  const advancedWidgetParams = { disablePriceImpact }
  const advancedOrdersDerivedStateToFill = useAdvancedOrdersDerivedStateToFill(twapSlippage)
  const { inputCurrency, outputCurrency, isUnlocked } = advancedOrdersDerivedStateToFill
  const dcaApprovalAmount = useDcaApprovalAmount(isDca ? advancedOrdersDerivedStateToFill.inputCurrencyAmount : null)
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

  // Don't apply a DCA deep link to the TWAP draft while LaunchDarkly is starting.
  if (waitForDca) return <Loading />

  return (
    <HydrateAtom atom={advancedOrdersDerivedStateAtom} state={advancedOrdersDerivedStateToFill}>
      <PageTitle title={isDca ? t`DCA` : i18n._(PAGE_TITLES.ADVANCED)} />
      {!isDca && <SetupAdvancedOrderAmountsFromUrlUpdater />}
      <styledEl.PageWrapper
        isUnlocked={isUnlocked}
        maxWidth={ADVANCED_ORDERS_MAX_WIDTH}
        secondaryOnLeft={ordersTableOnLeft}
        hideOrdersTable={hideOrdersTable || isUpToMedium || !isUnlocked}
      >
        <styledEl.PrimaryWrapper>
          {isFallbackHandlerRequired && pendingOrders.length > 0 && <SetupFallbackHandlerWarning />}
          <ApprovalAmountContext.Provider value={dcaApprovalAmount}>
            <AdvancedOrdersWidget
              updaters={<TwapUpdaters />}
              confirmContent={isDca ? <DcaConfirmModal /> : <TwapConfirmModal />}
              params={advancedWidgetParams}
              mapCurrencyInfo={isDca ? undefined : mapTwapCurrencyInfo}
              assetFields={isDca ? <DcaAssetFields /> : undefined}
            >
              {(tradeWarnings, captcha) =>
                isDca ? (
                  <DcaForm captcha={captcha} />
                ) : (
                  <TwapFormWidget tradeWarnings={tradeWarnings} captcha={captcha} />
                )
              }
            </AdvancedOrdersWidget>
          </ApprovalAmountContext.Provider>
        </styledEl.PrimaryWrapper>

        {isUnlocked && (
          <styledEl.SecondaryColumn>
            <PriceChart
              inputCurrency={inputCurrency}
              outputCurrency={outputCurrency}
              selectedCurrency={isInverted ? outputCurrency : inputCurrency}
              onSelectCurrency={(currency) => setIsInverted(Boolean(outputCurrency?.equals(currency)))}
              referenceLines={isDca ? [] : referenceLines}
            />
            {!hideOrdersTable && (
              <DialogOrInline
                isDialog={isUpToMedium}
                isOpen={isOrdersTableDrawerOpen}
                onOpenChange={handleOrdersTableDrawerOpenChange}
              >
                <Modal.Root className="trade-orders-table">
                  {isUpToMedium && (
                    <Modal.Header
                      sticky
                      title={t`Advanced orders`}
                      titleAs={Dialog.Title}
                      onClose={() => setOrdersTableDrawerOpen(false)}
                    />
                  )}
                  <styledEl.SecondaryWrapper $inDrawer={isUpToMedium}>
                    <Suspense fallback={<Loading />}>
                      <OrdersTableWidget orderType={TabOrderTypes.ADVANCED} />
                    </Suspense>
                  </styledEl.SecondaryWrapper>
                </Modal.Root>
              </DialogOrInline>
            )}
          </styledEl.SecondaryColumn>
        )}
      </styledEl.PageWrapper>
    </HydrateAtom>
  )
}

function useWaitForDca(variant: ReturnType<typeof getTwapVariant>): boolean {
  const status = useAtomValue(featureFlagsStatusAtom)
  return variant === 'dca' && status === 'loading'
}
