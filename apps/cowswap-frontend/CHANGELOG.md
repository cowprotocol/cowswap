# Changelog

## [4.5.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v4.4.0...cowswap-v4.5.0) (2026-12-25)

### Minor Changes

- feat(solana): set the compute budget on self-paid transactions (#8750)

- feat(twap): align start to cannonical batch (#8848)

- feat: use the single cancellation modal if only 1 selected (#8846)

- feat: show token ratios in price chart pair selector (#8799)

- feat(widget): support Solana in dapp mode via a host-provided wallet (#8706)

- feat(solana): charge the widget partner fee on Solana (#8816)

### Patch Changes

- fix(limit-orders): align order expiry and price impact warning styles (#8860)

- fix(glamsterdam): update account proxy gas estimation (#8859)

- fix(numerical-input): read thousands separators in pasted amounts (#8708)

- fix: update counts again, improve error messages (#8852)

- fix: fix unlock screen flicker (#8838)

- fix(glamsterdam): bump hardcoded limits in preparation for ethereum hardfork (#8858)

- fix(rwa): keep tab after refresh, show actual orders info (#8856)

- fix(rwa): keep the trade widget visible and block trading off the asset's network (#8764)

- Updated dependencies []:
  - @cowprotocol/analytics@4.1.3
  - @cowprotocol/balances-and-allowances@4.2.0
  - @cowprotocol/common-const@4.3.0
  - @cowprotocol/common-hooks@4.2.1
  - @cowprotocol/common-utils@4.2.0
  - @cowprotocol/core@4.1.3
  - @cowprotocol/currency@2.2.2
  - @cowprotocol/ens@4.1.3
  - @cowprotocol/events@5.1.3
  - @cowprotocol/multicall@4.1.4
  - @cowprotocol/permit-utils@4.1.3
  - @cowprotocol/tokens@4.1.4
  - @cowprotocol/types@5.1.3
  - @cowprotocol/ui@4.3.1
  - @cowprotocol/wallet@4.3.0
  - @cowprotocol/widget-lib@5.4.0
  - @cowprotocol/iframe-transport@2.4.0
  - @cowprotocol/snackbars@2.3.31
  - @cowprotocol/hook-dapp-lib@2.5.10

## [4.4.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v4.3.1...cowswap-v4.4.0) (2026-12-21)

### Minor Changes

- feat: Improve widget error recovery (#8808)

- feat: add DCA selector to advanced orders (#8813)

- feat: show token ratios in price chart pair selector (#8799)

- feat: the wait and save tooltip should also say At least (#8834)

- feat: make Wait & save time always real time (#8833)

- feat: say Wait & save at least... (#8830)

- feat: add a one-time New animation to the TWAP tab (#8777)

- feat: Fix widget messages (e.g. `UPDATE_PARAMS`) being lost (#8820)

- feat(affiliate): enable Robinhood (#8801)

- feat: twap wallet announcement (#8773)

### Patch Changes

- fix: replace local getOrderByUids with SDK version (#8815)

- fix(limit-orders): show sign prefix in custom percentage shortcut input (#8790)

- fix: remove default p margin, initially left outside the CSS reset (#8083)

- fix: fix order notifications markup / spacing (#8837)

- fix: price chart token ratios (#8843)

- fix: sdk upgrade - bungee read only, orderbook api returning always LIMIT (#8831)

- fix: show twap tab highlight on mobile (#8807)

- Updated dependencies []:
  - @cowprotocol/analytics@4.1.2
  - @cowprotocol/balances-and-allowances@4.1.3
  - @cowprotocol/common-const@4.2.1
  - @cowprotocol/common-hooks@4.2.0
  - @cowprotocol/common-utils@4.1.2
  - @cowprotocol/core@4.1.2
  - @cowprotocol/currency@2.2.1
  - @cowprotocol/ens@4.1.2
  - @cowprotocol/events@5.1.2
  - @cowprotocol/multicall@4.1.3
  - @cowprotocol/permit-utils@4.1.2
  - @cowprotocol/tokens@4.1.3
  - @cowprotocol/types@5.1.2
  - @cowprotocol/ui@4.3.0
  - @cowprotocol/wallet@4.2.2
  - @cowprotocol/widget-lib@5.3.0
  - @cowprotocol/snackbars@2.3.30
  - @cowprotocol/iframe-transport@2.3.21
  - @cowprotocol/hook-dapp-lib@2.5.9

## [4.3.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v4.3.0...cowswap-v4.3.1) (2026-12-18)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.16.0
  - @cowprotocol/ui@4.2.1
  - @cowprotocol/wallet@4.2.1
  - @cowprotocol/snackbars@2.3.29
  - @cowprotocol/tokens@4.1.2
  - @cowprotocol/balances-and-allowances@4.1.2
  - @cowprotocol/multicall@4.1.2

## [4.3.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v4.2.0...cowswap-v4.3.0) (2026-12-17)

### Minor Changes

- feat: Fix widget messages (e.g. `UPDATE_PARAMS`) being lost (#8820)

## [4.2.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v4.1.0...cowswap-v4.2.0) (2026-12-15)

### Minor Changes

- feat: make the dispayed expiration match for eth flow (#8791)

- feat(rwa): align Stocks branding with CoW Swap

- feat: show wait and save amounts in post-trade confirmation (#8756)

- feat: extend wait n save valid to by 30 seconds (#8772)

- feat: show savings even when wait and save is on, using an opposite quote if needed (#8748)

- feat: enable wait & save for smart wallets (#8796)

- feat(widget): allow rpc urls to be configured in the widget while on dapp mode (#8771)

- feat: twap wallet announcement (#8773)

- feat: add a one-time New animation to the TWAP tab (#8777)

- feat: update Wait and save tooltip (#8784)

### Patch Changes

- fix: fix the savings amount not being displayed for native ETH (#8798)

- fix(price-chart): prevent crashes due to precision edge case (#8803)

- fix(i18n): internationalization pt3 - fix more strings (#8776)

- fix: fix wait & save savings calculation (#8795)

- fix(approve): show approval options expanded in the account modal (#8760)

- fix(captcha): hide captcha check on failure and let it retry by itself (#8781)

- fix(i18n): internationalization pt2 - make more stuff translatable (#8766)

- fix: fix Wait & save counter screen skip if unfillable status blips (#8786)

- Updated dependencies []:
  - @cowprotocol/assets@2.15.0
  - @cowprotocol/common-const@4.2.0
  - @cowprotocol/ui@4.2.0
  - @cowprotocol/common-utils@4.1.1
  - @cowprotocol/currency@2.2.0
  - @cowprotocol/wallet@4.2.0
  - @cowprotocol/widget-lib@5.2.0
  - @cowprotocol/analytics@4.1.1
  - @cowprotocol/balances-and-allowances@4.1.1
  - @cowprotocol/common-hooks@4.1.1
  - @cowprotocol/core@4.1.1
  - @cowprotocol/ens@4.1.1
  - @cowprotocol/multicall@4.1.1
  - @cowprotocol/tokens@4.1.1
  - @cowprotocol/snackbars@2.3.28
  - @cowprotocol/types@5.1.1
  - @cowprotocol/events@5.1.1
  - @cowprotocol/iframe-transport@2.3.20
  - @cowprotocol/hook-dapp-lib@2.5.8
  - @cowprotocol/permit-utils@4.1.1

## [4.1.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v4.0.0...cowswap-v4.1.0) (2026-12-10)

### Minor Changes

- feat: bump sdk to latest (#8787)

### Patch Changes

- fix: batch pending orders (#8785)

- Updated dependencies []:
  - @cowprotocol/analytics@4.1.0
  - @cowprotocol/balances-and-allowances@4.1.0
  - @cowprotocol/common-const@4.1.0
  - @cowprotocol/common-hooks@4.1.0
  - @cowprotocol/common-utils@4.1.0
  - @cowprotocol/core@4.1.0
  - @cowprotocol/currency@2.1.0
  - @cowprotocol/ens@4.1.0
  - @cowprotocol/events@5.1.0
  - @cowprotocol/multicall@4.1.0
  - @cowprotocol/permit-utils@4.1.0
  - @cowprotocol/tokens@4.1.0
  - @cowprotocol/types@5.1.0
  - @cowprotocol/ui@4.1.0
  - @cowprotocol/wallet@4.1.0
  - @cowprotocol/widget-lib@5.1.0
  - @cowprotocol/snackbars@2.3.27
  - @cowprotocol/iframe-transport@2.3.19
  - @cowprotocol/hook-dapp-lib@2.5.7

## [4.0.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.42.1...cowswap-v4.0.0) (2026-12-08)

### Major Changes

- feat(chains)!: remove Linea (#8753)

### Minor Changes

- feat: disable canonicalBatchSchedule query if isWaitForCowsEnabled is off (#8754)

- feat: make the deadline at least 15 minutes when wait and save is on for eth flow (#8755)

- feat: keep 2-columns visible on slightly narrower viewports (#8153)

- feat: add Robinhood to RWA chains (#8741)

- feat(widget): add Solana support for standalone (#8680)

- feat(wallet): switch between EVM and Solana without reconnecting (#8732)

- feat(solana): name the quote an on-chain order came from (#8719)

- feat: Get next canonical batch time from backend API (#8670)

- feat: Calculate savings from quote data when possible (#8737)

- feat(captcha): handle captcha/quote rate limiting (#8716)

- feat(captcha): show captcha modal outside of trade form (#8745)

- feat(sentry): tag order errors with orderUid, quoteId and appCode (#8743)

### Patch Changes

- fix(limit-orders): keep the estimated price of partially fillable orders exact (#8722)

- fix(price-chart): keep latest data visible on resize (#8727)

- fix(i18n): improve internationalization pt1 (#8757)

- fix: sync feature flags atom (#8758)

- fix(limit-orders): show the Solana account deposit (#8749)

- fix(sentry): drop wallet/LaunchDarkly/rejection noise and sample SSE transport errors (#8744)

- fix(rwa): widget unlock screens, open orders counter and navigation, hide widget toasts (#8711)

- fix(graffiti): opaque trade card and dark theme in light mode (#8742)

- fix(widget): show Close on the order submitted screen when the orders table is hidden (#8723)

- fix(captcha): prevent warnings by detecting when cf widget reloads itself (#8739)

- fix(rwa): small RWA UI fixes (#8740)

- fix: fix package versions after merge conflicts (#8762)

- fix(solana): sign versioned transactions so Trust Wallet can place orders (#8693)

- Updated dependencies []:
  - @cowprotocol/ui@4.0.0
  - @cowprotocol/common-const@4.0.0
  - @cowprotocol/common-hooks@4.0.0
  - @cowprotocol/common-utils@4.0.0
  - @cowprotocol/wallet@4.0.0
  - @cowprotocol/widget-lib@5.0.0
  - @cowprotocol/balances-and-allowances@4.0.0
  - @cowprotocol/analytics@4.0.0
  - @cowprotocol/core@4.0.0
  - @cowprotocol/currency@2.0.0
  - @cowprotocol/ens@4.0.0
  - @cowprotocol/events@5.0.0
  - @cowprotocol/multicall@4.0.0
  - @cowprotocol/permit-utils@4.0.0
  - @cowprotocol/tokens@4.0.0
  - @cowprotocol/types@5.0.0
  - @cowprotocol/snackbars@2.3.26
  - @cowprotocol/iframe-transport@2.3.18
  - @cowprotocol/hook-dapp-lib@2.5.6

## [3.42.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.42.0...cowswap-v3.42.1) (2026-12-01)

### Patch Changes

- fix(sdk): bump sdk to latest (#8733)

- Updated dependencies []:
  - @cowprotocol/analytics@3.21.2
  - @cowprotocol/balances-and-allowances@3.22.1
  - @cowprotocol/common-const@3.26.1
  - @cowprotocol/common-hooks@3.23.1
  - @cowprotocol/common-utils@3.24.1
  - @cowprotocol/core@3.16.4
  - @cowprotocol/currency@1.11.1
  - @cowprotocol/ens@3.13.4
  - @cowprotocol/events@4.19.1
  - @cowprotocol/multicall@3.13.4
  - @cowprotocol/permit-utils@3.14.1
  - @cowprotocol/tokens@3.22.1
  - @cowprotocol/types@4.16.1
  - @cowprotocol/ui@3.26.2
  - @cowprotocol/wallet@3.23.4
  - @cowprotocol/widget-lib@4.18.1
  - @cowprotocol/snackbars@2.3.25
  - @cowprotocol/iframe-transport@2.3.17
  - @cowprotocol/hook-dapp-lib@2.5.5

## [3.42.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.41.0...cowswap-v3.42.0) (2026-11-30)

### Minor Changes

- feat(solana): return order rent when an order is cancelled (#8692)

- feat(sounds): play a moo with a fart when buying Fartcoin (#8698)

- feat: use milk glass animation/countdown for Wait & Save too (#8667)

- feat: include captcha into all BFF requests (#8673)

- feat(widget): add priority tokens setting to the widget (#8687)

### Patch Changes

- fix(captcha): run the captcha on every page and keep retrying after errors (#8713)

- fix: remove execute() captcha instruction that is a noop and throws a warning

- fix(graffiti): resolve open wall issues (#8702)

- fix: bump react0turnstile to 1.6.3 to fix some warnings

- fix: lowercase locales to make cloudflare turnstile happy

- fix(bridge): derive Min. to deposit USD from the deposit amount (#8506)

- fix(solana): stop double-counting the quote fee in order amounts (#8728)

- Updated dependencies []:
  - @cowprotocol/balances-and-allowances@3.22.0
  - @cowprotocol/common-hooks@3.23.0
  - @cowprotocol/common-utils@3.24.0
  - @cowprotocol/tokens@3.22.0
  - @cowprotocol/widget-lib@4.18.0
  - @cowprotocol/analytics@3.21.1
  - @cowprotocol/snackbars@2.3.24
  - @cowprotocol/ui@3.26.1
  - @cowprotocol/wallet@3.23.3
  - @cowprotocol/core@3.16.3
  - @cowprotocol/ens@3.13.3
  - @cowprotocol/multicall@3.13.3

## [3.41.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.40.0...cowswap-v3.41.0) (2026-11-25)

### Minor Changes

- feat: extend cookie consent to CoW Swap, Explorer and RWA (#8555)

- feat(widget): add priority tokens setting to the widget (#8687)

- feat(theme): add Vice sunset theme behind a feature flag (#8678)

- feat(solana): set the compute budget on sponsored creation transactions (#8615)

- feat(solana): return order rent when an order is cancelled (#8692)

### Patch Changes

- fix(solana): remove breakpoint mention from graffiti page (#8704)

- fix: fix take profit shortcuts when price data is still loading (#8593)

- fix(rwa): hide RWA menu item on Solana (#8679)

- fix(orders-table): skip price difference for prices from different markets (#8656)

- fix(rwa): apply geo restrictions to all RWA tokens via BFF (#8636)

- fix(rwa): do not reset widget on theme change (#8681)

- fix(rwa): medium bugs of the RWA UI backlog (#8661)

- fix(rwa): show market hours in the user's local time zone (#8685)

- fix(bridge): prevent stale bridge slippage (#8701)

- fix(cowswap): resolve solver names regardless of the CMS active flag (#8657)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.23.2
  - @cowprotocol/common-hooks@3.22.2
  - @cowprotocol/analytics@3.21.0
  - @cowprotocol/tokens@3.21.0
  - @cowprotocol/widget-lib@4.17.0
  - @cowprotocol/assets@2.14.0
  - @cowprotocol/common-const@3.26.0
  - @cowprotocol/ui@3.26.0
  - @cowprotocol/balances-and-allowances@3.21.0
  - @cowprotocol/core@3.16.2
  - @cowprotocol/wallet@3.23.2
  - @cowprotocol/ens@3.13.2
  - @cowprotocol/snackbars@2.3.23
  - @cowprotocol/multicall@3.13.2

## [3.40.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.39.0...cowswap-v3.40.0) (2026-11-19)

### Minor Changes

- feat(theme): cherry pick #8678 (vice theme)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.13.0
  - @cowprotocol/common-const@3.25.0
  - @cowprotocol/ui@3.25.0
  - @cowprotocol/wallet@3.23.1
  - @cowprotocol/analytics@3.20.1
  - @cowprotocol/balances-and-allowances@3.20.1
  - @cowprotocol/common-hooks@3.22.1
  - @cowprotocol/common-utils@3.23.1
  - @cowprotocol/core@3.16.1
  - @cowprotocol/ens@3.13.1
  - @cowprotocol/multicall@3.13.1
  - @cowprotocol/tokens@3.20.1
  - @cowprotocol/snackbars@2.3.22

## [3.39.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.38.3...cowswap-v3.39.0) (2026-11-18)

### Minor Changes

- feat(rwa): limit RWA buy networks to the asset's chains (#8605)

- feat(limit-orders): warn that long-lived orders can fill when funds return (#8571)

- feat: update SDK versions with updated near token lists (#8660)

- feat(graffiti): collaborative graffiti wall (consolidated) (#8560)

- feat(solana): support custom recipients (#8592)

### Patch Changes

- fix(affiliate): treat deprecated chains as unsupported (#8553)

- fix(trade): don't reuse a quote across order types (#8550)

- fix(solana): derive limit order token accounts with the mint's token program (#8659)

- fix(header): keep the selected network when clicking the logo (#8614)

- fix: disable wait and save for bridge orders (#8578)

- fix(progress-bar): show a generic icon for unidentified solvers (#8537)

- fix(trade): show network costs gas suffix only when gas is paid (#8570)

- fix: simple fix to avoid Wait and Save collisions (#8589)

- Updated dependencies []:
  - @cowprotocol/widget-lib@4.16.0
  - @cowprotocol/analytics@3.20.0
  - @cowprotocol/balances-and-allowances@3.20.0
  - @cowprotocol/common-const@3.24.0
  - @cowprotocol/common-hooks@3.22.0
  - @cowprotocol/common-utils@3.23.0
  - @cowprotocol/core@3.16.0
  - @cowprotocol/currency@1.11.0
  - @cowprotocol/ens@3.13.0
  - @cowprotocol/events@4.19.0
  - @cowprotocol/multicall@3.13.0
  - @cowprotocol/permit-utils@3.14.0
  - @cowprotocol/tokens@3.20.0
  - @cowprotocol/types@4.16.0
  - @cowprotocol/ui@3.24.0
  - @cowprotocol/wallet@3.23.0
  - @cowprotocol/assets@2.12.0
  - @cowprotocol/snackbars@2.3.21
  - @cowprotocol/iframe-transport@2.3.16
  - @cowprotocol/hook-dapp-lib@2.5.4

## [3.38.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.38.2...cowswap-v3.38.3) (2026-11-16)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.23.0
  - @cowprotocol/analytics@3.19.2
  - @cowprotocol/balances-and-allowances@3.19.5
  - @cowprotocol/common-hooks@3.21.1
  - @cowprotocol/common-utils@3.22.4
  - @cowprotocol/core@3.15.4
  - @cowprotocol/ens@3.12.4
  - @cowprotocol/multicall@3.12.5
  - @cowprotocol/tokens@3.19.4
  - @cowprotocol/ui@3.23.2
  - @cowprotocol/wallet@3.22.2
  - @cowprotocol/snackbars@2.3.20

## [3.38.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.38.1...cowswap-v3.38.2) (2026-11-14)

### Patch Changes

- fix(graffiti): make the confirm button and the draggable frame obvious (#8641)

- fix(graffiti): make the confirm button and the draggable frame obvious (#8641)

## [3.38.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.38.0...cowswap-v3.38.1) (2026-11-14)

### Patch Changes

- fix(graffiti): give SEE YOUR MASTERPIECE something to do without fullscreen

- fix(graffiti): make the wall's edge visible

- fix(graffiti): make the area outside the plot read as dimmed

- fix(graffiti): stop the claim field zooming the wall on mobile

- fix(graffiti): ask before cancel throws a drawing away

## [3.38.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.37.0...cowswap-v3.38.0) (2026-11-13)

### Minor Changes

- feat(graffiti): treat staging.swap.cow.fi as a production host (#8637)

### Patch Changes

- fix(graffiti): bind a burn to the cells it paid for

- fix(header): keep the selected network when clicking the logo (#8638)

- Updated dependencies []:
  - @cowprotocol/ui@3.23.1
  - @cowprotocol/snackbars@2.3.19
  - @cowprotocol/tokens@3.19.3
  - @cowprotocol/wallet@3.22.1
  - @cowprotocol/balances-and-allowances@3.19.4
  - @cowprotocol/multicall@3.12.4

## [3.37.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.36.1...cowswap-v3.37.0) (2026-11-13)

### Minor Changes

- feat(graffiti): collaborative graffiti wall (consolidated) (#8560)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.11.0
  - @cowprotocol/common-const@3.22.0
  - @cowprotocol/common-hooks@3.21.0
  - @cowprotocol/ui@3.23.0
  - @cowprotocol/wallet@3.22.0
  - @cowprotocol/analytics@3.19.1
  - @cowprotocol/balances-and-allowances@3.19.3
  - @cowprotocol/common-utils@3.22.3
  - @cowprotocol/core@3.15.3
  - @cowprotocol/ens@3.12.3
  - @cowprotocol/multicall@3.12.3
  - @cowprotocol/tokens@3.19.2
  - @cowprotocol/snackbars@2.3.18

## [3.36.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.36.0...cowswap-v3.36.1) (2026-11-13)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/analytics@3.19.0
  - @cowprotocol/assets@2.10.0
  - @cowprotocol/common-const@3.21.0
  - @cowprotocol/ui@3.22.0
  - @cowprotocol/wallet@3.21.2
  - @cowprotocol/balances-and-allowances@3.19.2
  - @cowprotocol/common-hooks@3.20.1
  - @cowprotocol/common-utils@3.22.2
  - @cowprotocol/core@3.15.2
  - @cowprotocol/ens@3.12.2
  - @cowprotocol/multicall@3.12.2
  - @cowprotocol/tokens@3.19.1
  - @cowprotocol/snackbars@2.3.17

## [3.36.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.35.0...cowswap-v3.36.0) (2026-11-11)

### Minor Changes

- feat(solana): add an isSolanaPublicLaunched flag that lifts the alpha restrictions (#8556)

- feat(tokens): list RWA tokens in restricted regions and block only the trade (#8574)

- feat(solana): explain an unconfigured SquadsX wallet on the order-not-placed screen (#8577)

- feat: take profit (#8460)

### Patch Changes

- fix(swap): check the wrap/unwrap balance against the input amount, not a stale swap quote (#8559)

- fix(solana): support trading from multisig vaults (#8449)

- fix(limit-orders): reset chart price picker when the chart is not open (#8545)

- fix(tokens): allow token imports regardless of location restrictions (#8585)

- fix(wallet): patch reown solana adapter to use Ledger (#8442)

- fix(trade): do not round protocol fee amount to zero (#8531)

- fix(widget): keep widget tokens when only the chain changes (#8530)

- fix(tokens): use Solana volume ranks in the selector (#8523)

- Updated dependencies []:
  - @cowprotocol/balances-and-allowances@3.19.1
  - @cowprotocol/common-hooks@3.20.0
  - @cowprotocol/wallet@3.21.1
  - @cowprotocol/tokens@3.19.0
  - @cowprotocol/analytics@3.18.0
  - @cowprotocol/common-const@3.20.0
  - @cowprotocol/types@4.15.1
  - @cowprotocol/widget-lib@4.15.0
  - @cowprotocol/snackbars@2.3.16
  - @cowprotocol/ui@3.21.1
  - @cowprotocol/multicall@3.12.1
  - @cowprotocol/common-utils@3.22.1
  - @cowprotocol/core@3.15.1
  - @cowprotocol/ens@3.12.1
  - @cowprotocol/events@4.18.1
  - @cowprotocol/iframe-transport@2.3.15
  - @cowprotocol/hook-dapp-lib@2.5.3
  - @cowprotocol/permit-utils@3.13.1

## [3.35.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.34.0...cowswap-v3.35.0) (2026-11-10)

### Minor Changes

- feat(solana): report order submission failures under one sentry scope (#8525)

- feat(networks): networks update (#8456)

- feat(rwa): filter widget token selectors to the asset tokens (#8491)

- feat: log price impact confirmation to Sentry (#8552)

- feat(rwa): standardize header and footer with CoW product links (#8516)

- feat(solana): pass appData to quote (#8509)

- feat(rwa): follow the CoW Swap mobile layout and breakpoints (#8517)

- feat(rwa): apply production design (#8503)

- feat: Wait & save cow detection from solver competition (#8484)

### Patch Changes

- fix(trade): place self-paid solana orders for wallets that reject a foreign fee payer

- fix(solana): improve quote fetching (#8500)

- fix(wallet): clear the app signer when the connection has no evm account

- fix: Fix charts range initialisation (#8554)

- fix(wallet): survive a walletconnect session with no evm account

- fix(solana): use SDK for quote costs breakdown (#8522)

- fix(swap): check the wrap/unwrap balance against the input amount, not a stale swap quote (#8559)

- fix(tokens): use Solana volume ranks in the selector (#8523)

- fix(wallet): display custom message for rpc internal error (#8515)

- fix(charts): remember visibility per trading mode and default Swap to off (#8455)

- fix: adjust modal height (#8482)

- fix(limit-orders): hide chart price picker when price chart flag is off (#8541)

- Updated dependencies []:
  - @cowprotocol/wallet@3.21.0
  - @cowprotocol/balances-and-allowances@3.19.0
  - @cowprotocol/common-utils@3.22.0
  - @cowprotocol/core@3.15.0
  - @cowprotocol/tokens@3.18.0
  - @cowprotocol/analytics@3.17.0
  - @cowprotocol/common-const@3.19.0
  - @cowprotocol/common-hooks@3.19.0
  - @cowprotocol/currency@1.10.0
  - @cowprotocol/ens@3.12.0
  - @cowprotocol/events@4.18.0
  - @cowprotocol/multicall@3.12.0
  - @cowprotocol/permit-utils@3.13.0
  - @cowprotocol/types@4.15.0
  - @cowprotocol/ui@3.21.0
  - @cowprotocol/widget-lib@4.14.0
  - @cowprotocol/wallet-provider@2.3.0
  - @cowprotocol/assets@2.9.0
  - @cowprotocol/snackbars@2.3.15
  - @cowprotocol/iframe-transport@2.3.14
  - @cowprotocol/hook-dapp-lib@2.5.2

## [3.34.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.33.2...cowswap-v3.34.0) (2026-11-05)

### Minor Changes

- feat: Wait for cows UI bits & new confirmation (#8443)

- feat: Wait & save widget toggle (#8473)

- feat: price chart annotations & limit picker (#8358)

- feat: Wait & save cow detection from solver competition (#8484)

- feat(solana): integrate appData api (#8467)

- feat(widget): hide eth flow classic banner with hideWrapBanner (#8461)

- feat: add isAlphaNetworksOptionVisible flag (#8477)

- feat: last-mile check for restricted addresses in orders and transactions (#8451)

### Patch Changes

- fix(progress-bar): give solver logos an edge and drop the Gnosis fallback (#8524)

- fix: replace Accordion with Expandable, fix React crash (#8475)

- fix(account): add bottom padding to unsupported network message (#8499)

- fix(limit-orders): pre-launch fixes for invert percentage, chart on chain switch, long market price (#8508)

- fix(widget): close modals on unmount (#8463)

- fix(limit-orders): do not sign orders with an expired custom deadline (#8394)

- fix(performance): wake countdowns once per displayed second (#8448)

- fix(solana): show quote costs and the price before them (#8452)

- fix: share the result shown on the swap success screen (#8518)

- fix(charts): remember visibility per trading mode and default Swap to off (#8455)

- fix(solana): take the quote's feeAmount when it reports one (#8520)

- fix(menu): remove "New" badges from Affiliate and My Rewards (#8497)

- fix(price-chart): do not unsubscribe from a removed TradingView widget

- fix(solana): account for quote costs in the estimated fill price (#8480)

- fix(widget): display widget provider error in the UI (#8462)

- fix(performance): remove render hotspots in token search, route matching and Solana balances (#8450)

- Updated dependencies []:
  - @cowprotocol/assets@2.8.0
  - @cowprotocol/ui@3.20.0
  - @cowprotocol/widget-lib@4.13.0
  - @cowprotocol/common-hooks@3.18.0
  - @cowprotocol/wallet@3.20.0
  - @cowprotocol/analytics@3.16.4
  - @cowprotocol/balances-and-allowances@3.18.5
  - @cowprotocol/common-const@3.18.0
  - @cowprotocol/common-utils@3.21.2
  - @cowprotocol/core@3.14.3
  - @cowprotocol/currency@1.9.2
  - @cowprotocol/ens@3.11.4
  - @cowprotocol/events@4.17.2
  - @cowprotocol/multicall@3.11.5
  - @cowprotocol/permit-utils@3.12.1
  - @cowprotocol/tokens@3.17.3
  - @cowprotocol/types@4.14.2
  - @cowprotocol/snackbars@2.3.14
  - @cowprotocol/iframe-transport@2.3.13
  - @cowprotocol/hook-dapp-lib@2.5.1

## [3.33.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.33.1...cowswap-v3.33.2) (2026-11-02)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/core@3.14.2
  - @cowprotocol/tokens@3.17.2
  - @cowprotocol/balances-and-allowances@3.18.4
  - @cowprotocol/ui@3.19.2
  - @cowprotocol/wallet@3.19.2
  - @cowprotocol/snackbars@2.3.13
  - @cowprotocol/multicall@3.11.4

## [3.33.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.33.0...cowswap-v3.33.1) (2026-10-28)

### Patch Changes

- fix(solana): gate appData integration behind isSolanaAppDataEnabled (#8493)

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.1
  - @cowprotocol/common-hooks@3.17.1
  - @cowprotocol/analytics@3.16.3
  - @cowprotocol/balances-and-allowances@3.18.3
  - @cowprotocol/common-utils@3.21.1
  - @cowprotocol/core@3.14.1
  - @cowprotocol/ens@3.11.3
  - @cowprotocol/multicall@3.11.3
  - @cowprotocol/tokens@3.17.1
  - @cowprotocol/ui@3.19.1
  - @cowprotocol/wallet@3.19.1
  - @cowprotocol/snackbars@2.3.12

## [3.33.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.32.1...cowswap-v3.33.0) (2026-10-28)

### Minor Changes

- feat: use gas limit = estimation + margin in eoa twap (#8388)

- feat: advanced price chart (#8317)

- feat: bump all gas limits 2x for Glamsterdam (#8389)

- feat(solana): integrate appData api (#8467)

- feat: show approval amount in twap stepper (#8413)

- feat(limit): add price percentage shortcuts (#8412)

- feat(widget): hide eth flow classic banner with hideWrapBanner

- feat(rwa): serve RWA under /rwa in CoW Swap and share wallet connection (#8432)

- feat: wait for cows alpha (#8393)

- feat: replace deprecated hooks with atoms for wallet/safe (#8307)

- feat: add isAlphaNetworksOptionVisible flag (#8477)

- feat: simple price chart (#8305)

### Patch Changes

- fix(performance): reduce memory consumption on pending orders update (#8381)

- fix(swap): show Wrap SOL and Swap button when selling native SOL (#8411)

- fix(trade): do not show price impact loading for wrap/unwrap (#8410)

- fix: reown connection restoration (#8440)

- fix(e2e): fix CS-136, CS-61 and CS-62 failures (#8406)

- fix(e2e): stabilize CS-59 and CS-60 token selection (#8426)

- fix(progress-bar): hide TWAP tip on Solana and stop clipping benefit text (#8439)

- fix(limit): recreate expired orders with unfilled amounts (#8392)

- fix(solana): stop showing pending on-chain orders as unfillable (#8409)

- fix(trade): align TWAP not-supported tooltip on tablet/mobile (#8417)

- fix(balances): stop sending ipfs token lists to the balances watcher (#8441)

- fix(widget): close modals on unmount

- fix(progress-bar): hide zero amounts until order execution data arrives (#8436)

- fix(solana): fund the wSOL sell account from the order owner (#8483)

- fix(e2e): make swap confirmation more stable (#8419)

- fix(widget): display widget provider error in the UI

- fix(solana): fail a creating order the order book never indexed (#8447)

- Updated dependencies []:
  - @cowprotocol/tokens@3.17.0
  - @cowprotocol/hook-dapp-lib@2.5.0
  - @cowprotocol/permit-utils@3.12.0
  - @cowprotocol/common-const@3.17.0
  - @cowprotocol/wallet@3.19.0
  - @cowprotocol/widget-lib@4.12.0
  - @cowprotocol/core@3.14.0
  - @cowprotocol/balances-and-allowances@3.18.2
  - @cowprotocol/common-utils@3.21.0
  - @cowprotocol/common-hooks@3.17.0
  - @cowprotocol/ui@3.19.0
  - @cowprotocol/analytics@3.16.2
  - @cowprotocol/ens@3.11.2
  - @cowprotocol/multicall@3.11.2
  - @cowprotocol/snackbars@2.3.11

## [3.32.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.32.0...cowswap-v3.32.1) (2026-10-27)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8474)

- Updated dependencies []:
  - @cowprotocol/analytics@3.16.1
  - @cowprotocol/balances-and-allowances@3.18.1
  - @cowprotocol/common-const@3.16.1
  - @cowprotocol/common-hooks@3.16.1
  - @cowprotocol/common-utils@3.20.1
  - @cowprotocol/core@3.13.1
  - @cowprotocol/currency@1.9.1
  - @cowprotocol/ens@3.11.1
  - @cowprotocol/events@4.17.1
  - @cowprotocol/multicall@3.11.1
  - @cowprotocol/permit-utils@3.11.1
  - @cowprotocol/tokens@3.16.1
  - @cowprotocol/types@4.14.1
  - @cowprotocol/ui@3.18.1
  - @cowprotocol/wallet@3.18.1
  - @cowprotocol/widget-lib@4.11.1
  - @cowprotocol/snackbars@2.3.10
  - @cowprotocol/iframe-transport@2.3.12
  - @cowprotocol/hook-dapp-lib@2.4.1

## [3.32.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.31.2...cowswap-v3.32.0) (2026-10-21)

### Minor Changes

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat(solana): disable Solana in widget (#8372)

- feat(solana): explain token-2022 transfer fee (#8423)

- feat: wait for cows + compact approval form changes (#8376)

- feat: add FF to disable ata creation instruction (#8422)

### Patch Changes

- fix(orderProgressBar): update CoW Swap benefit messages (#8385)

- fix(solana): do not display trade limit when wallet not connected (#8380)

- fix(solana): handle stuck self-paid created orders (#8374)

- fix(e2e): fix failed tests (#8355)

- fix: fix slippage styling (#8428)

- fix(solana): hide the TWAP suggestion where TWAP is unavailable (#8421)

- fix: improve near bridge quote error (#8383)

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.0
  - @cowprotocol/analytics@3.16.0
  - @cowprotocol/balances-and-allowances@3.18.0
  - @cowprotocol/common-hooks@3.16.0
  - @cowprotocol/common-utils@3.20.0
  - @cowprotocol/core@3.13.0
  - @cowprotocol/currency@1.9.0
  - @cowprotocol/ens@3.11.0
  - @cowprotocol/events@4.17.0
  - @cowprotocol/multicall@3.11.0
  - @cowprotocol/permit-utils@3.11.0
  - @cowprotocol/tokens@3.16.0
  - @cowprotocol/types@4.14.0
  - @cowprotocol/ui@3.18.0
  - @cowprotocol/wallet@3.18.0
  - @cowprotocol/widget-lib@4.11.0
  - @cowprotocol/hook-dapp-lib@2.4.0
  - @cowprotocol/snackbars@2.3.9
  - @cowprotocol/iframe-transport@2.3.11

## [3.31.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.31.1...cowswap-v3.31.2) (2026-10-20)

### Patch Changes

- fix: fix Viem Adapter instance (#8433)

## [3.31.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.31.0...cowswap-v3.31.1) (2026-10-15)

### Patch Changes

- fix(solana): hide the FREE fee label for non-sponsored orders (#8395)

## [3.31.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.30.0...cowswap-v3.31.0) (2026-10-14)

### Minor Changes

- feat(solana): disable trading with unknown sell USD value (#8368)

- feat(solana): display settlement program version (#8350)

- feat(solana): use different token list for rwa + renaming sol lists (#8340)

- feat: disable unlimited approval for solana (#8379)

- feat: disable sol limit orders (#8377)

- feat: bump sdk + support tokens 2022 (#8315)

- feat(twap): Migrate TWAP calls to latest SDK versions (#8342)

- feat(twap): trigger NPS surveys for TWAP orders (#8314)

- feat(solana): add setting to toggle alpha chains (#8364)

- feat: add trade limits and alpha label (#8331)

- feat: use the new dialog/drawer for custom deadline and duration (#8165)

- feat: rename some genericly-named files (#8362)

- feat(cowswap): remove LIMIT and TWAP fees (#8319)

- feat: always use max permit for DAI-like in TWAP for EOA, not approvals (#8337)

- feat: add a slot in the widget for the captcha (#8324)

- feat: rename ModalHeader to Modal.Header (#8361)

- feat(twap): show min receive on EOA TWAP confirmation (#8320)

- feat: replace CenterDots with ThreeDots component (#8343)

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat: remove mentions of price protection and update copy accordingly (#8302)

- feat(solana): support WalletConnect connections (#8359)

- feat(solana): disable Solana in widget (#8372)

- feat: redesign expired blockhash screen + error from wallet screen (#8341)

- feat: add tx deadline screen & handle deadline exceeded case (#8246)

- feat: solana settlement 0.5 (#8345)

- feat(solana): hide solana wallet connection when alpha networks is off (#8367)

### Patch Changes

- fix(limit-orders): page crash (#8333)

- fix(permit): show partial approval amount in permit modal (#8280)

- fix(solana): remove recipient from URL when custom recipient is disabled (#8387)

- fix(trade): remove price impact flickering (#8327)

- fix(solana): do not flip back to evm (#8344)

- fix(solana): attach order intent when cancelling a not-yet-created order (#8301)

- fix(trade-quote): don't block quoting on a stale unsupported-token error (#8322)

- fix(solana): do not load cross-chain balances (#8349)

- fix: disable solana custom recipient (#8382)

- fix(solana): use timer for signing deadline instead of rpc calls (#8323)

- fix(solana): hide total surplus (#8348)

- fix: align cow-sdk versions (#8353)

- fix(solana): allow importing SPL and Token2022 tokens by address (#8338)

- fix(solana): support expired order (#8298)

- fix(orders-table): show Unfillable tab for Solana orders (#8363)

- fix(eth-flow): align transaction cards and status in wrap/approve modal (#8312)

- fix(affiliate): hide referral code on Solana and show unsupported state on rewards pages (#8365)

- fix(solana): hide hooks tab while on Solana (#8334)

- fix(solana): send funds to custom recipient (#8351)

- fix(twap): close EOA TWAP success modal when the order is finalized (#8276)

- fix: fix token reset label (#8330)

- fix(orders-table): show Unfillable tab in TWAPs for EOA table (#8277)

- fix(solana): do not mention gas spikes (#8325)

- fix(solana): import custom tokens from orders (#8356)

- fix(account-proxy): keep recover funds signing steps in sync with the wallet (#8346)

- fix: create fee calculator for sol instructions to predict lack of so… (#8224)

- fix(account-proxy): set page title on account proxy pages (#8310)

- fix(solana): ignore recipient from URL when disabled (#8384)

- Updated dependencies []:
  - @cowprotocol/common-const@3.15.0
  - @cowprotocol/core@3.12.0
  - @cowprotocol/tokens@3.15.0
  - @cowprotocol/analytics@3.15.0
  - @cowprotocol/balances-and-allowances@3.17.0
  - @cowprotocol/common-hooks@3.15.0
  - @cowprotocol/common-utils@3.19.0
  - @cowprotocol/currency@1.8.0
  - @cowprotocol/ens@3.10.0
  - @cowprotocol/events@4.16.0
  - @cowprotocol/multicall@3.10.0
  - @cowprotocol/permit-utils@3.10.0
  - @cowprotocol/types@4.13.0
  - @cowprotocol/ui@3.17.0
  - @cowprotocol/wallet@3.17.0
  - @cowprotocol/widget-lib@4.10.0
  - @cowprotocol/snackbars@2.3.8
  - @cowprotocol/iframe-transport@2.3.10
  - @cowprotocol/hook-dapp-lib@2.3.2

## [3.30.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.29.2...cowswap-v3.30.0) (2026-10-06)

### Minor Changes

- feat: highlight new order row and smart filter clearing (#8205)

- feat(solana): support limit orders (#8208)

- feat(solana): add sponsored orders (#8200)

- feat(solana): migration to v0.4 (#8188)

- feat(solana): use cow quote API and suggested slippage (#8195)

- feat(solana): support buy native sol orders (#8279)

- feat(token-lists): remove curated token lists (#8261)

- feat(solana): disable twap for sol (#8283)

- feat(solana): create receiver ATA account (#8175)

- feat(solana): support order cancellation (#8232)

- feat: bump sdk + rename transaction -> partiallySignedTx (#8267)

### Patch Changes

- fix: prevent recipient length related crash (#8258)

- fix(solana): hide tg subscription (#8247)

- fix(tokens): empty state instead of loader when no favorite tokens (#8189)

- fix(i18n): fix translation grammar (Russian) (#8237)

- fix(solana): set appData to order (#8178)

- fix(bridge): use latest 2.1.0 cowshed (#8300)

- fix(twap): stop regenerating cached order parts (#8238)

- fix: hide hiring bubble if no jobs (#8255)

- fix(trade): freeze the high-fee warning percentage while confirming (#8146)

- fix: show ENS recipient tooltip only for ENS names (#8181)

- fix(safe): fix nested Safe via WC behaviour (#8271)

- fix(solana): proxy-of crash with sol account (#8282)

- fix(order-progress): preserve solver ranking when deduplicating competition entries (#7901)

- fix(referral): rename rewards code to referral code (#8230)

- fix(twap): match signing button loading text font to confirm button (#8222)

- fix: cancellation modal spamming (#8289)

- fix(twap): don't show stale per-part amounts on quote error (#8233)

- fix(solana): add solana native token icon (#8262)

- fix(price-impact): restore text on Confirm Price Impact modal (#8204)

- fix(tokens): remove RWA token lists for US users (#8299)

- fix(solana): handle unfillable order issue for sponsored txs (#8275)

- Updated dependencies []:
  - @cowprotocol/tokens@3.14.0
  - @cowprotocol/ui@3.16.0
  - @cowprotocol/common-const@3.14.0
  - @cowprotocol/analytics@3.14.0
  - @cowprotocol/balances-and-allowances@3.16.0
  - @cowprotocol/common-hooks@3.14.0
  - @cowprotocol/common-utils@3.18.0
  - @cowprotocol/core@3.11.0
  - @cowprotocol/currency@1.7.0
  - @cowprotocol/ens@3.9.0
  - @cowprotocol/events@4.15.0
  - @cowprotocol/multicall@3.9.0
  - @cowprotocol/permit-utils@3.9.0
  - @cowprotocol/types@4.12.0
  - @cowprotocol/wallet@3.16.0
  - @cowprotocol/widget-lib@4.9.0
  - @cowprotocol/snackbars@2.3.7
  - @cowprotocol/iframe-transport@2.3.9
  - @cowprotocol/hook-dapp-lib@2.3.1

## [3.29.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.29.1...cowswap-v3.29.2) (2026-09-30)

### Patch Changes

- fix(twap): hide approval options when poller allowance covers trade (#8266)

## [3.29.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.29.0...cowswap-v3.29.1) (2026-09-30)

### Patch Changes

- fix: wrong proxy address in swap confirmation screen (#8260)

## [3.29.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.28.0...cowswap-v3.29.0) (2026-09-29)

### Minor Changes

- feat: update TWAP for EOA quoting to include poll funds gas cost (#8216)

- feat: clarify price impact field on TWAPs (#8234)

- feat: better swap vs twap suggestions (#8227)

- feat: use latest CoW Shed SDK (#8229)

- feat: add isEoaTwap to analytics event for order cancellation (#8212)

### Patch Changes

- fix: twap history for base smart account (#8213)

- fix: fix captcha missing from twap (#8242)

- fix: disallow twap for safe imported in rabby (#8250)

- fix: update SmallPriceProtectionWarning (#8241)

- fix: sanitize widget palette (#8228)

- Updated dependencies []:
  - @cowprotocol/wallet@3.15.0
  - @cowprotocol/ui@3.15.0
  - @cowprotocol/analytics@3.13.0
  - @cowprotocol/events@4.14.0
  - @cowprotocol/balances-and-allowances@3.15.1
  - @cowprotocol/multicall@3.8.1
  - @cowprotocol/snackbars@2.3.6
  - @cowprotocol/tokens@3.13.1
  - @cowprotocol/widget-lib@4.8.1

## [3.28.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.27.0...cowswap-v3.28.0) (2026-09-23)

### Minor Changes

- feat: one-signature EOA TWAP flow (#8162)

- feat: confirm leaving TWAP flow (#8154)

- feat: 1 sig flow for first time twap creation (#8185)

- feat: remove TWAP proxy label (#8202)

- feat: show twaps in explorer (#8129)

- feat: cancel a single twap part (#8184)

- feat(solana): apply user slippage from settings (#8164)

- feat: update TWAP SC addresses for all chains (#8152)

- feat: lower TWAP limits on dev envs (#8169)

- feat: add new prop for TWAP for EOA analytics (#8201)

- feat: optimistic allowance on eoa twap (#8203)

- feat: add 4-minute total duration for easier 2-part testing (#8171)

- feat: add TWAP confirmation box (#8120)

- feat: cancel twap with 1 signature (#8177)

### Patch Changes

- fix(common-utils): forward original arguments in debounce (#7920)

- fix(orders): link to the CoW explorer once an ETH-flow order is created (#8160)

- fix(i18n): pluralization (#8116)

- fix: move to open tab automatically and single button in success screen (#8199)

- fix: Clear the TWAP confirmation screen automatically in some scenarios (#8191)

- fix: revert in twap (#8174)

- fix(swap): include slippage in Swap balance validation (#8128)

- fix: show explorer link on solana notifications popups (#8135)

- fix(solana): fix quote owner parameter (#8168)

- fix(swap): include network costs in the Swap balance check for sell orders (#8207)

- fix: fix missing fill and market prices in eoa twap (#8193)

- fix(solana): adjust balancesloading state in token selector (#8167)

- fix: check affeced orders against poller for EOA TWAP (#8196)

- fix(swap): read the native balance when confirming a native sell (#8156)

- fix: order filled by 99.99 (#8155)

- fix(notifications): note TWAP for EOA in the unsupported orders copy (#8194)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.17.0
  - @cowprotocol/ui@3.14.0
  - @cowprotocol/widget-lib@4.8.0
  - @cowprotocol/common-const@3.13.0
  - @cowprotocol/common-hooks@3.13.0
  - @cowprotocol/analytics@3.12.0
  - @cowprotocol/balances-and-allowances@3.15.0
  - @cowprotocol/core@3.10.0
  - @cowprotocol/currency@1.6.0
  - @cowprotocol/ens@3.8.0
  - @cowprotocol/events@4.13.0
  - @cowprotocol/hook-dapp-lib@2.3.0
  - @cowprotocol/multicall@3.8.0
  - @cowprotocol/permit-utils@3.8.0
  - @cowprotocol/tokens@3.13.0
  - @cowprotocol/types@4.11.0
  - @cowprotocol/wallet@3.14.0
  - @cowprotocol/cowswap-abis@4.3.0
  - @cowprotocol/snackbars@2.3.5
  - @cowprotocol/iframe-transport@2.3.8

## [3.27.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.26.1...cowswap-v3.27.0) (2026-09-15)

### Minor Changes

- feat: honor partial/unlimited approval form fields in TWAP placement (#8110)

- feat(solana): display order progress bar (#8108)

- feat: implement tx bunling with order creation (#8112)

- feat(solana): process order fulfillment (#8127)

- feat: TWAP for EOA v2 SC integration (#8091)

- feat: fetch twap deltas (#8109)

- feat: show eoa twap funding warnings (#8104)

- feat: show scheduled parts in eoa twap (#8119)

- feat(solana): bind feature flag from LD (#8117)

### Patch Changes

- fix: table blinking on twap part updates (#8138)

- fix: fix creation time in twap table (#8136)

- fix: hide checkboxes and cancel form recipient in twap (#8148)

- fix(solana): provide order ttl deadline from the settings (#8142)

- fix: show twap part as cancelling (#8137)

- fix(cowswap): fall back when permit execution reverts (#8033)

- Updated dependencies []:
  - @cowprotocol/balances-and-allowances@3.14.0
  - @cowprotocol/common-utils@3.16.0
  - @cowprotocol/cowswap-abis@4.2.0
  - @cowprotocol/common-const@3.12.0
  - @cowprotocol/common-hooks@3.12.0
  - @cowprotocol/permit-utils@3.7.1
  - @cowprotocol/analytics@3.11.2
  - @cowprotocol/core@3.9.2
  - @cowprotocol/ens@3.7.2
  - @cowprotocol/tokens@3.12.2
  - @cowprotocol/ui@3.13.2
  - @cowprotocol/wallet@3.13.2
  - @cowprotocol/multicall@3.7.2
  - @cowprotocol/snackbars@2.3.4

## [3.26.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.26.0...cowswap-v3.26.1) (2026-09-11)

### Patch Changes

- fix(trade): freeze confirm-modal amounts once the user clicks confirm (#8133)

- fix: properly prevent solana recipient addresses on evm (#8139)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.15.1
  - @cowprotocol/analytics@3.11.1
  - @cowprotocol/balances-and-allowances@3.13.1
  - @cowprotocol/common-hooks@3.11.1
  - @cowprotocol/core@3.9.1
  - @cowprotocol/ens@3.7.1
  - @cowprotocol/tokens@3.12.1
  - @cowprotocol/ui@3.13.1
  - @cowprotocol/wallet@3.13.1
  - @cowprotocol/snackbars@2.3.3
  - @cowprotocol/multicall@3.7.1

## [3.26.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.25.1...cowswap-v3.26.0) (2026-09-09)

### Minor Changes

- feat(solana): add bundle flow for future sol-native flow (#7984)

- feat: fix inconsistent font weight constants (#8050)

- feat(solana): fetch quote from Jupiter (#8075)

- feat: allow cancellation of EOA TWAP (#8086)

- feat: update AGENTS.md to use new font mixins and constants (#8048)

- feat: remove Feixen mono, only used in the Recipient input (#8047)

- feat: use own indexer for twap (#8069)

- feat(quote): move to verified quotes (#8068)

- feat: add extra slots to EOA progress tracker (#8060)

### Patch Changes

- fix(solana): derive pda address from sdk from program id (#8103)

- fix(trade): keep trade state in sync with URL (#8071)

- fix: use prod cms for correlated tokens as well (#8124)

- fix: hide proxy page for solana connection (#8090)

- fix(trade): fix checkmark far from recipient address on narrow viewports (#8087)

- fix: adjust styles for TWAP EOA tracker order details expand button (#8055)

- fix(default-tokens): update Gnosis USDC to USDC.e (#8072)

- fix(wallet): show wallet icon for Base Account connections (#8080)

- fix(tokens): support solana address format (#8099)

- fix(twap): remove stray apostrophe in TWAP review part labels (#8079)

- fix: handle widgetCustomTokens parameter (#7999)

- Updated dependencies []:
  - @cowprotocol/assets@2.7.0
  - @cowprotocol/ui@3.13.0
  - @cowprotocol/tokens@3.12.0
  - @cowprotocol/wallet@3.13.0
  - @cowprotocol/permit-utils@3.7.0
  - @cowprotocol/analytics@3.11.0
  - @cowprotocol/balances-and-allowances@3.13.0
  - @cowprotocol/common-const@3.11.0
  - @cowprotocol/common-hooks@3.11.0
  - @cowprotocol/common-utils@3.15.0
  - @cowprotocol/core@3.9.0
  - @cowprotocol/currency@1.5.0
  - @cowprotocol/ens@3.7.0
  - @cowprotocol/events@4.12.0
  - @cowprotocol/multicall@3.7.0
  - @cowprotocol/types@4.10.0
  - @cowprotocol/widget-lib@4.7.0
  - @cowprotocol/snackbars@2.3.2
  - @cowprotocol/iframe-transport@2.3.7
  - @cowprotocol/hook-dapp-lib@2.2.14

## [3.25.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.25.0...cowswap-v3.25.1) (2026-09-07)

### Patch Changes

- fix: do not show partial approval when unsupported (#8093)

- fix: keep mobile menu header visible after scroll (#8098)

- Updated dependencies []:
  - @cowprotocol/ui@3.12.1
  - @cowprotocol/tokens@3.11.1
  - @cowprotocol/snackbars@2.3.1
  - @cowprotocol/wallet@3.12.1
  - @cowprotocol/balances-and-allowances@3.12.1
  - @cowprotocol/multicall@3.6.1

## [3.25.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.24.0...cowswap-v3.25.0) (2026-09-03)

### Minor Changes

- feat: EOA TWAP title fixes (#8052)

- feat: add Dialog and surfaces improvements (#8010)

- feat: CSS reset additions (button, input) (#8001)

- feat(notifications): promote trade alerts (#8007)

- feat: add BottomDrawer + DrawerOrInline components for orders table (#8008)

- feat(e2e): test selectors and e2e mocks (#8036)

- feat: add multi-step tracker for EOA TWAP order creation flow (#7921)

- feat(telegram): login but via link (#8015)

- feat(twap): impement partiall approve feature for EOA (#8017)

- feat(sdk): bump to latest sdk packages (#8054)

- feat(partial-approvals): implement partial approve for limit orders/TWAP (#8011)

- feat: re-enable token search (#8006)

- feat: implement remaining Figma designs for multi-step tracker (#7989)

### Patch Changes

- fix: prevent font features leaking into injected UI (#8066)

- fix(order-progress-bar): contain surplus tagline overflow in finished order card (#8023)

- fix(notifications): do not close settings on popover click (#8059)

- fix(notifications): localize trade alert flows (#8064)

- fix(solvers): fetch solver info from cms prod only (#8067)

- fix(notifications): unsubscribe via link (#8070)

- fix(twap): label open orders as unfillable when Safe fallback handler is reset (#7802)

- fix(notifications): mark-as-read not reflected in UI without unrelated re-render (#8005)

- fix: fix surplus row layout for long texts (#8065)

- fix: remove horizontal scrollbar in edit partial approval modal (#8013)

- fix(account): avoid Invalid Date in surplus tooltip start date (#8078)

- fix: align review modal titles (#8061)

- fix: narrow down default focus selector to buttons only (#8062)

- fix: add bottom padding to AccountModal with no activity (#8082)

- fix(notifications): Replace Get trade alerts link with dismissable banner (#8018)

- fix(token-import): dedupe token present in multiple lists with different symbol (#8081)

- Updated dependencies []:
  - @cowprotocol/core@3.8.0
  - @cowprotocol/tokens@3.11.0
  - @cowprotocol/common-hooks@3.10.0
  - @cowprotocol/ui@3.12.0
  - @cowprotocol/balances-and-allowances@3.12.0
  - @cowprotocol/common-const@3.10.0
  - @cowprotocol/snackbars@2.3.0
  - @cowprotocol/analytics@3.10.0
  - @cowprotocol/common-utils@3.14.0
  - @cowprotocol/currency@1.4.0
  - @cowprotocol/ens@3.6.0
  - @cowprotocol/events@4.11.0
  - @cowprotocol/multicall@3.6.0
  - @cowprotocol/permit-utils@3.6.0
  - @cowprotocol/types@4.9.0
  - @cowprotocol/wallet@3.12.0
  - @cowprotocol/widget-lib@4.6.0
  - @cowprotocol/iframe-transport@2.3.6
  - @cowprotocol/hook-dapp-lib@2.2.13

## [3.24.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.23.0...cowswap-v3.24.0) (2026-08-12)

### Minor Changes

- feat: reduce bundle size by removing unused fonts -1.19 MiB (#7931)

- feat: approve for token list page (#7967)

- feat: twap for EOAs order history (#7880)

- feat(solana): approve flow (#7946)

- feat(solana): implement approve for limit orders page (#7974)

### Patch Changes

- fix: restore bundle optimization pr + removing bw ff

- fix(eth-flow): show short friendly message on insufficient ETH for gas (#7977)

- fix: restore unified sol flow + bundle-size.mjs token list validation (#7994)

- fix(bridge): hide stale price impact while a new quote is loading (#7711)

- fix: skip captcha for wrap/unwrap (#7988)

- fix: reduce cowfi contexts to a single user like other apps (#7976)

- fix: restore translations + reverted fix

- fix: restore lost files after squash revert from main

- fix: order parsing when executed amounts are zero (#7983)

- Updated dependencies []:
  - @cowprotocol/ui@3.11.0
  - @cowprotocol/common-utils@3.13.0
  - @cowprotocol/assets@2.6.0
  - @cowprotocol/common-const@3.9.0
  - @cowprotocol/tokens@3.10.0
  - @cowprotocol/balances-and-allowances@3.11.0
  - @cowprotocol/snackbars@2.2.11
  - @cowprotocol/wallet@3.11.1
  - @cowprotocol/analytics@3.9.1
  - @cowprotocol/common-hooks@3.9.1
  - @cowprotocol/core@3.7.1
  - @cowprotocol/ens@3.5.1
  - @cowprotocol/multicall@3.5.1

## [3.23.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.22.0...cowswap-v3.23.0) (2026-08-05)

### Minor Changes

- feat: block quotes until captcha is solved or errors (#7955)

- feat(balances): track delegations for Solana (#7903)

- feat(solana): wrap and unwrap flow (#7939)

### Patch Changes

- fix(twap): make "Update fallback handler" work for Safe via WC (#7953)

- fix: add quoteId and allowsOffchainSigning tracking when order is sent to sign (#7952)

- fix(internationalization): clear stale translations and add pt-br and fr-fr (#7943)

- fix(widget): fire ON_BEFORE_APPROVAL widget hook before permit signing (#7697)

- Updated dependencies []:
  - @cowprotocol/common-const@3.8.0
  - @cowprotocol/tokens@3.9.0
  - @cowprotocol/balances-and-allowances@3.10.0
  - @cowprotocol/wallet@3.11.0
  - @cowprotocol/analytics@3.9.0
  - @cowprotocol/common-hooks@3.9.0
  - @cowprotocol/common-utils@3.12.0
  - @cowprotocol/core@3.7.0
  - @cowprotocol/currency@1.3.0
  - @cowprotocol/ens@3.5.0
  - @cowprotocol/events@4.10.0
  - @cowprotocol/multicall@3.5.0
  - @cowprotocol/permit-utils@3.5.0
  - @cowprotocol/types@4.8.0
  - @cowprotocol/ui@3.10.0
  - @cowprotocol/widget-lib@4.5.0
  - @cowprotocol/snackbars@2.2.10
  - @cowprotocol/iframe-transport@2.3.5
  - @cowprotocol/hook-dapp-lib@2.2.12

## [3.22.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.21.0...cowswap-v3.22.0) (2026-07-30)

### Minor Changes

- feat: measure bundle size changes (#7899)

- feat: bump sdk with near fix for btc amount calculation (#7904)

- feat: allow EIP7702 wallets to batch transactions (#7844)

- feat: introduce separate branches for Safe vs EOA TWAP (#7851)

### Patch Changes

- fix(sentry): ignore any fetch error (#7900)

- fix(order-progress): show cancelling screen from unfillable step (#7889)

- fix: fix ethflow & cancellation for MM smart accounts (#7914)

- fix(wallet): prevent network switching (#7922)

- fix(ipfs): update ipfs flow/env vars to support turnstile (#7913)

- fix: hide captcha if BE is down (#7812)

- fix: fix measure bundle loop (#7919)

- fix: remove `new` flag from Plasma and Ink chains (#7911)

- fix(order-progress): match countdown to reduced solve deadlines

- fix(sentry): ignore launchdarkly noisy NetworkError (#7896)

- fix(token-selector): show sell network panel for Rabby with Safe imported (#7890)

- fix: allow safes imported in other wallets to use twaps (#7915)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.11.0
  - @cowprotocol/events@4.9.0
  - @cowprotocol/types@4.7.0
  - @cowprotocol/wallet@3.10.0
  - @cowprotocol/balances-and-allowances@3.9.0
  - @cowprotocol/common-hooks@3.8.0
  - @cowprotocol/analytics@3.8.1
  - @cowprotocol/core@3.6.4
  - @cowprotocol/ens@3.4.7
  - @cowprotocol/tokens@3.8.7
  - @cowprotocol/ui@3.9.5
  - @cowprotocol/widget-lib@4.4.4
  - @cowprotocol/common-const@3.7.1
  - @cowprotocol/iframe-transport@2.3.4
  - @cowprotocol/multicall@3.4.7
  - @cowprotocol/snackbars@2.2.9
  - @cowprotocol/hook-dapp-lib@2.2.11
  - @cowprotocol/permit-utils@3.4.3

## [3.21.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.20.0...cowswap-v3.21.0) (2026-07-28)

### Minor Changes

- feat: add TWAP EOA proxy to Account Proxy page (#7866)

- feat(bridge): show approximate bridging time while order is pending (#7803)

- feat: track captcha analytics (#7822)

- feat(solana): switch between EVM/non-EVM chains (#7848)

- feat(solana): load token balances (#7850)

### Patch Changes

- fix: add deprecation note

- fix(cow-fi): remove CoW AMM/MEV Blocker mentions (#7852)

- fix(bridge): fix bridge fee displaying (#7893)

- fix(swap-n-bridge): winning solver order (#7877)

- fix(bridging): update bungee cctp to cctp-v2 (#7155)

- fix: rename accountProxy index/styled files (#7867)

- fix: shorten address when not found in DB

- fix: move from solver ID to address

- fix: coderabbit comments

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.7.0
  - @cowprotocol/ui@3.9.4
  - @cowprotocol/types@4.6.0
  - @cowprotocol/analytics@3.8.0
  - @cowprotocol/balances-and-allowances@3.8.0
  - @cowprotocol/common-const@3.7.0
  - @cowprotocol/common-utils@3.10.0
  - @cowprotocol/core@3.6.3
  - @cowprotocol/currency@1.2.2
  - @cowprotocol/ens@3.4.6
  - @cowprotocol/events@4.8.1
  - @cowprotocol/multicall@3.4.6
  - @cowprotocol/permit-utils@3.4.2
  - @cowprotocol/tokens@3.8.6
  - @cowprotocol/wallet@3.9.0
  - @cowprotocol/widget-lib@4.4.3
  - @cowprotocol/snackbars@2.2.8
  - @cowprotocol/iframe-transport@2.3.3
  - @cowprotocol/hook-dapp-lib@2.2.10

## [3.20.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.19.0...cowswap-v3.20.0) (2026-07-22)

### Minor Changes

- feat: track captcha analytics (#7822)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/analytics@3.7.0
  - @cowprotocol/common-utils@3.9.0
  - @cowprotocol/ui@3.9.3
  - @cowprotocol/balances-and-allowances@3.7.1
  - @cowprotocol/common-hooks@3.6.1
  - @cowprotocol/core@3.6.2
  - @cowprotocol/ens@3.4.5
  - @cowprotocol/tokens@3.8.5
  - @cowprotocol/wallet@3.8.2
  - @cowprotocol/snackbars@2.2.7
  - @cowprotocol/multicall@3.4.5

## [3.19.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.18.1...cowswap-v3.19.0) (2026-07-17)

### Minor Changes

- feat: add client id parameter into bw query (#7823)

- feat(bw): implement percentage-based rollout (#7845)

- feat(twap): track unsupported wallet demand (#7816)

- feat(cow-fi): remove LP on CoW AMM header CTA (#7814)

- feat: unlock TWAP UI for EOA (WIP, behind flag) (#7849)

- feat(affiliate): handle code not found (#7830)

- feat: add orderType to lifecycle analytics events (#7832)

- feat: add commit hash to footer to help identify IPFS deployments

### Patch Changes

- fix(limit-twap): disable confirm when balance is insufficient (#7804)

- fix: harden deferred HIGH frontend follow-ups (#7612)

- fix(bridge): keep bridge order status polling while tab is hidden (#7707)

- fix(twap): stay on Signing tab after placing a TWAP order (#7730)

- fix: query bot ID using curl instead of gh (#7817)

- fix(trade): remove 'total fee' row from swap form (#7805)

- fix(tradeQuote): clear stale error on params change (#7728)

- fix(address-input): drop chain-prefix warning when recipient is cleared (#7720)

- fix: enforce widget token list restrictions (#7834)

- Updated dependencies []:
  - @cowprotocol/balances-and-allowances@3.7.0
  - @cowprotocol/common-hooks@3.6.0
  - @cowprotocol/wallet@3.8.1
  - @cowprotocol/common-utils@3.8.1
  - @cowprotocol/analytics@3.6.0
  - @cowprotocol/events@4.8.0
  - @cowprotocol/widget-lib@4.4.2
  - @cowprotocol/tokens@3.8.4
  - @cowprotocol/snackbars@2.2.6
  - @cowprotocol/ui@3.9.2
  - @cowprotocol/multicall@3.4.4
  - @cowprotocol/core@3.6.1
  - @cowprotocol/ens@3.4.4

## [3.18.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.18.0...cowswap-v3.18.1) (2026-07-09)

### Patch Changes

- fix: fix bridging with bungee (#7831)

## [3.18.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.17.0...cowswap-v3.18.0) (2026-07-08)

### Minor Changes

- feat: bw fallback to multicall (#7767)

- feat(wallet): add Solana to available networks (#7709)

- feat(balances): add bridge tokens to bw session (#7688)

- feat(wallet): watch Solana block number (#7710)

- feat: handle rate limiting in safe api calls (#7729)

### Patch Changes

- fix(wallet): guard mobile injected provider (#7757)

- fix(account): show Unfillable warning for swap-and-bridge orders (#7701)

- fix(twap): approve prod vault relayer regardless of environment (#7695)

- fix: harden frontend security entrypoints (#7601)

- fix(safe-eth-flow): wrap slippage-adjusted sell amount for buy orders (#7727)

- fix(trade): preserve visible recipient URL flow (#7611)

- fix(widget): hide widget connector in standalone mode (#7764)

- fix(bridge): disable swap-and-bridge on the Hooks tab (#7696)

- fix(zero-approval): stop logging expected USDT approve revert as an error (#7775)

- fix(wallet): keep injected provider isolated (#7766)

- fix: fix unlimited approval for limit (#7792)

- fix(account): show correct order amounts in Unfillable edit-approval modal (#7718)

- Updated dependencies []:
  - @cowprotocol/balances-and-allowances@3.6.0
  - @cowprotocol/wallet@3.8.0
  - @cowprotocol/common-utils@3.8.0
  - @cowprotocol/common-const@3.6.0
  - @cowprotocol/widget-lib@4.4.1
  - @cowprotocol/core@3.6.0
  - @cowprotocol/tokens@3.8.3
  - @cowprotocol/multicall@3.4.3
  - @cowprotocol/analytics@3.5.3
  - @cowprotocol/common-hooks@3.5.1
  - @cowprotocol/ens@3.4.3
  - @cowprotocol/ui@3.9.1
  - @cowprotocol/snackbars@2.2.5

## [3.17.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.16.1...cowswap-v3.17.0) (2026-06-25)

### Minor Changes

- feat(widget): control tokens switching (#7717)

- feat: add balancec-watcher updater [pr 2 - connection logic] (#7640)

- feat: Widget Configurator Revamp (#7604)

### Patch Changes

- fix: tighten frontend trust boundaries and client secrets (#7623)

- fix(widget): add iframe loading retry logic (#7636)

- fix(trade-state): preserve URL chainId on first load when wallet is connected (#7692)

- Updated dependencies []:
  - @cowprotocol/wallet@3.7.2
  - @cowprotocol/widget-lib@4.4.0
  - @cowprotocol/balances-and-allowances@3.5.0
  - @cowprotocol/assets@2.5.0
  - @cowprotocol/common-hooks@3.5.0
  - @cowprotocol/common-utils@3.7.0
  - @cowprotocol/ui@3.9.0
  - @cowprotocol/multicall@3.4.2
  - @cowprotocol/analytics@3.5.2
  - @cowprotocol/snackbars@2.2.4
  - @cowprotocol/tokens@3.8.2
  - @cowprotocol/ens@3.4.2

## [3.16.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.16.0...cowswap-v3.16.1) (2026-06-23)

### Patch Changes

- fix: fix near bridging (#7716)

- Updated dependencies []:
  - @cowprotocol/analytics@3.5.1
  - @cowprotocol/balances-and-allowances@3.4.1
  - @cowprotocol/common-const@3.5.1
  - @cowprotocol/common-hooks@3.4.1
  - @cowprotocol/common-utils@3.6.1
  - @cowprotocol/core@3.5.1
  - @cowprotocol/currency@1.2.1
  - @cowprotocol/ens@3.4.1
  - @cowprotocol/events@4.7.1
  - @cowprotocol/multicall@3.4.1
  - @cowprotocol/permit-utils@3.4.1
  - @cowprotocol/tokens@3.8.1
  - @cowprotocol/types@4.5.1
  - @cowprotocol/ui@3.8.1
  - @cowprotocol/wallet@3.7.1
  - @cowprotocol/widget-lib@4.3.1
  - @cowprotocol/snackbars@2.2.3
  - @cowprotocol/iframe-transport@2.3.2
  - @cowprotocol/hook-dapp-lib@2.2.9

## [3.16.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.15.0...cowswap-v3.16.0) (2026-06-23)

### Minor Changes

- feat: add basic solana integration (#7587)

- feat: support new quote api errors (#7609)

- feat: adjust dApp configuration for Solana as supported chain id (#7525)

- feat(bridge): enable sell=buy feature (#7633)

- feat(widget): add options to control approval flow (#7571)

- feat(trade): enrich widget hook event payload (#7570)

- feat: improve affiliate onboarding copy (#7637)

- feat: add balances-watcher integration [pr 1 - interfaces] (#7610)

- feat(widget): control custom recipient (#7573)

- feat: replace blocknative gas price with rpc node (#7646)

### Patch Changes

- fix(wallet): do not allow other wallets in Safe App (#7678)

- fix(permit): display relevant permit in hook details (#7672)

- fix(hooks): treat simulated gasUsed as floor, not literal gasLimit (#7671)

- fix(widget): enforce widget connection in dappMode (#7581)

- fix: csp headers in cf (#7585)

- fix(limit-orders): handle disableInfiniteApprove option (#7662)

- fix: price impact timeout should reset on token change (#7668)

- fix: BTC bridging (#7532)

- fix: add toJSON for CurrencyAmount to deserialize orders (#7645)

- fix(trade): hide zero approval warning when balance is insufficient (#7578)

- fix(explorer): solver info displaying (#7667)

- fix: fix default slippage const (DEFAULT_TWAP_SLIPPAGE) (#7586)

- fix: fix notification icon indicator positioning (#7643)

- fix: Compute fillability comparing allowance against remaining sell amount (#7614)

- fix(trade): preserve URL recipient when chainId initializes (#7465)

- fix: reject placeholder bridge recipients before posting (#7670)

- fix: minor UI fixes for account selector (#7229)

- Updated dependencies []:
  - @cowprotocol/balances-and-allowances@3.4.0
  - @cowprotocol/wallet@3.7.0
  - @cowprotocol/tokens@3.8.0
  - @cowprotocol/analytics@3.5.0
  - @cowprotocol/common-const@3.5.0
  - @cowprotocol/common-hooks@3.4.0
  - @cowprotocol/common-utils@3.6.0
  - @cowprotocol/core@3.5.0
  - @cowprotocol/currency@1.2.0
  - @cowprotocol/ens@3.4.0
  - @cowprotocol/events@4.7.0
  - @cowprotocol/multicall@3.4.0
  - @cowprotocol/permit-utils@3.4.0
  - @cowprotocol/types@4.5.0
  - @cowprotocol/ui@3.8.0
  - @cowprotocol/widget-lib@4.3.0
  - @cowprotocol/snackbars@2.2.2
  - @cowprotocol/iframe-transport@2.3.1
  - @cowprotocol/hook-dapp-lib@2.2.8

## [3.15.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.14.0...cowswap-v3.15.0) (2026-06-16)

### Minor Changes

- feat(wallet): use reown for wallets management (#7639)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/wallet@3.6.0
  - @cowprotocol/balances-and-allowances@3.3.2
  - @cowprotocol/multicall@3.3.2

## [3.14.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.13.0...cowswap-v3.14.0) (2026-06-09)

### Minor Changes

- feat(widget): control custom recipient (#7573)

- feat(widget): add options to control approval flow (#7571)

- feat(trade): enrich widget hook event payload (#7570)

### Patch Changes

- fix(widget): enforce widget connection in dappMode (#7581)

- Updated dependencies []:
  - @cowprotocol/widget-lib@4.2.0
  - @cowprotocol/events@4.6.0
  - @cowprotocol/wallet@3.5.1
  - @cowprotocol/analytics@3.4.1
  - @cowprotocol/balances-and-allowances@3.3.1
  - @cowprotocol/multicall@3.3.1
  - @cowprotocol/ui@3.7.1
  - @cowprotocol/snackbars@2.2.1
  - @cowprotocol/tokens@3.7.1

## [3.13.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.12.1...cowswap-v3.13.0) (2026-06-08)

### Minor Changes

- feat: captcha feature flag (#7591)

- feat: pin all versions and harden build (#7450)

- feat: remove unused bff balances endpoint (#7551)

- feat(captcha): integrate turnstile for quote requests (#7030)

- feat(affiliate): trader activity table (#7164)

- feat(wallet): enable coinbase wallet connection in standalone mode (#7475)

- feat: enhance CowSwapWidget with Safe SDK bridge option and improve e… (#7460)

- feat: evm chains guards (#7552)

### Patch Changes

- fix: affiliate activity table feedback (#7566)

- fix: price impact loading issue (#7434)

- fix(bridge): fix recipient param in quote (#7626)

- fix(affiliate): expand onboarding card width (#7496)

- fix: trade with price impact unknown (#7589)

- fix: fix patch file and enforce pinning deps (#7569)

- fix: fix install script with preview packages (#7568)

- fix(affiliate): don't notify of linked code in unsupported networks (#7537)

- fix: update dependencies (#7575)

- fix(tokens): use vault relayer address corr to env (#7557)

- fix: fix default slippage const (DEFAULT_TWAP_SLIPPAGE) (#7586)

- fix: use query-param format for Safe transaction URLs

- Updated dependencies []:
  - @cowprotocol/analytics@3.4.0
  - @cowprotocol/assets@2.4.0
  - @cowprotocol/balances-and-allowances@3.3.0
  - @cowprotocol/common-const@3.4.0
  - @cowprotocol/common-hooks@3.3.0
  - @cowprotocol/common-utils@3.5.0
  - @cowprotocol/core@3.4.0
  - @cowprotocol/currency@1.1.0
  - @cowprotocol/ens@3.3.0
  - @cowprotocol/iframe-transport@2.3.0
  - @cowprotocol/multicall@3.3.0
  - @cowprotocol/permit-utils@3.3.0
  - @cowprotocol/snackbars@2.2.0
  - @cowprotocol/tokens@3.7.0
  - @cowprotocol/types@4.4.0
  - @cowprotocol/ui-utils@2.1.0
  - @cowprotocol/ui@3.7.0
  - @cowprotocol/wallet-provider@2.2.0
  - @cowprotocol/wallet@3.5.0
  - @cowprotocol/events@4.5.0
  - @cowprotocol/widget-lib@4.1.0
  - @cowprotocol/cowswap-abis@4.1.0
  - @cowprotocol/hook-dapp-lib@2.2.7

## 3.12.1

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/wallet@3.4.1
  - @cowprotocol/balances-and-allowances@3.2.6
  - @cowprotocol/multicall@3.2.4

## [3.12.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.11.0...cowswap-v3.12.0) (2026-05-22)

### Minor Changes

- feat(wallet): add ConnectWalletButton and isConnectionRestoring state (#7468)

- feat(twap): add caching to safe api requests (#7529)

### Patch Changes

- fix: fix USDT approval after Viem (#7541)

- fix(twap): fallback TWAP history requests to public API (#7540)

- fix: patch estimated gas value to hex-encode (#7524)

- fix: detect failed onchain TXs (#7421)

- fix(account): restore COW-from-locked-GNO claim flow (#7536)

- Updated dependencies []:
  - @cowprotocol/wallet@3.4.0
  - @cowprotocol/ui@3.6.0
  - @cowprotocol/widget-lib@4.0.5
  - @cowprotocol/analytics@3.3.1
  - @cowprotocol/balances-and-allowances@3.2.5
  - @cowprotocol/common-const@3.3.1
  - @cowprotocol/common-hooks@3.2.4
  - @cowprotocol/common-utils@3.4.1
  - @cowprotocol/core@3.3.0
  - @cowprotocol/currency@1.0.1
  - @cowprotocol/ens@3.2.4
  - @cowprotocol/events@4.4.1
  - @cowprotocol/multicall@3.2.3
  - @cowprotocol/permit-utils@3.2.5
  - @cowprotocol/tokens@3.6.1
  - @cowprotocol/types@4.3.2
  - @cowprotocol/snackbars@2.1.1
  - @cowprotocol/iframe-transport@2.2.6
  - @cowprotocol/hook-dapp-lib@2.2.6

## 3.11.0

### Minor Changes

- feat(affiliate): linked notification (#7514)

- feat(CopyButton): add HoverTooltip for copy feedback (#7458)

- feat: enhance analytics for bridging and cross-chain orders (#7318)

- feat: migrate from release-please to changesets (#7501)

- feat: integrate Storybook into the project (#7454)

- feat: allow xStocks token list tag (#7510)

- feat(account): use account layout for account proxy and align align nav/title behavior (#7470)

### Patch Changes

- fix(widget): replay cached messages without MessageEvent (#7440)

- fix(affiliate): conflict in prod & staging dashboards (#7188)

- fix(affiliate): app data warnings (#7507)

- fix: make "recover funds" error message more clear (#7473)

- fix(cowswap-frontend): disable Confirm Swap during quote refresh (#7449)

- fix: reduce load on RPC nodes (#7523)

- fix: fix explorer link in ETH-flow transaction popup (#7210)

- Updated dependencies []:
  - @cowprotocol/iframe-transport@2.2.5
  - @cowprotocol/snackbars@2.1.0
  - @cowprotocol/ui@3.5.0
  - @cowprotocol/common-const@3.3.0
  - @cowprotocol/common-utils@3.4.0
  - @cowprotocol/analytics@3.3.0
  - @cowprotocol/events@4.4.0
  - @cowprotocol/core@3.2.3
  - @cowprotocol/wallet@3.3.2
  - @cowprotocol/tokens@3.6.0
  - @cowprotocol/hook-dapp-lib@2.2.5
  - @cowprotocol/widget-lib@4.0.4
  - @cowprotocol/balances-and-allowances@3.2.4
  - @cowprotocol/common-hooks@3.2.3
  - @cowprotocol/ens@3.2.3
  - @cowprotocol/multicall@3.2.2
  - @cowprotocol/permit-utils@3.2.4

## [3.10.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.10.1...cowswap-v3.10.2) (2026-05-14)

### 🐛 Bug Fixes

- add safe api key to vercel ([#7504](https://github.com/cowprotocol/cowswap/issues/7504)) ([9743ec9](https://github.com/cowprotocol/cowswap/commit/9743ec94f6fcf33ab6d55a1fbee0ccb0e62ba2aa))

## [3.10.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.10.0...cowswap-v3.10.1) (2026-05-13)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/balances-and-allowances bumped to 3.2.3
    - @cowprotocol/hook-dapp-lib bumped to 2.2.4
    - @cowprotocol/iframe-transport bumped to 2.2.4
    - @cowprotocol/permit-utils bumped to 3.2.3
    - @cowprotocol/wallet bumped to 3.3.1
    - @cowprotocol/widget-lib bumped to 4.0.3

## [3.10.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.9.2...cowswap-v3.10.0) (2026-05-12)

### ✨ Features

- add AffiliateFeedbackButton ([#7431](https://github.com/cowprotocol/cowswap/issues/7431)) ([74d8348](https://github.com/cowprotocol/cowswap/commit/74d8348e08e6feb30ff738aed6d05d792b1b6db8))
- **explorer:** Explorer bridging debuggin improvements ([#7377](https://github.com/cowprotocol/cowswap/issues/7377)) ([ddd08e2](https://github.com/cowprotocol/cowswap/commit/ddd08e2de277587865f977c82ccec25209a3f113))

### 🐛 Bug Fixes

- **affiliate:** gate feedback button by affiliate network state ([#7481](https://github.com/cowprotocol/cowswap/issues/7481)) ([bb80b12](https://github.com/cowprotocol/cowswap/commit/bb80b12b98983bbba1d17636bd53f15a27c0342e))
- **approval:** use isSafeWallet to check if the transaction is from safe ([#7453](https://github.com/cowprotocol/cowswap/issues/7453)) ([0d651b0](https://github.com/cowprotocol/cowswap/commit/0d651b03388f4ad511b1cf7c56e66aa37885cda4))
- Coinbase Sign In preferences (connect with coinbase wallet) ([#7443](https://github.com/cowprotocol/cowswap/issues/7443)) ([0e40b35](https://github.com/cowprotocol/cowswap/commit/0e40b3503cf3030cd24b105e3ce67a72a8c798e6))
- hide paste btn if the api denied by settings ([#7435](https://github.com/cowprotocol/cowswap/issues/7435)) ([14cc289](https://github.com/cowprotocol/cowswap/commit/14cc2891c532250dfea86b120d9447ae26de138c))
- prevent MetaMask embedded browser from getting stuck at swap route ([#7433](https://github.com/cowprotocol/cowswap/issues/7433)) ([5079915](https://github.com/cowprotocol/cowswap/commit/507991532a1052df91f29d2c45af7a457818f716))
- **swap:** hide MetaMask version warning on mobile browsers ([#7464](https://github.com/cowprotocol/cowswap/issues/7464)) ([c861fbd](https://github.com/cowprotocol/cowswap/commit/c861fbdd7efc26086e645906dd8800e439ead038)), closes [#7462](https://github.com/cowprotocol/cowswap/issues/7462)
- **tradeQuote:** refetch quote immediately after token change ([#7448](https://github.com/cowprotocol/cowswap/issues/7448)) ([adf4a1d](https://github.com/cowprotocol/cowswap/commit/adf4a1dfcc5a8f4c95f1d94c87d96fdbdc0f24ac))
- **widget:** support cow widget with WidgetEthereumProvider ([#7432](https://github.com/cowprotocol/cowswap/issues/7432)) ([021c3c7](https://github.com/cowprotocol/cowswap/commit/021c3c73695113265999aae0c4a1d4dc55d10a71))

### ♻️ Refactoring

- **affiliate:** remove feature flag checks for affiliate program ([#7466](https://github.com/cowprotocol/cowswap/issues/7466)) ([d2d7dab](https://github.com/cowprotocol/cowswap/commit/d2d7dab1ae7e192ed3fbaef88091fe82a572a798))

### 🔧 Miscellaneous

- revert [#7448](https://github.com/cowprotocol/cowswap/issues/7448) ([#7487](https://github.com/cowprotocol/cowswap/issues/7487)) ([146a0c2](https://github.com/cowprotocol/cowswap/commit/146a0c235d4b7e994468ff339a154c95ef60281f))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.2.2
    - @cowprotocol/assets bumped to 2.3.0
    - @cowprotocol/balances-and-allowances bumped to 3.2.2
    - @cowprotocol/common-hooks bumped to 3.2.2
    - @cowprotocol/common-utils bumped to 3.3.2
    - @cowprotocol/core bumped to 3.2.2
    - @cowprotocol/cowswap-abis bumped to 4.0.0
    - @cowprotocol/ens bumped to 3.2.2
    - @cowprotocol/permit-utils bumped to 3.2.2
    - @cowprotocol/snackbars bumped to 2.0.22
    - @cowprotocol/tokens bumped to 3.5.0
    - @cowprotocol/ui bumped to 3.4.0
    - @cowprotocol/wallet bumped to 3.3.0

## [3.9.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.9.1...cowswap-v3.9.2) (2026-04-30)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 4.0.2

## [3.9.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.9.0...cowswap-v3.9.1) (2026-04-22)

### 🐛 Bug Fixes

- take protocol fee into account ([#7385](https://github.com/cowprotocol/cowswap/issues/7385)) ([53057f8](https://github.com/cowprotocol/cowswap/commit/53057f8becaa6cfe9182e2d726471794d03b5775))
- unify 'scan' spelling for chain explorer labels ([#7382](https://github.com/cowprotocol/cowswap/issues/7382)) ([0286991](https://github.com/cowprotocol/cowswap/commit/028699127de8a51637fa2f9bc48b14ff3ecda10f)), closes [#6827](https://github.com/cowprotocol/cowswap/issues/6827)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.2.1
    - @cowprotocol/balances-and-allowances bumped to 3.2.1
    - @cowprotocol/common-const bumped to 3.2.1
    - @cowprotocol/common-hooks bumped to 3.2.1
    - @cowprotocol/common-utils bumped to 3.3.1
    - @cowprotocol/core bumped to 3.2.1
    - @cowprotocol/ens bumped to 3.2.1
    - @cowprotocol/events bumped to 4.3.1
    - @cowprotocol/hook-dapp-lib bumped to 2.2.3
    - @cowprotocol/iframe-transport bumped to 2.2.3
    - @cowprotocol/multicall bumped to 3.2.1
    - @cowprotocol/permit-utils bumped to 3.2.1
    - @cowprotocol/snackbars bumped to 2.0.21
    - @cowprotocol/tokens bumped to 3.4.1
    - @cowprotocol/types bumped to 4.3.1
    - @cowprotocol/ui bumped to 3.3.1
    - @cowprotocol/wallet bumped to 3.2.1
    - @cowprotocol/wallet-provider bumped to 2.1.17
    - @cowprotocol/widget-lib bumped to 4.0.1

## [3.9.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.8.0...cowswap-v3.9.0) (2026-04-17)

### ✨ Features

- add recovery banner component and related functionality ([#7374](https://github.com/cowprotocol/cowswap/issues/7374)) ([e030412](https://github.com/cowprotocol/cowswap/commit/e03041283a933238a8f8feadb63a1279cda4aa6e))

## [3.8.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.7.1...cowswap-v3.8.0) (2026-04-16)

### ✨ Features

- attach eventId to error page ([#7364](https://github.com/cowprotocol/cowswap/issues/7364)) ([c056c0a](https://github.com/cowprotocol/cowswap/commit/c056c0a9a5244cbdc24bf3d0a7a04eccb9153801))

### 🐛 Bug Fixes

- appzi page crash in case of missing chunk ([#7363](https://github.com/cowprotocol/cowswap/issues/7363)) ([587123e](https://github.com/cowprotocol/cowswap/commit/587123e767b6065a818a95b8f67eaa615b753273))
- reload the window after emergency wipe ([#7371](https://github.com/cowprotocol/cowswap/issues/7371)) ([a1ebde7](https://github.com/cowprotocol/cowswap/commit/a1ebde774a101e3a5f9b0fc468b2a1bc019206cb))

## [3.7.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.7.0...cowswap-v3.7.1) (2026-04-16)

### 🐛 Bug Fixes

- invert condition ([f381306](https://github.com/cowprotocol/cowswap/commit/f38130657298fd2948941d1b7ab9d3e542d34457))
- redirect .finance to .fi except for widget ([65eb99b](https://github.com/cowprotocol/cowswap/commit/65eb99b357851dd92ce89a5771e248ef34d7831f))
- redirect .finance to .fi except for widget ([160fb1c](https://github.com/cowprotocol/cowswap/commit/160fb1c6ae3181f15366668636861e5e7b80c658))
- **widget:** cache widget events source ([c824326](https://github.com/cowprotocol/cowswap/commit/c82432689562d45ff3bebfc140ddc00b9ccc5ce9))
- **widget:** cache widget events source ([cb73b8e](https://github.com/cowprotocol/cowswap/commit/cb73b8e496284e8e16d0b857ab4a46c51675d874))

## [3.7.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.6.1...cowswap-v3.7.0) (2026-04-16)

### ✨ Features

- bring cow.fi back (sdk) ([#7359](https://github.com/cowprotocol/cowswap/issues/7359)) ([7c19aee](https://github.com/cowprotocol/cowswap/commit/7c19aee0e0ec06ce9e2b657d79323975a62f6bd7))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.2.0
    - @cowprotocol/balances-and-allowances bumped to 3.2.0
    - @cowprotocol/common-const bumped to 3.2.0
    - @cowprotocol/common-hooks bumped to 3.2.0
    - @cowprotocol/common-utils bumped to 3.3.0
    - @cowprotocol/core bumped to 3.2.0
    - @cowprotocol/ens bumped to 3.2.0
    - @cowprotocol/events bumped to 4.3.0
    - @cowprotocol/hook-dapp-lib bumped to 2.2.2
    - @cowprotocol/iframe-transport bumped to 2.2.2
    - @cowprotocol/multicall bumped to 3.2.0
    - @cowprotocol/permit-utils bumped to 3.2.0
    - @cowprotocol/snackbars bumped to 2.0.20
    - @cowprotocol/tokens bumped to 3.4.0
    - @cowprotocol/types bumped to 4.3.0
    - @cowprotocol/ui bumped to 3.3.0
    - @cowprotocol/wallet bumped to 3.2.0
    - @cowprotocol/wallet-provider bumped to 2.1.16
    - @cowprotocol/widget-lib bumped to 4.0.0

## [3.6.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.6.0...cowswap-v3.6.1) (2026-04-15)

### 🐛 Bug Fixes

- clear workers properly ([#7357](https://github.com/cowprotocol/cowswap/issues/7357)) ([7d979d4](https://github.com/cowprotocol/cowswap/commit/7d979d4560508aed1a7db1f340d67a99c4e68551))
- full emergency clean up ([#7354](https://github.com/cowprotocol/cowswap/issues/7354)) ([fdd7569](https://github.com/cowprotocol/cowswap/commit/fdd7569c171364a785ac49a8715f1145b8db6d6b))
- revert back to cow.fi ([1043485](https://github.com/cowprotocol/cowswap/commit/10434853e5b29991ccf94eb15989ba76449caec3))
- revert back to cow.fi ([5192a14](https://github.com/cowprotocol/cowswap/commit/5192a14f90bc4f8863327d1afa07c97cec25a2d1))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.1.2
    - @cowprotocol/balances-and-allowances bumped to 3.1.2
    - @cowprotocol/common-const bumped to 3.1.2
    - @cowprotocol/common-hooks bumped to 3.1.2
    - @cowprotocol/common-utils bumped to 3.2.1
    - @cowprotocol/core bumped to 3.1.2
    - @cowprotocol/ens bumped to 3.1.2
    - @cowprotocol/hook-dapp-lib bumped to 2.2.1
    - @cowprotocol/iframe-transport bumped to 2.2.1
    - @cowprotocol/multicall bumped to 3.1.2
    - @cowprotocol/permit-utils bumped to 3.1.2
    - @cowprotocol/snackbars bumped to 2.0.19
    - @cowprotocol/tokens bumped to 3.3.2
    - @cowprotocol/ui bumped to 3.2.2
    - @cowprotocol/wallet bumped to 3.1.2
    - @cowprotocol/wallet-provider bumped to 2.1.15
    - @cowprotocol/widget-lib bumped to 3.1.1

## [3.6.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.5.1...cowswap-v3.6.0) (2026-04-15)

### ✨ Features

- **widget:** refactor/improve window.open / deeplink widget logic ([1502fea](https://github.com/cowprotocol/cowswap/commit/1502feafa878d58d3936b427d66ecdd38de217d7))

### 🐛 Bug Fixes

- enable navigation from widget iframe ([#7344](https://github.com/cowprotocol/cowswap/issues/7344)) ([242347c](https://github.com/cowprotocol/cowswap/commit/242347c66c8590d1ce69bc96fc2f847ed647d92e))
- turn twitter button into an actual link ([b760d8c](https://github.com/cowprotocol/cowswap/commit/b760d8cea1cdb137fda762feb08279acee35e26d))
- update cow.fi =&gt; cow.finance CSP source list ([b849aaf](https://github.com/cowprotocol/cowswap/commit/b849aaf16c29db6ddf854fd77d5984320a39e0d2))

### 🔧 Miscellaneous

- merge main and resolve conflicts ([ed8f113](https://github.com/cowprotocol/cowswap/commit/ed8f113fc11c20e7e0fb84f9282abefa0693f8ab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.1.1
    - @cowprotocol/balances-and-allowances bumped to 3.1.1
    - @cowprotocol/common-const bumped to 3.1.1
    - @cowprotocol/common-hooks bumped to 3.1.1
    - @cowprotocol/common-utils bumped to 3.2.0
    - @cowprotocol/core bumped to 3.1.1
    - @cowprotocol/ens bumped to 3.1.1
    - @cowprotocol/events bumped to 4.2.1
    - @cowprotocol/hook-dapp-lib bumped to 2.2.0
    - @cowprotocol/iframe-transport bumped to 2.2.0
    - @cowprotocol/multicall bumped to 3.1.1
    - @cowprotocol/permit-utils bumped to 3.1.1
    - @cowprotocol/snackbars bumped to 2.0.18
    - @cowprotocol/tokens bumped to 3.3.1
    - @cowprotocol/types bumped to 4.2.1
    - @cowprotocol/ui bumped to 3.2.1
    - @cowprotocol/wallet bumped to 3.1.1
    - @cowprotocol/wallet-provider bumped to 2.1.14
    - @cowprotocol/widget-lib bumped to 3.1.0

## [3.5.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.5.0...cowswap-v3.5.1) (2026-04-15)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 3.0.0

## [3.5.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.4.2...cowswap-v3.5.0) (2026-04-14)

### ✨ Features

- migrate to cow.finance ([#7330](https://github.com/cowprotocol/cowswap/issues/7330)) ([abedba1](https://github.com/cowprotocol/cowswap/commit/abedba1f1d466fae8858d08a62fff4135b7e4956))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.1.0
    - @cowprotocol/balances-and-allowances bumped to 3.1.0
    - @cowprotocol/common-const bumped to 3.1.0
    - @cowprotocol/common-hooks bumped to 3.1.0
    - @cowprotocol/common-utils bumped to 3.1.0
    - @cowprotocol/core bumped to 3.1.0
    - @cowprotocol/ens bumped to 3.1.0
    - @cowprotocol/events bumped to 4.2.0
    - @cowprotocol/hook-dapp-lib bumped to 2.1.0
    - @cowprotocol/iframe-transport bumped to 2.1.0
    - @cowprotocol/multicall bumped to 3.1.0
    - @cowprotocol/permit-utils bumped to 3.1.0
    - @cowprotocol/snackbars bumped to 2.0.17
    - @cowprotocol/tokens bumped to 3.3.0
    - @cowprotocol/types bumped to 4.2.0
    - @cowprotocol/ui bumped to 3.2.0
    - @cowprotocol/wallet bumped to 3.1.0
    - @cowprotocol/wallet-provider bumped to 2.1.13
    - @cowprotocol/widget-lib bumped to 2.3.0

## [3.4.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.4.1...cowswap-v3.4.2) (2026-04-14)

### 🐛 Bug Fixes

- add maintenance message for swap and explorer ([#7327](https://github.com/cowprotocol/cowswap/issues/7327)) ([c4c1a4a](https://github.com/cowprotocol/cowswap/commit/c4c1a4a1fe2bc30a5c6abbd0144c972924f25a7d))

## [3.4.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.4.0...cowswap-v3.4.1) (2026-04-10)

### 🐛 Bug Fixes

- **widget:** fix iframe issues ([#7298](https://github.com/cowprotocol/cowswap/issues/7298)) ([3f7094d](https://github.com/cowprotocol/cowswap/commit/3f7094df6389c01bdda515b645b58dcc0b292253))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/balances-and-allowances bumped to 3.0.8
    - @cowprotocol/hook-dapp-lib bumped to 2.0.13
    - @cowprotocol/iframe-transport bumped to 2.0.13
    - @cowprotocol/multicall bumped to 3.0.7
    - @cowprotocol/permit-utils bumped to 3.0.5
    - @cowprotocol/wallet bumped to 3.0.7
    - @cowprotocol/widget-lib bumped to 2.2.5

## [3.4.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.3.3...cowswap-v3.4.0) (2026-04-08)

### ✨ Features

- handle xstock buy min amount ([#7199](https://github.com/cowprotocol/cowswap/issues/7199)) ([706fd63](https://github.com/cowprotocol/cowswap/commit/706fd63fbe016cc6a43faadac68160047cc50d8c))
- improve error reporting on approve/swap ([#7176](https://github.com/cowprotocol/cowswap/issues/7176)) ([306ee92](https://github.com/cowprotocol/cowswap/commit/306ee9272))
- NEAR btc/sol token list support ([#7180](https://github.com/cowprotocol/cowswap/issues/7180)) ([a8da98b](https://github.com/cowprotocol/cowswap/commit/a8da98bae))

### 🐛 Bug Fixes

- disable hover transform on swap arrow during quote loading ([#7132](https://github.com/cowprotocol/cowswap/issues/7132)) ([#7171](https://github.com/cowprotocol/cowswap/issues/7171)) ([091ceab](https://github.com/cowprotocol/cowswap/commit/091ceabf1))
- preserve isCancelling flag when API re-fetches ([#7162](https://github.com/cowprotocol/cowswap/issues/7162)) ([5b8a5ea](https://github.com/cowprotocol/cowswap/commit/5b8a5ea06))
- update sdk version with fixes for addresses ([#7166](https://github.com/cowprotocol/cowswap/issues/7166)) ([8192f79](https://github.com/cowprotocol/cowswap/commit/8192f795b))
- **ui:** fix slippage not being editable while auto slippage is loading ([#7153](https://github.com/cowprotocol/cowswap/issues/7153)) ([f3049a9](https://github.com/cowprotocol/cowswap/commit/f3049a947))
- **account:** open account proxy link in new tab when in widget mode ([#7182](https://github.com/cowprotocol/cowswap/issues/7182)) ([8a130a1](https://github.com/cowprotocol/cowswap/commit/8a130a17d))
- display network selector for SC wallets ([#7144](https://github.com/cowprotocol/cowswap/issues/7144)) ([f17e9bc](https://github.com/cowprotocol/cowswap/commit/f17e9bc52))
- remove some console errors due to SVG/HTML attributes ([#7203](https://github.com/cowprotocol/cowswap/issues/7203)) ([c423a10](https://github.com/cowprotocol/cowswap/commit/c423a10c5))
- quick patch for 310 error (rendered more hooks than during...) ([#7208](https://github.com/cowprotocol/cowswap/issues/7208)) ([d47aa7f](https://github.com/cowprotocol/cowswap/commit/d47aa7f5b))
- **affiliate:** replace useWalletInfo chainId usage with useWalletChainId ([#7230](https://github.com/cowprotocol/cowswap/issues/7230)) ([85a7d06](https://github.com/cowprotocol/cowswap/commit/85a7d0686))
- always use AlertTriangle, not alertCircle ([#7206](https://github.com/cowprotocol/cowswap/issues/7206)) ([19378d4](https://github.com/cowprotocol/cowswap/commit/19378d460))
- reset trade confirm state on unmount to allow surplus modal on account pages ([#7213](https://github.com/cowprotocol/cowswap/issues/7213)) ([b8d38ed](https://github.com/cowprotocol/cowswap/commit/b8d38ed16))
- replace CompactIconTooltip with HoverTooltip for improved consistency ([#7264](https://github.com/cowprotocol/cowswap/issues/7264)) ([56e239b](https://github.com/cowprotocol/cowswap/commit/56e239b2a))
- **widget:** hideRecentTokens causing tokens to disappear ([#7267](https://github.com/cowprotocol/cowswap/issues/7267)) ([0d67902](https://github.com/cowprotocol/cowswap/commit/0d6790289117c122fdb862ba0151da80837a8ede))
- **widget:** preserve hooksEnabled flag after navigation ([#7260](https://github.com/cowprotocol/cowswap/issues/7260)) ([ab54b30](https://github.com/cowprotocol/cowswap/commit/ab54b3048))

### 🔧 Miscellaneous

- remove ink feature flag ([#7220](https://github.com/cowprotocol/cowswap/issues/7220)) ([0c8f326](https://github.com/cowprotocol/cowswap/commit/0c8f32658))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.5
    - @cowprotocol/assets bumped to 2.2.1
    - @cowprotocol/balances-and-allowances bumped to 3.0.7
    - @cowprotocol/common-const bumped to 3.0.4
    - @cowprotocol/common-hooks bumped to 3.0.4
    - @cowprotocol/common-utils bumped to 3.0.4
    - @cowprotocol/core bumped to 3.0.4
    - @cowprotocol/ens bumped to 3.0.4
    - @cowprotocol/events bumped to 4.1.2
    - @cowprotocol/hook-dapp-lib bumped to 2.0.12
    - @cowprotocol/iframe-transport bumped to 2.0.12
    - @cowprotocol/multicall bumped to 3.0.6
    - @cowprotocol/permit-utils bumped to 3.0.4
    - @cowprotocol/snackbars bumped to 2.0.16
    - @cowprotocol/tokens bumped to 3.2.0
    - @cowprotocol/types bumped to 4.1.2
    - @cowprotocol/ui bumped to 3.1.3
    - @cowprotocol/wallet bumped to 3.0.6
    - @cowprotocol/wallet-provider bumped to 2.1.12
    - @cowprotocol/widget-lib bumped to 2.2.4

## [3.3.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.3.2...cowswap-v3.3.3) (2026-04-07)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 2.2.3

## [3.3.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.3.1...cowswap-v3.3.2) (2026-04-07)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 2.2.2

## [3.3.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.3.0...cowswap-v3.3.1) (2026-04-07)

### 🐛 Bug Fixes

- fix bridging for affiliates ([#7263](https://github.com/cowprotocol/cowswap/issues/7263)) ([26f1ea4](https://github.com/cowprotocol/cowswap/commit/26f1ea451aa07f6e2d8bcb9918b95771150fac3b))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.4
    - @cowprotocol/balances-and-allowances bumped to 3.0.6
    - @cowprotocol/common-const bumped to 3.0.3
    - @cowprotocol/common-hooks bumped to 3.0.3
    - @cowprotocol/common-utils bumped to 3.0.3
    - @cowprotocol/core bumped to 3.0.3
    - @cowprotocol/ens bumped to 3.0.3
    - @cowprotocol/events bumped to 4.1.1
    - @cowprotocol/hook-dapp-lib bumped to 2.0.11
    - @cowprotocol/iframe-transport bumped to 2.0.11
    - @cowprotocol/multicall bumped to 3.0.5
    - @cowprotocol/permit-utils bumped to 3.0.3
    - @cowprotocol/snackbars bumped to 2.0.15
    - @cowprotocol/tokens bumped to 3.1.2
    - @cowprotocol/types bumped to 4.1.1
    - @cowprotocol/ui bumped to 3.1.2
    - @cowprotocol/wallet bumped to 3.0.5
    - @cowprotocol/wallet-provider bumped to 2.1.11
    - @cowprotocol/widget-lib bumped to 2.2.1

## [3.3.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.2.1...cowswap-v3.3.0) (2026-04-06)

### ✨ Features

- **affiliate:** show the exact updated at ([#7169](https://github.com/cowprotocol/cowswap/issues/7169)) ([48c452a](https://github.com/cowprotocol/cowswap/commit/48c452acbb42ca08ab769427a77910719dbc4107))
- **widget:** add onReady callback to widget initialization ([#7255](https://github.com/cowprotocol/cowswap/issues/7255)) ([0279aac](https://github.com/cowprotocol/cowswap/commit/0279aacbbe610bbe0cfe66597bd04ebc89bab55c))
- **widget:** allow hiding post trading tips ([#7256](https://github.com/cowprotocol/cowswap/issues/7256)) ([b484ad1](https://github.com/cowprotocol/cowswap/commit/b484ad162fb0834556dd14fcb99fd0cadbfcfaa3))

### 🐛 Bug Fixes

- **widget:** restrict token search to current token lists if set ([#7254](https://github.com/cowprotocol/cowswap/issues/7254)) ([3644dd0](https://github.com/cowprotocol/cowswap/commit/3644dd0548e8c4f2506b5566224c838923b34079))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/balances-and-allowances bumped to 3.0.5
    - @cowprotocol/tokens bumped to 3.1.1
    - @cowprotocol/widget-lib bumped to 2.2.0

## [3.2.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.2.0...cowswap-v3.2.1) (2026-04-03)

### 🐛 Bug Fixes

- **widget:** hooks preventing trading on older versions ([#7249](https://github.com/cowprotocol/cowswap/issues/7249)) ([120e840](https://github.com/cowprotocol/cowswap/commit/120e8402fcbdc95677aa32bc247b55bc12970257))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 2.1.1

## [3.2.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.1.0...cowswap-v3.2.0) (2026-04-02)

### ✨ Features

- **widget:** control available tokens to select to sell or buy ([#7201](https://github.com/cowprotocol/cowswap/issues/7201)) ([7a74e24](https://github.com/cowprotocol/cowswap/commit/7a74e242deee18b47b36aaf5efefa0d4fb108973))
- **widget:** control trading with price impact ([#7202](https://github.com/cowprotocol/cowswap/issues/7202)) ([3af7bf1](https://github.com/cowprotocol/cowswap/commit/3af7bf125aa404ac4bb30b21950eab3ee5b68067))
- **widget:** hook wallet interactions ([#7228](https://github.com/cowprotocol/cowswap/issues/7228)) ([681b1d7](https://github.com/cowprotocol/cowswap/commit/681b1d7e77a1fc7bc03063345f71a81169691c53))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.3
    - @cowprotocol/balances-and-allowances bumped to 3.0.4
    - @cowprotocol/events bumped to 4.1.0
    - @cowprotocol/multicall bumped to 3.0.4
    - @cowprotocol/snackbars bumped to 2.0.14
    - @cowprotocol/tokens bumped to 3.1.0
    - @cowprotocol/ui bumped to 3.1.1
    - @cowprotocol/wallet bumped to 3.0.4
    - @cowprotocol/widget-lib bumped to 2.1.0

## [3.1.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.0.5...cowswap-v3.1.0) (2026-04-02)

### ✨ Features

- **affiliate:** add affiliate program page to cow-fi ([#7232](https://github.com/cowprotocol/cowswap/issues/7232)) ([fbf93d7](https://github.com/cowprotocol/cowswap/commit/fbf93d71b6c423d3378eb9b7d51ab09082f770a9))

### 🐛 Bug Fixes

- **affiliate:** unit tests ([4b59489](https://github.com/cowprotocol/cowswap/commit/4b594896e1434043edff56216f262153cbaf9d4a))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/assets bumped to 2.2.0
    - @cowprotocol/balances-and-allowances bumped to 3.0.3
    - @cowprotocol/multicall bumped to 3.0.3
    - @cowprotocol/snackbars bumped to 2.0.13
    - @cowprotocol/tokens bumped to 3.0.3
    - @cowprotocol/ui bumped to 3.1.0
    - @cowprotocol/wallet bumped to 3.0.3

## [3.0.5](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.0.4...cowswap-v3.0.5) (2026-03-20)

### 🐛 Bug Fixes

- **affiliate:** improve expired/canceled order check ([#7193](https://github.com/cowprotocol/cowswap/issues/7193)) ([bb5bdf3](https://github.com/cowprotocol/cowswap/commit/bb5bdf3fcdd8ad6d86136d70bb52ba87a69a52ce))
- **affiliate:** show invalid code msg in trade form ([#7187](https://github.com/cowprotocol/cowswap/issues/7187)) ([7ca10f9](https://github.com/cowprotocol/cowswap/commit/7ca10f968b931290d242741f9e34c5fec6facd66))

## [3.0.4](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.0.3...cowswap-v3.0.4) (2026-03-19)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.2
    - @cowprotocol/balances-and-allowances bumped to 3.0.2
    - @cowprotocol/common-const bumped to 3.0.2
    - @cowprotocol/common-hooks bumped to 3.0.2
    - @cowprotocol/common-utils bumped to 3.0.2
    - @cowprotocol/core bumped to 3.0.2
    - @cowprotocol/ens bumped to 3.0.2
    - @cowprotocol/events bumped to 4.0.2
    - @cowprotocol/hook-dapp-lib bumped to 2.0.10
    - @cowprotocol/iframe-transport bumped to 2.0.10
    - @cowprotocol/multicall bumped to 3.0.2
    - @cowprotocol/permit-utils bumped to 3.0.2
    - @cowprotocol/snackbars bumped to 2.0.12
    - @cowprotocol/tokens bumped to 3.0.2
    - @cowprotocol/types bumped to 4.1.0
    - @cowprotocol/ui bumped to 3.0.2
    - @cowprotocol/wallet bumped to 3.0.2
    - @cowprotocol/wallet-provider bumped to 2.1.10
    - @cowprotocol/widget-lib bumped to 2.0.2

## [3.0.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.0.2...cowswap-v3.0.3) (2026-03-19)

### 🔧 Miscellaneous

- update changelog ([#7183](https://github.com/cowprotocol/cowswap/issues/7183)) ([2595d59](https://github.com/cowprotocol/cowswap/commit/2595d5925a58ba60d755549d82aabb1728defc9e))

## [3.0.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.0.1...cowswap-v3.0.2) (2026-03-18)

### ✨ Features

- add btc/sol as destination chains in UI ([#7150](https://github.com/cowprotocol/cowswap/issues/7150)) ([95c004e](https://github.com/cowprotocol/cowswap/commit/95c004e77b5b7c8ccd105a334cff945c0d9dbb24))
- add loading state for Affiliate Trader and update ineligible illustration ([#7102](https://github.com/cowprotocol/cowswap/issues/7102)) ([e77048e](https://github.com/cowprotocol/cowswap/commit/e77048ec55d5a5db902727b7fbfcfbfb105a828a))
- add useWalletSessionDuration hook to track wallet session duration ([#7019](https://github.com/cowprotocol/cowswap/issues/7019)) ([f1f3baf](https://github.com/cowprotocol/cowswap/commit/f1f3bafe00ad722db4cda442e38e0fca94148e4e))
- **affiliate:** add AffiliateTraderHeaderButton ([#7161](https://github.com/cowprotocol/cowswap/issues/7161)) ([0541130](https://github.com/cowprotocol/cowswap/commit/054113074064fff5f1c43a481a0702a326debbb9))
- **affiliate:** improve order checking for both eligiblity and ref code recovery ([#7111](https://github.com/cowprotocol/cowswap/issues/7111)) ([af8e99c](https://github.com/cowprotocol/cowswap/commit/af8e99cfc8d60f7ed9f27379ed9ecfc21f9029b6))
- **affiliate:** link to explorer if ineligible ([#7140](https://github.com/cowprotocol/cowswap/issues/7140)) ([fc9476e](https://github.com/cowprotocol/cowswap/commit/fc9476edc724d40788c09af850dbe0952d208680))
- **affiliate:** see partner stats on all networks ([#7137](https://github.com/cowprotocol/cowswap/issues/7137)) ([0e91789](https://github.com/cowprotocol/cowswap/commit/0e9178946f01be2ed6941ca5b3de2f4ad736b913))
- **affiliate:** show expired state in my rewards ([#7116](https://github.com/cowprotocol/cowswap/issues/7116)) ([ada1ced](https://github.com/cowprotocol/cowswap/commit/ada1ced73c4f33bf2a79ffd2f4dfcbbae861d587))
- **affiliate:** show total referrals & fix active referrals ([#7139](https://github.com/cowprotocol/cowswap/issues/7139)) ([e2ba19b](https://github.com/cowprotocol/cowswap/commit/e2ba19be1467a4f1c1a0f7c8e984bcdba5cee237))
- create @cowprotocol/currency lib with uniswap export ([#7110](https://github.com/cowprotocol/cowswap/issues/7110)) ([7eab49b](https://github.com/cowprotocol/cowswap/commit/7eab49b27985bdc5ae0cd831243fa0ad9e8db920))
- implement uniswap-sdk entities ([#7117](https://github.com/cowprotocol/cowswap/issues/7117)) ([20a0d2f](https://github.com/cowprotocol/cowswap/commit/20a0d2f5143fdc4f14b392775ae2ccb4b2a00022))
- remove xstocks list ff & add the same custom error for xstocks for weekend ([#7119](https://github.com/cowprotocol/cowswap/issues/7119)) ([4135404](https://github.com/cowprotocol/cowswap/commit/413540470a8b08a74d4e9077501493504fc74cd7))
- show tooltip if linked since & rewards end dates are missing ([#7107](https://github.com/cowprotocol/cowswap/issues/7107)) ([7acd0d1](https://github.com/cowprotocol/cowswap/commit/7acd0d1b5333b1ebfb1e0b3ddd64d56dce91e6a1))
- update settlement and vault relayer contracts staging ([#7083](https://github.com/cowprotocol/cowswap/issues/7083)) ([3c449d3](https://github.com/cowprotocol/cowswap/commit/3c449d35952bb90cc5d26d8717e7f5da0c1a7f0d))

### 🐛 Bug Fixes

- **affiliate:** disable submit button if payout confirmation missing ([#7115](https://github.com/cowprotocol/cowswap/issues/7115)) ([259ac09](https://github.com/cowprotocol/cowswap/commit/259ac098ce5e76b09d93a6df7d877bbad72ecfe3))
- **affiliate:** dont require a code for connecting wallet ([#7138](https://github.com/cowprotocol/cowswap/issues/7138)) ([0243d61](https://github.com/cowprotocol/cowswap/commit/0243d6166d0ff16de76e2e9576cde21939bbef44))
- check supported network in correlated tokens ([#7142](https://github.com/cowprotocol/cowswap/issues/7142)) ([76e003c](https://github.com/cowprotocol/cowswap/commit/76e003cce30e4d82f0e3c130cc67dfae5f460410))
- **quotes:** Fix stale quotes ([#7145](https://github.com/cowprotocol/cowswap/issues/7145)) ([cb3bec5](https://github.com/cowprotocol/cowswap/commit/cb3bec531dc789f5d29f5e8f06412f726a9a7c2c))
- trigger release ([#7178](https://github.com/cowprotocol/cowswap/issues/7178)) ([3753588](https://github.com/cowprotocol/cowswap/commit/375358892dad51cee54e5e1c152ffb51e46581fb))
- **twap:** display part sell amount before all fees ([#7147](https://github.com/cowprotocol/cowswap/issues/7147)) ([abdd6ee](https://github.com/cowprotocol/cowswap/commit/abdd6eef55b81a51ef920cff6c6544ff34d1ce2a))
- update next payout message ([#7165](https://github.com/cowprotocol/cowswap/issues/7165)) ([0cf0c62](https://github.com/cowprotocol/cowswap/commit/0cf0c62fcb80d0e08f1776ad89a6ceda82ed1f62))
- **widget:** enhance error type processing ([#7114](https://github.com/cowprotocol/cowswap/issues/7114)) ([8ebb7cd](https://github.com/cowprotocol/cowswap/commit/8ebb7cdd21cc27384d994ffed8b19ff4af04c561))

### ♻️ Refactoring

- **affiliate:** enhance Donut component rendering and styling ([#7154](https://github.com/cowprotocol/cowswap/issues/7154)) ([d79b0ba](https://github.com/cowprotocol/cowswap/commit/d79b0ba952010aeedb3309632f52a2e44b4763b1))
- replace address.toLowerCase() with getAddressKey/areAddressesEqual ([#7143](https://github.com/cowprotocol/cowswap/issues/7143)) ([592ecdc](https://github.com/cowprotocol/cowswap/commit/592ecdcb519921a17c1f864756c85ff29e565232))

### 🔧 Miscellaneous

- add orderbook api version to footer ([#7124](https://github.com/cowprotocol/cowswap/issues/7124)) ([4834541](https://github.com/cowprotocol/cowswap/commit/48345410ce3943b2f5c79f6f9543aea184aa70c6))
- **account:** remove native token balance ([#7152](https://github.com/cowprotocol/cowswap/issues/7152)) ([ceaf1f8](https://github.com/cowprotocol/cowswap/commit/ceaf1f8ec9d555a7f8446597f6c130dc5bda5bc4))
- **affiliate:** address feedback from testing ([#7159](https://github.com/cowprotocol/cowswap/issues/7159)) ([c1c8dba](https://github.com/cowprotocol/cowswap/commit/c1c8dbae5250c97c920b8cbd67a168556e7272d7))

## [3.0.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v3.0.0...cowswap-v3.0.1) (2026-03-18)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.1
    - @cowprotocol/balances-and-allowances bumped to 3.0.1
    - @cowprotocol/common-const bumped to 3.0.1
    - @cowprotocol/common-hooks bumped to 3.0.1
    - @cowprotocol/common-utils bumped to 3.0.1
    - @cowprotocol/core bumped to 3.0.1
    - @cowprotocol/ens bumped to 3.0.1
    - @cowprotocol/events bumped to 4.0.1
    - @cowprotocol/hook-dapp-lib bumped to 2.0.9
    - @cowprotocol/iframe-transport bumped to 2.0.9
    - @cowprotocol/multicall bumped to 3.0.1
    - @cowprotocol/permit-utils bumped to 3.0.1
    - @cowprotocol/snackbars bumped to 2.0.11
    - @cowprotocol/tokens bumped to 3.0.1
    - @cowprotocol/types bumped to 4.0.1
    - @cowprotocol/ui bumped to 3.0.1
    - @cowprotocol/wallet bumped to 3.0.1
    - @cowprotocol/wallet-provider bumped to 2.1.9
    - @cowprotocol/widget-lib bumped to 2.0.1

## [3.0.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.6.0...cowswap-v3.0.0) (2026-03-11)

### ⚠ BREAKING CHANGES

- Remove support for Lens network ([#7128](https://github.com/cowprotocol/cowswap/issues/7128))

### ✨ Features

- implement dynamic navigation items based on solvers feature flag ([#7126](https://github.com/cowprotocol/cowswap/issues/7126)) ([eba8bf9](https://github.com/cowprotocol/cowswap/commit/eba8bf938c07d70d0cea76cec6628fc5bd9c25f9))
- remove support for Lens network ([#7128](https://github.com/cowprotocol/cowswap/issues/7128)) ([ffdd36d](https://github.com/cowprotocol/cowswap/commit/ffdd36db765eb1feb7fc675347de40b1e6df2bdd))

### 🐛 Bug Fixes

- **swap-n-bridge:** winning solver order ([#7125](https://github.com/cowprotocol/cowswap/issues/7125)) ([8b03b06](https://github.com/cowprotocol/cowswap/commit/8b03b06d61e018b8a04b69b58a285e0efb86939a))

### 🔧 Miscellaneous

- **hotfix:** 2026-03-10 ([8c831f7](https://github.com/cowprotocol/cowswap/commit/8c831f70685c058f460d7a0fabbf2941163b9fba))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.0
    - @cowprotocol/balances-and-allowances bumped to 3.0.0
    - @cowprotocol/common-const bumped to 3.0.0
    - @cowprotocol/common-hooks bumped to 3.0.0
    - @cowprotocol/common-utils bumped to 3.0.0
    - @cowprotocol/core bumped to 3.0.0
    - @cowprotocol/ens bumped to 3.0.0
    - @cowprotocol/events bumped to 4.0.0
    - @cowprotocol/hook-dapp-lib bumped to 2.0.8
    - @cowprotocol/iframe-transport bumped to 2.0.8
    - @cowprotocol/multicall bumped to 3.0.0
    - @cowprotocol/permit-utils bumped to 3.0.0
    - @cowprotocol/snackbars bumped to 2.0.10
    - @cowprotocol/tokens bumped to 3.0.0
    - @cowprotocol/types bumped to 4.0.0
    - @cowprotocol/ui bumped to 3.0.0
    - @cowprotocol/wallet bumped to 3.0.0
    - @cowprotocol/wallet-provider bumped to 2.1.8
    - @cowprotocol/widget-lib bumped to 2.0.0

## [2.6.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.5.0...cowswap-v2.6.0) (2026-03-10)

### ✨ Features

- add speech bubble notifications ([#7066](https://github.com/cowprotocol/cowswap/issues/7066)) ([e3af630](https://github.com/cowprotocol/cowswap/commit/e3af630db0e0e6a27f4661ecc77c21071721b3a7))
- affiliate program ([#6793](https://github.com/cowprotocol/cowswap/issues/6793)) ([7b93702](https://github.com/cowprotocol/cowswap/commit/7b937020ad4209ece2d3d38972e8aaf722e0dbcf))
- **explorer:** add solvers page and integrate solvers info fetching ([#7037](https://github.com/cowprotocol/cowswap/issues/7037)) ([2d14185](https://github.com/cowprotocol/cowswap/commit/2d14185ce7e0742713afbd935729d652ee31b83c))
- integrate non-evm sdk changes ([#7085](https://github.com/cowprotocol/cowswap/issues/7085)) ([674602e](https://github.com/cowprotocol/cowswap/commit/674602e19bd97197a98733da51cda186d256384e))

### 🐛 Bug Fixes

- **affiliate:** ref code recovery ([#7099](https://github.com/cowprotocol/cowswap/issues/7099)) ([4d89c00](https://github.com/cowprotocol/cowswap/commit/4d89c00a377bb51502c9c0ac44d6d8a41acdea65))
- empty space on the bridge confirm modal ([#7097](https://github.com/cowprotocol/cowswap/issues/7097)) ([376db96](https://github.com/cowprotocol/cowswap/commit/376db96e530be2949316ba288cae53fdd3804cc8))
- Fix Hooks token and network selection ([#7086](https://github.com/cowprotocol/cowswap/issues/7086)) ([1dd236f](https://github.com/cowprotocol/cowswap/commit/1dd236fb1029aecb017c7442f86e9a59ae61a5bb))
- **notifications:** fix Telegram authentication checks ([#7090](https://github.com/cowprotocol/cowswap/issues/7090)) ([4b30bc1](https://github.com/cowprotocol/cowswap/commit/4b30bc141fafd0f41ba9a6e68b6ff946e737c6a7))
- recommended slippage styling ([#7096](https://github.com/cowprotocol/cowswap/issues/7096)) ([c85226b](https://github.com/cowprotocol/cowswap/commit/c85226b02d247ca721777fc8c859552f4e7712d3))
- return back missing spaces ([#7091](https://github.com/cowprotocol/cowswap/issues/7091)) ([a7ecc31](https://github.com/cowprotocol/cowswap/commit/a7ecc313bbfd41b1da6f2f8bc3e85a6a0c453daa))
- use correct amounts to sign instead of afterSlippage ([#7022](https://github.com/cowprotocol/cowswap/issues/7022)) ([b1020c4](https://github.com/cowprotocol/cowswap/commit/b1020c44615b49c5f05f0a6dcf0d21b96b628846))

### ♻️ Refactoring

- affiliate account page styles ([#7082](https://github.com/cowprotocol/cowswap/issues/7082)) ([2732641](https://github.com/cowprotocol/cowswap/commit/2732641790dc053dc874b75d636c1428727b8cf1))

### 🔧 Miscellaneous

- **release:** 2026-03-04 ([5612b59](https://github.com/cowprotocol/cowswap/commit/5612b59d690f9081e62d9efc5ea80774428f0366))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.4.0
    - @cowprotocol/assets bumped to 2.1.0
    - @cowprotocol/balances-and-allowances bumped to 2.4.0
    - @cowprotocol/common-const bumped to 2.4.0
    - @cowprotocol/common-hooks bumped to 2.4.0
    - @cowprotocol/common-utils bumped to 2.4.0
    - @cowprotocol/core bumped to 2.5.0
    - @cowprotocol/ens bumped to 2.4.0
    - @cowprotocol/events bumped to 3.4.0
    - @cowprotocol/hook-dapp-lib bumped to 2.0.7
    - @cowprotocol/iframe-transport bumped to 2.0.7
    - @cowprotocol/multicall bumped to 2.4.0
    - @cowprotocol/permit-utils bumped to 2.4.0
    - @cowprotocol/snackbars bumped to 2.0.9
    - @cowprotocol/tokens bumped to 2.5.0
    - @cowprotocol/types bumped to 3.4.0
    - @cowprotocol/ui bumped to 2.4.0
    - @cowprotocol/wallet bumped to 2.4.0
    - @cowprotocol/wallet-provider bumped to 2.1.7
    - @cowprotocol/widget-lib bumped to 1.3.0

## [2.5.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.4.0...cowswap-v2.5.0) (2026-02-25)

### ✨ Features

- add xstocks token list ([#7073](https://github.com/cowprotocol/cowswap/issues/7073)) ([f532f26](https://github.com/cowprotocol/cowswap/commit/f532f26aa0d87ee32cac3d5be7ab9ab5f28abb02))

### 🐛 Bug Fixes

- prevent input focus when max button is clicked ([#7075](https://github.com/cowprotocol/cowswap/issues/7075)) ([5dccd02](https://github.com/cowprotocol/cowswap/commit/5dccd025b854737547be73144eaf40c1a81bccca))
- **widget:** apply theme mode from parameters ([6c3125d](https://github.com/cowprotocol/cowswap/commit/6c3125dd09968513e9de3005b5d820d6d1eaa073))
- **widget:** apply theme mode from parameters ([64f498a](https://github.com/cowprotocol/cowswap/commit/64f498a4ba20e30c79ee62aa5f6a434f92d2a26f))

### ♻️ Refactoring

- update quote ID formatting to support ellipsis for long IDs ([#7076](https://github.com/cowprotocol/cowswap/issues/7076)) ([2267fbb](https://github.com/cowprotocol/cowswap/commit/2267fbb917cfdc2ae7292223faac6f5a3ee61212))

### 🔧 Miscellaneous

- main -&gt; dev ([9c6611e](https://github.com/cowprotocol/cowswap/commit/9c6611e90a4b23e23f6aaadc513de3c6d7f3b562))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.3.2
    - @cowprotocol/balances-and-allowances bumped to 2.3.2
    - @cowprotocol/common-const bumped to 2.3.2
    - @cowprotocol/common-hooks bumped to 2.3.2
    - @cowprotocol/common-utils bumped to 2.3.2
    - @cowprotocol/core bumped to 2.4.0
    - @cowprotocol/ens bumped to 2.3.2
    - @cowprotocol/events bumped to 3.3.2
    - @cowprotocol/hook-dapp-lib bumped to 2.0.6
    - @cowprotocol/iframe-transport bumped to 2.0.6
    - @cowprotocol/multicall bumped to 2.3.2
    - @cowprotocol/permit-utils bumped to 2.3.2
    - @cowprotocol/snackbars bumped to 2.0.8
    - @cowprotocol/tokens bumped to 2.4.0
    - @cowprotocol/types bumped to 3.3.2
    - @cowprotocol/ui bumped to 2.3.2
    - @cowprotocol/wallet bumped to 2.3.2
    - @cowprotocol/wallet-provider bumped to 2.1.6
    - @cowprotocol/widget-lib bumped to 1.2.2

## [2.4.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.3.0...cowswap-v2.4.0) (2026-02-24)

### ✨ Features

- added quote metadata ([#7035](https://github.com/cowprotocol/cowswap/issues/7035)) ([c536571](https://github.com/cowprotocol/cowswap/commit/c536571034cccec758ffa63d5b7044165f5400cb))
- main into dev ([6852cae](https://github.com/cowprotocol/cowswap/commit/6852caee9ba835609910efee5f9b0d450cd68f19))
- update lang ([ec6d2eb](https://github.com/cowprotocol/cowswap/commit/ec6d2eb6039628b8d2dd6456b0b13a323babb6cf))

### 🐛 Bug Fixes

- add id for swap with wrapped ([#7065](https://github.com/cowprotocol/cowswap/issues/7065)) ([c5deea8](https://github.com/cowprotocol/cowswap/commit/c5deea84806f65ee75b9770e365e7e2a57acb86d))
- fetch missing part orders ([#7020](https://github.com/cowprotocol/cowswap/issues/7020)) ([0df7b00](https://github.com/cowprotocol/cowswap/commit/0df7b000670911196fe0ba86bf21804f032c46e3))
- preserve widget theme ([#7071](https://github.com/cowprotocol/cowswap/issues/7071)) ([4948e2d](https://github.com/cowprotocol/cowswap/commit/4948e2dce80423469b3f383bee0b341e5dcda50f))
- **swap:** fix swap/confirm label on button ([#7063](https://github.com/cowprotocol/cowswap/issues/7063)) ([c4c6dbe](https://github.com/cowprotocol/cowswap/commit/c4c6dbe8e017c22f5d33315cae7d9aa76cd40076))

### 📚 Documentation

- enhance AGENTS.md with branch-scoped enforcement protocol and architecture principles ([#7036](https://github.com/cowprotocol/cowswap/issues/7036)) ([3f678e7](https://github.com/cowprotocol/cowswap/commit/3f678e7d8134cbcf7a347d5da79e0621b130e289))

### 🔧 Miscellaneous

- merge main into dev 23 02 ([#7062](https://github.com/cowprotocol/cowswap/issues/7062)) ([ac48c9c](https://github.com/cowprotocol/cowswap/commit/ac48c9c83284c6228ba71392edc1c1e0483b53ff))
- release 23-02 ([bab3bf6](https://github.com/cowprotocol/cowswap/commit/bab3bf640c5b0eacc7ead017ea68ab1eb1687aab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.3.1
    - @cowprotocol/balances-and-allowances bumped to 2.3.1
    - @cowprotocol/common-const bumped to 2.3.1
    - @cowprotocol/common-hooks bumped to 2.3.1
    - @cowprotocol/common-utils bumped to 2.3.1
    - @cowprotocol/core bumped to 2.3.1
    - @cowprotocol/ens bumped to 2.3.1
    - @cowprotocol/events bumped to 3.3.1
    - @cowprotocol/hook-dapp-lib bumped to 2.0.5
    - @cowprotocol/iframe-transport bumped to 2.0.5
    - @cowprotocol/multicall bumped to 2.3.1
    - @cowprotocol/permit-utils bumped to 2.3.1
    - @cowprotocol/snackbars bumped to 2.0.7
    - @cowprotocol/tokens bumped to 2.3.1
    - @cowprotocol/types bumped to 3.3.1
    - @cowprotocol/ui bumped to 2.3.1
    - @cowprotocol/wallet bumped to 2.3.1
    - @cowprotocol/wallet-provider bumped to 2.1.5
    - @cowprotocol/widget-lib bumped to 1.2.1

## [2.3.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.2.3...cowswap-v2.3.0) (2026-02-20)

### ✨ Features

- **chains:** disable Lens and support deprecating networks ([#7028](https://github.com/cowprotocol/cowswap/issues/7028)) ([c12d6c2](https://github.com/cowprotocol/cowswap/commit/c12d6c21ad69258c587378add9da86d72ff755b2))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.3.0
    - @cowprotocol/balances-and-allowances bumped to 2.3.0
    - @cowprotocol/common-const bumped to 2.3.0
    - @cowprotocol/common-hooks bumped to 2.3.0
    - @cowprotocol/common-utils bumped to 2.3.0
    - @cowprotocol/core bumped to 2.3.0
    - @cowprotocol/ens bumped to 2.3.0
    - @cowprotocol/events bumped to 3.3.0
    - @cowprotocol/hook-dapp-lib bumped to 2.0.4
    - @cowprotocol/iframe-transport bumped to 2.0.4
    - @cowprotocol/multicall bumped to 2.3.0
    - @cowprotocol/permit-utils bumped to 2.3.0
    - @cowprotocol/snackbars bumped to 2.0.6
    - @cowprotocol/tokens bumped to 2.3.0
    - @cowprotocol/types bumped to 3.3.0
    - @cowprotocol/ui bumped to 2.3.0
    - @cowprotocol/wallet bumped to 2.3.0
    - @cowprotocol/wallet-provider bumped to 2.1.4
    - @cowprotocol/widget-lib bumped to 1.2.0

## [2.2.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.2.2...cowswap-v2.2.3) (2026-02-18)

### 🐛 Bug Fixes

- **twap:** apply price protection to trade ([#7031](https://github.com/cowprotocol/cowswap/issues/7031)) ([424171d](https://github.com/cowprotocol/cowswap/commit/424171d0416d7a69452d8bb850069ee9e327e40d))

## [2.2.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.2.1...cowswap-v2.2.2) (2026-02-17)

### 🐛 Bug Fixes

- **ink:** move usdc back to ink favorites ([#7024](https://github.com/cowprotocol/cowswap/issues/7024)) ([cec6c39](https://github.com/cowprotocol/cowswap/commit/cec6c39d85d27d30a7fe4607065ccf60cfde4fa6))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.2.2
    - @cowprotocol/balances-and-allowances bumped to 2.2.2
    - @cowprotocol/common-const bumped to 2.2.2
    - @cowprotocol/common-hooks bumped to 2.2.2
    - @cowprotocol/common-utils bumped to 2.2.2
    - @cowprotocol/core bumped to 2.2.2
    - @cowprotocol/ens bumped to 2.2.2
    - @cowprotocol/multicall bumped to 2.2.2
    - @cowprotocol/snackbars bumped to 2.0.5
    - @cowprotocol/tokens bumped to 2.2.2
    - @cowprotocol/ui bumped to 2.2.2
    - @cowprotocol/wallet bumped to 2.2.2
    - @cowprotocol/wallet-provider bumped to 2.1.3

## [2.2.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.2.0...cowswap-v2.2.1) (2026-02-16)

### 🐛 Bug Fixes

- **ink:** add USDC.e to Ink ([#7017](https://github.com/cowprotocol/cowswap/issues/7017)) ([ed2245f](https://github.com/cowprotocol/cowswap/commit/ed2245ff35f36c60dd48cae00bd3ba35aa9cfd57))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.2.1
    - @cowprotocol/balances-and-allowances bumped to 2.2.1
    - @cowprotocol/common-const bumped to 2.2.1
    - @cowprotocol/common-hooks bumped to 2.2.1
    - @cowprotocol/common-utils bumped to 2.2.1
    - @cowprotocol/core bumped to 2.2.1
    - @cowprotocol/ens bumped to 2.2.1
    - @cowprotocol/multicall bumped to 2.2.1
    - @cowprotocol/snackbars bumped to 2.0.4
    - @cowprotocol/tokens bumped to 2.2.1
    - @cowprotocol/ui bumped to 2.2.1
    - @cowprotocol/wallet bumped to 2.2.1
    - @cowprotocol/wallet-provider bumped to 2.1.2

## [2.2.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.1.1...cowswap-v2.2.0) (2026-02-13)

### ✨ Features

- enhance token search results with bridge support ([#6975](https://github.com/cowprotocol/cowswap/issues/6975)) ([90a791b](https://github.com/cowprotocol/cowswap/commit/90a791b74d2a7f98badb88157b1e825e387e6543))

### 🐛 Bug Fixes

- allow claiming GNO vesting after due date ([#7000](https://github.com/cowprotocol/cowswap/issues/7000)) ([b067c06](https://github.com/cowprotocol/cowswap/commit/b067c063e35a17cde5d48b1649fbe05e15e8d634))
- **bridge:** refetch quote when switching manual/auto slippage ([#7008](https://github.com/cowprotocol/cowswap/issues/7008)) ([6cf141f](https://github.com/cowprotocol/cowswap/commit/6cf141f54f25681d13bf697ba34b0703f9927b31))
- **bridge:** use original quote amounts from SDK ([#6974](https://github.com/cowprotocol/cowswap/issues/6974)) ([759edc7](https://github.com/cowprotocol/cowswap/commit/759edc7d8b157e75366f2f4eb0db65af01d02839))
- improve token selection in bridging mode ([#6977](https://github.com/cowprotocol/cowswap/issues/6977)) ([d8f23af](https://github.com/cowprotocol/cowswap/commit/d8f23afc20ef7743cc989753e191ca5ac06b7062))
- preload i18n messages before initial render ([#6969](https://github.com/cowprotocol/cowswap/issues/6969)) ([c426343](https://github.com/cowprotocol/cowswap/commit/c426343e3f566d1aaf6053dd8ed7031c1a1f79a5))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.2.0
    - @cowprotocol/balances-and-allowances bumped to 2.2.0
    - @cowprotocol/common-const bumped to 2.2.0
    - @cowprotocol/common-hooks bumped to 2.2.0
    - @cowprotocol/common-utils bumped to 2.2.0
    - @cowprotocol/core bumped to 2.2.0
    - @cowprotocol/ens bumped to 2.2.0
    - @cowprotocol/events bumped to 3.2.0
    - @cowprotocol/hook-dapp-lib bumped to 2.0.3
    - @cowprotocol/iframe-transport bumped to 2.0.3
    - @cowprotocol/multicall bumped to 2.2.0
    - @cowprotocol/permit-utils bumped to 2.2.0
    - @cowprotocol/snackbars bumped to 2.0.3
    - @cowprotocol/tokens bumped to 2.2.0
    - @cowprotocol/types bumped to 3.2.0
    - @cowprotocol/ui bumped to 2.2.0
    - @cowprotocol/wallet bumped to 2.2.0
    - @cowprotocol/wallet-provider bumped to 2.1.1
    - @cowprotocol/widget-lib bumped to 1.1.2

## [2.1.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.1.0...cowswap-v2.1.1) (2026-02-10)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 1.1.1

## [2.1.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.0.3...cowswap-v2.1.0) (2026-02-05)

### ✨ Features

- **cms:** improve cms requests caching logic ([#6956](https://github.com/cowprotocol/cowswap/issues/6956)) ([4dc4b56](https://github.com/cowprotocol/cowswap/commit/4dc4b56cd371fcf2e8092abbb4447a4c10106b7e))
- new Crowdin updates ([#6961](https://github.com/cowprotocol/cowswap/issues/6961)) ([2dea22b](https://github.com/cowprotocol/cowswap/commit/2dea22b9752e0e15fe7eb288431fd13bbd3e9f32))
- **trade:** upload appData to IPFS before signing ([#6922](https://github.com/cowprotocol/cowswap/issues/6922)) ([cb94104](https://github.com/cowprotocol/cowswap/commit/cb9410470c549bd5453a7933a0a224ba706ec2c2))

### 🐛 Bug Fixes

- **bridge:** make failed bridge orders red ([#6911](https://github.com/cowprotocol/cowswap/issues/6911)) ([58f8abd](https://github.com/cowprotocol/cowswap/commit/58f8abd6ae74b594909d0444ffc31ae06d1b2c48))
- gh issue 6966 re duplicated pending orders ([#6968](https://github.com/cowprotocol/cowswap/issues/6968)) ([aadd4aa](https://github.com/cowprotocol/cowswap/commit/aadd4aa7adc8c36318b704f2bfe15a954e8f9c6f))
- **twap:** upload appData only on prod env ([#6967](https://github.com/cowprotocol/cowswap/issues/6967)) ([dc10054](https://github.com/cowprotocol/cowswap/commit/dc100540971dc45ccc2bd5858c3f1ea4580c7c67))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.1.0
    - @cowprotocol/assets bumped to 2.0.1
    - @cowprotocol/balances-and-allowances bumped to 2.1.0
    - @cowprotocol/common-const bumped to 2.1.0
    - @cowprotocol/common-hooks bumped to 2.1.0
    - @cowprotocol/common-utils bumped to 2.1.0
    - @cowprotocol/core bumped to 2.1.0
    - @cowprotocol/cowswap-abis bumped to 3.0.0
    - @cowprotocol/ens bumped to 2.1.0
    - @cowprotocol/events bumped to 3.1.0
    - @cowprotocol/hook-dapp-lib bumped to 2.0.2
    - @cowprotocol/iframe-transport bumped to 2.0.2
    - @cowprotocol/multicall bumped to 2.1.0
    - @cowprotocol/permit-utils bumped to 2.1.0
    - @cowprotocol/snackbars bumped to 2.0.2
    - @cowprotocol/tokens bumped to 2.1.0
    - @cowprotocol/types bumped to 3.1.0
    - @cowprotocol/ui bumped to 2.1.0
    - @cowprotocol/ui-utils bumped to 2.0.1
    - @cowprotocol/wallet bumped to 2.1.0
    - @cowprotocol/wallet-provider bumped to 2.1.0
    - @cowprotocol/widget-lib bumped to 1.1.0

## [2.0.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.0.2...cowswap-v2.0.3) (2026-02-03)

### Bug Fixes

- **limit-orders:** display correct protocol fee amount ([#6955](https://github.com/cowprotocol/cowswap/issues/6955)) ([076139e](https://github.com/cowprotocol/cowswap/commit/076139e2ef998daccb4d0225c4e2f60cf0a8bac0))

## [2.0.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.0.1...cowswap-v2.0.2) (2026-02-02)

### Bug Fixes

- **protocol-fee:** support decimals in protocol fee ([#6948](https://github.com/cowprotocol/cowswap/issues/6948)) ([a572bbe](https://github.com/cowprotocol/cowswap/commit/a572bbe2899b0a48b2c0891922442a4420f6c3ef))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.0.1
    - @cowprotocol/balances-and-allowances bumped to 2.0.1
    - @cowprotocol/common-const bumped to 2.0.1
    - @cowprotocol/common-hooks bumped to 2.0.1
    - @cowprotocol/common-utils bumped to 2.0.1
    - @cowprotocol/core bumped to 2.0.1
    - @cowprotocol/ens bumped to 2.0.1
    - @cowprotocol/events bumped to 3.0.1
    - @cowprotocol/hook-dapp-lib bumped to 2.0.1
    - @cowprotocol/iframe-transport bumped to 2.0.1
    - @cowprotocol/multicall bumped to 2.0.1
    - @cowprotocol/permit-utils bumped to 2.0.1
    - @cowprotocol/snackbars bumped to 2.0.1
    - @cowprotocol/tokens bumped to 2.0.1
    - @cowprotocol/types bumped to 3.0.1
    - @cowprotocol/ui bumped to 2.0.1
    - @cowprotocol/wallet bumped to 2.0.1
    - @cowprotocol/widget-lib bumped to 1.0.1

## [2.0.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v2.0.0...cowswap-v2.0.1) (2026-01-29)

### Bug Fixes

- **cowswap:** minor refactor just to trigger the build ([12700c5](https://github.com/cowprotocol/cowswap/commit/12700c5a1c21896957a31e07ab2cd7eaf7edcfd4))

## [2.0.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.129.0...cowswap-v2.0.0) (2026-01-28)

### ⚠ BREAKING CHANGES

- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847))

### Features

- add repo-wide AGENTS.md with app-specific overlays ([#6865](https://github.com/cowprotocol/cowswap/issues/6865)) ([a2a4239](https://github.com/cowprotocol/cowswap/commit/a2a4239b11691585396f1959475cbbcf535e2853))
- **limit:** load more orders button [#6853](https://github.com/cowprotocol/cowswap/issues/6853) ([b647396](https://github.com/cowprotocol/cowswap/commit/b647396c09f00b878ae06d0b0932c40512c0cba1))
- **limit:** update orders table tabs and filters [#6831](https://github.com/cowprotocol/cowswap/issues/6831) ([11b07b9](https://github.com/cowprotocol/cowswap/commit/11b07b901ad33dc19b8c37ab1769fb3fa7895222))
- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847)) ([1c5d115](https://github.com/cowprotocol/cowswap/commit/1c5d11516d0ddb997b0ebbb4eee4adcb491204a4))

### Bug Fixes

- fix safeNonce type check ([#6896](https://github.com/cowprotocol/cowswap/issues/6896)) ([3e39af2](https://github.com/cowprotocol/cowswap/commit/3e39af235b71cf4370bed02b58b1d364881064de))
- optimize bundle size ([#6775](https://github.com/cowprotocol/cowswap/issues/6775)) ([287a94e](https://github.com/cowprotocol/cowswap/commit/287a94e807b3672dbbd291768fb2ad80dbd288e5))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.0.0
    - @cowprotocol/assets bumped to 2.0.0
    - @cowprotocol/balances-and-allowances bumped to 2.0.0
    - @cowprotocol/common-const bumped to 2.0.0
    - @cowprotocol/common-hooks bumped to 2.0.0
    - @cowprotocol/common-utils bumped to 2.0.0
    - @cowprotocol/core bumped to 2.0.0
    - @cowprotocol/cowswap-abis bumped to 2.0.0
    - @cowprotocol/ens bumped to 2.0.0
    - @cowprotocol/events bumped to 3.0.0
    - @cowprotocol/hook-dapp-lib bumped to 2.0.0
    - @cowprotocol/iframe-transport bumped to 2.0.0
    - @cowprotocol/multicall bumped to 2.0.0
    - @cowprotocol/permit-utils bumped to 2.0.0
    - @cowprotocol/snackbars bumped to 2.0.0
    - @cowprotocol/tokens bumped to 2.0.0
    - @cowprotocol/types bumped to 3.0.0
    - @cowprotocol/ui-utils bumped to 2.0.0
    - @cowprotocol/ui bumped to 2.0.0
    - @cowprotocol/wallet-provider bumped to 2.0.0
    - @cowprotocol/wallet bumped to 2.0.0
    - @cowprotocol/widget-lib bumped to 1.0.0

## [1.129.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.128.5...cowswap-v1.129.0) (2026-01-26)

### Features

- **bridge:** use sell token as intermediate by default ([#6834](https://github.com/cowprotocol/cowswap/issues/6834)) ([0c59666](https://github.com/cowprotocol/cowswap/commit/0c59666e80d583b53cb5f36cfb0af99998b92c44))
- disable sell=buy feature for a while ([#6862](https://github.com/cowprotocol/cowswap/issues/6862)) ([cba735f](https://github.com/cowprotocol/cowswap/commit/cba735f9630ce9acf4b5d081c654a8380b3569e6))
- new token selector ([#6790](https://github.com/cowprotocol/cowswap/issues/6790)) ([ccac201](https://github.com/cowprotocol/cowswap/commit/ccac201c860c66e1374798f712999a5962d1bdd5))
- show loading wallet capabilities state ([#6852](https://github.com/cowprotocol/cowswap/issues/6852)) ([474e784](https://github.com/cowprotocol/cowswap/commit/474e78476489d677fc59490b564e4ef7b000f33d))

### Bug Fixes

- **bridge:** do not reset assets when change sell token ([#6851](https://github.com/cowprotocol/cowswap/issues/6851)) ([b30ca82](https://github.com/cowprotocol/cowswap/commit/b30ca8234f1e1d2d07eca7804b76157344328470))
- **bridge:** hide receiver when swap part of bridge is filled ([#6878](https://github.com/cowprotocol/cowswap/issues/6878)) ([c5a1b1d](https://github.com/cowprotocol/cowswap/commit/c5a1b1da8c12146cc91665f1c75c073a38091dc4))
- **bridging:** add near api key ([#6854](https://github.com/cowprotocol/cowswap/issues/6854)) ([448e639](https://github.com/cowprotocol/cowswap/commit/448e6392eb235a272b05a286e5cc565f7880396d))
- **bridging:** disable bridging when there are no configured providers ([#6860](https://github.com/cowprotocol/cowswap/issues/6860)) ([f5fcd33](https://github.com/cowprotocol/cowswap/commit/f5fcd3345c8498ea30b2ed4d8a8e8b5da0fc829a))
- bring safeApp to wallets who support TxBundling ([#6872](https://github.com/cowprotocol/cowswap/issues/6872)) ([25f8836](https://github.com/cowprotocol/cowswap/commit/25f8836fbfcbfe741b32dcdd9f1ee0fe11894bdb))
- move dl provider in tree to avoid ffs reinitialization ([#6871](https://github.com/cowprotocol/cowswap/issues/6871)) ([b7d1908](https://github.com/cowprotocol/cowswap/commit/b7d1908daba8d7cfe8542221df83204af93280f9))
- request balances from view chain id in selector ([#6859](https://github.com/cowprotocol/cowswap/issues/6859)) ([8428aaa](https://github.com/cowprotocol/cowswap/commit/8428aaa4402c90e68d38b8d832577c301bbf49ad))
- **trade:** do not reset output token for regular swap ([#6874](https://github.com/cowprotocol/cowswap/issues/6874)) ([da709ec](https://github.com/cowprotocol/cowswap/commit/da709ecc6f733673d368f9a0ddeff33b6c80553b))
- unify order summary ([#6773](https://github.com/cowprotocol/cowswap/issues/6773)) ([3883ce9](https://github.com/cowprotocol/cowswap/commit/3883ce9cc00e8b66c5d7443fc3121433a12828b8))

## [1.128.5](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.128.4...cowswap-v1.128.5) (2026-01-15)

### Bug Fixes

- check balance sufficiency it case of wrap/unwrap ([#6835](https://github.com/cowprotocol/cowswap/issues/6835)) ([df9adf9](https://github.com/cowprotocol/cowswap/commit/df9adf9e3722ad51ce2e5d65de7819aebef98b58))

## [1.128.4](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.128.3...cowswap-v1.128.4) (2026-01-14)

### Bug Fixes

- **swap:** use input/outputCurrencyAmount for calculating rateInfo which wont be reset while loading ([#6828](https://github.com/cowprotocol/cowswap/issues/6828)) ([94ecf48](https://github.com/cowprotocol/cowswap/commit/94ecf4802a127fe631377040ff9abe5695e518ed))

## [1.128.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.128.2...cowswap-v1.128.3) (2026-01-13)

### Bug Fixes

- order fill notification - wrong amount & token for buy orders ([#6822](https://github.com/cowprotocol/cowswap/issues/6822)) ([e9dd9df](https://github.com/cowprotocol/cowswap/commit/e9dd9dfa34989bd330b77bf585d4ed0d066c8e83))
- **swap:** break quote updating loop ([#6819](https://github.com/cowprotocol/cowswap/issues/6819)) ([64f6d34](https://github.com/cowprotocol/cowswap/commit/64f6d348f87579e4b07ee1f6beb8a5d48f4915ec))
- **twap:** display summary in cancellation modal ([#6817](https://github.com/cowprotocol/cowswap/issues/6817)) ([87f5600](https://github.com/cowprotocol/cowswap/commit/87f56007dfafff42be0606bae9c1ab7bc2c350a0))

## [1.128.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.128.1...cowswap-v1.128.2) (2026-01-12)

### Bug Fixes

- improve form validation regarding loading balances ([#6814](https://github.com/cowprotocol/cowswap/issues/6814)) ([68c5c3d](https://github.com/cowprotocol/cowswap/commit/68c5c3d3ceab8ad58cbf51c5fd2a8141aaec37ab))

## [1.128.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.128.0...cowswap-v1.128.1) (2026-01-12)

### Bug Fixes

- message for balances error ([#6809](https://github.com/cowprotocol/cowswap/issues/6809)) ([ca09312](https://github.com/cowprotocol/cowswap/commit/ca093120481d63451136321ee2a526a5ccae4513))

## [1.128.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.127.0...cowswap-v1.128.0) (2026-01-09)

### Features

- default partial approvals setting to true and the form to full-approval ([#6791](https://github.com/cowprotocol/cowswap/issues/6791)) ([db3ce9a](https://github.com/cowprotocol/cowswap/commit/db3ce9a746f690017f3a19943d8fcf39a33b3488))
- implement consent for all flows ([#6769](https://github.com/cowprotocol/cowswap/issues/6769)) ([ba12026](https://github.com/cowprotocol/cowswap/commit/ba12026ef8a73fde2f38f448e0a581476518e843))
- show consents before import modal ([#6770](https://github.com/cowprotocol/cowswap/issues/6770)) ([e928b80](https://github.com/cowprotocol/cowswap/commit/e928b806c45b435f830e8ebfa18090319c58659b))
- **trade:** adjust price impact warnings for bridging ([#6754](https://github.com/cowprotocol/cowswap/issues/6754)) ([9f5f85b](https://github.com/cowprotocol/cowswap/commit/9f5f85be18b07f8ef0078d20c1cf29933fa4d80f))
- **trade:** implement consent logic for restricted tokens list ([#6617](https://github.com/cowprotocol/cowswap/issues/6617)) ([14686d1](https://github.com/cowprotocol/cowswap/commit/14686d1c71bae6ceacc14f86679412f06e7297c5))

### Bug Fixes

- add 'fees' to limit order receipt ([#6765](https://github.com/cowprotocol/cowswap/issues/6765)) ([0e8bdc3](https://github.com/cowprotocol/cowswap/commit/0e8bdc3244ffb4bbe6b051464d894698e8cd58dd))
- approve & swap bug introduced in [#6791](https://github.com/cowprotocol/cowswap/issues/6791) ([#6796](https://github.com/cowprotocol/cowswap/issues/6796)) ([d29ac71](https://github.com/cowprotocol/cowswap/commit/d29ac716cc4c2735a71526d684d09bf09b9ad94a))
- button label in sc wallets doing wrap & swap & bridge ([#6759](https://github.com/cowprotocol/cowswap/issues/6759)) ([db0765a](https://github.com/cowprotocol/cowswap/commit/db0765a3b6b2f2e649db57be6ecff626342c616d))
- display correct cross-chain order summary ([#6768](https://github.com/cowprotocol/cowswap/issues/6768)) ([d09b211](https://github.com/cowprotocol/cowswap/commit/d09b2114441b860850e529196b12a19e3e9dbb0d))
- hide consent logic under ff ([#6801](https://github.com/cowprotocol/cowswap/issues/6801)) ([a6ef0e4](https://github.com/cowprotocol/cowswap/commit/a6ef0e47ae7a4b301582b4c96e53689f93ef3531))
- hide couldnt load balances msg when balances are loading ([#6779](https://github.com/cowprotocol/cowswap/issues/6779)) ([54269cc](https://github.com/cowprotocol/cowswap/commit/54269ccb815c75f064febc8bc45a4fbe6cac9f5a))
- **trade:** clean up params even for orderkind ([#6746](https://github.com/cowprotocol/cowswap/issues/6746)) ([02e6844](https://github.com/cowprotocol/cowswap/commit/02e68448ae251b25dbf2f032a23349befa9af7f5))

## [1.127.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.126.0...cowswap-v1.127.0) (2025-12-24)

### Features

- **bridge:** add feature flag for widget in Safe app ([#6747](https://github.com/cowprotocol/cowswap/issues/6747)) ([557257d](https://github.com/cowprotocol/cowswap/commit/557257dc16d6e6579cebc5bb222df71af9a66673))

### Bug Fixes

- button label in safe operation: wrap & swap & bridge ([#6752](https://github.com/cowprotocol/cowswap/issues/6752)) ([f4ee169](https://github.com/cowprotocol/cowswap/commit/f4ee169a38a2a66230433dbc1d57c6937f7094b3))
- mismatch in order submitted amount for safe wallets ([#6750](https://github.com/cowprotocol/cowswap/issues/6750)) ([2a83ffe](https://github.com/cowprotocol/cowswap/commit/2a83ffe9a0acf1645351c72f5f3265089fb707db))

## [1.126.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.125.8...cowswap-v1.126.0) (2025-12-22)

### Features

- **widget:** option to disable bridging ([#6730](https://github.com/cowprotocol/cowswap/issues/6730)) ([7fc3949](https://github.com/cowprotocol/cowswap/commit/7fc3949f5d656709e3f812499870313cc3b41b9f))

## [1.125.8](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.125.7...cowswap-v1.125.8) (2025-12-19)

### Bug Fixes

- add user context on launch darkly initialization ([#6726](https://github.com/cowprotocol/cowswap/issues/6726)) ([fa02aa4](https://github.com/cowprotocol/cowswap/commit/fa02aa4cf7f951464049cb4f3a92544de457e760))

## [1.125.7](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.125.6...cowswap-v1.125.7) (2025-12-18)

### Bug Fixes

- bump bridging-sdk to fix bungee across contract ([#6709](https://github.com/cowprotocol/cowswap/issues/6709)) ([7b5ebbc](https://github.com/cowprotocol/cowswap/commit/7b5ebbc5c231b27670d80221fd3608db5e718eb8))
- change token image priority: token lists over bridge provider ([#6682](https://github.com/cowprotocol/cowswap/issues/6682)) ([3f48461](https://github.com/cowprotocol/cowswap/commit/3f48461c724ae18659d093b518d3608d8f8a4f79))

## [1.125.6](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.125.5...cowswap-v1.125.6) (2025-12-16)

### Bug Fixes

- **bridge:** resolve recipient for bridge quote ([#6703](https://github.com/cowprotocol/cowswap/issues/6703)) ([d1caee6](https://github.com/cowprotocol/cowswap/commit/d1caee6e74b45ab14b57e163027848cdf1919e14))

## [1.125.5](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.125.4...cowswap-v1.125.5) (2025-12-16)

### Bug Fixes

- **bridge:** fix cross-chain swaps amounts ([aec4bf6](https://github.com/cowprotocol/cowswap/commit/aec4bf690855e435322e9787db3c281b20f070ef))

## [1.125.4](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.125.3...cowswap-v1.125.4) (2025-12-15)

### Bug Fixes

- menu theme logo ([#6672](https://github.com/cowprotocol/cowswap/issues/6672)) ([8eab3c9](https://github.com/cowprotocol/cowswap/commit/8eab3c994f0caf3ad62b51b8136f1202b42fdcf6))
- theme logo and Christmas background assets ([c2cd43a](https://github.com/cowprotocol/cowswap/commit/c2cd43a1e71062636dd5d18f246d7a41dc79388b))
- update SVG assets for desktop and medium Christmas backgrounds ([#6681](https://github.com/cowprotocol/cowswap/issues/6681)) ([d9775cb](https://github.com/cowprotocol/cowswap/commit/d9775cbd2487d706cf0fb20cc018543c4d339f0a))

## [1.125.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.125.2...cowswap-v1.125.3) (2025-12-09)

### Bug Fixes

- avoid using i18n in hookDappsRegistry ([#6633](https://github.com/cowprotocol/cowswap/issues/6633)) ([9cfeae0](https://github.com/cowprotocol/cowswap/commit/9cfeae0c107a632e78176c004aa3614fad12f68b))

## [1.125.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.125.1...cowswap-v1.125.2) (2025-11-27)

### Bug Fixes

- bogus change to trigger release-please ([#6588](https://github.com/cowprotocol/cowswap/issues/6588)) ([9197ffa](https://github.com/cowprotocol/cowswap/commit/9197ffa29fca0c38cb4a2596d8beca72d5c4aa6a))

## [1.125.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.125.0...cowswap-v1.125.1) (2025-11-27)

### Bug Fixes

- **bridge:** capture surplus by Near intents provider ([#6582](https://github.com/cowprotocol/cowswap/issues/6582)) ([3f8bf6b](https://github.com/cowprotocol/cowswap/commit/3f8bf6b911ee40a7759796faedf2297a42d8b3eb))

## [1.125.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.124.1...cowswap-v1.125.0) (2025-11-26)

### Features

- update protocol fee description ([#6559](https://github.com/cowprotocol/cowswap/issues/6559)) ([4ddfb57](https://github.com/cowprotocol/cowswap/commit/4ddfb57275c5a4d4664a24cbf20a25e9153e4c6f))

## [1.124.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.124.0...cowswap-v1.124.1) (2025-11-25)

### Bug Fixes

- protocol fee tooltips/descriptions improvements ([#6548](https://github.com/cowprotocol/cowswap/issues/6548)) ([0b88709](https://github.com/cowprotocol/cowswap/commit/0b88709e2a294fcfdecaaf6684460db37569907a))

## [1.124.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.123.1...cowswap-v1.124.0) (2025-11-24)

### Features

- add protocol fee ([#6537](https://github.com/cowprotocol/cowswap/issues/6537)) ([d367945](https://github.com/cowprotocol/cowswap/commit/d3679456bacc772750781b587cb4755def39198e))
- add ProtocolFeeInfoBanner to limit orders and TWAP action buttons ([#6541](https://github.com/cowprotocol/cowswap/issues/6541)) ([cc5237e](https://github.com/cowprotocol/cowswap/commit/cc5237e8fa74bd5bd2f27fecfddd0b909954dd1e))
- **bridge:** add Near provider and provider feature-flags ([#6466](https://github.com/cowprotocol/cowswap/issues/6466)) ([c91b17f](https://github.com/cowprotocol/cowswap/commit/c91b17f9c24fef516eee904e51268264b6adff25))
- **i18n:** finish internationalization setup ([#6526](https://github.com/cowprotocol/cowswap/issues/6526)) ([7b596e4](https://github.com/cowprotocol/cowswap/commit/7b596e49b132179152c6b8c5436dc5dd199f7aa8))
- **internationalization:** add internationalization to CoW Swap ([#6198](https://github.com/cowprotocol/cowswap/issues/6198)) ([bec1e54](https://github.com/cowprotocol/cowswap/commit/bec1e54643d9b20a8b6517eae188993e364fed90))

### Bug Fixes

- keep displayed orders in progress state and dedupe favicon completions ([#6510](https://github.com/cowprotocol/cowswap/issues/6510)) ([71df046](https://github.com/cowprotocol/cowswap/commit/71df046d8c286491f75ce59af74c4e466803582d))
- reset appData hooks when sell token changes ([#6524](https://github.com/cowprotocol/cowswap/issues/6524)) ([94cdbc0](https://github.com/cowprotocol/cowswap/commit/94cdbc01e4390197ed416af5ecdd222eafeada72))

## [1.123.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.123.0...cowswap-v1.123.1) (2025-11-12)

### Bug Fixes

- add useMemo to prevent rerender loop ([#6504](https://github.com/cowprotocol/cowswap/issues/6504)) ([#6513](https://github.com/cowprotocol/cowswap/issues/6513)) ([8e0cd6d](https://github.com/cowprotocol/cowswap/commit/8e0cd6d41eafcd1c619bed7587eafa8b05d439ec))

## [1.123.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.122.0...cowswap-v1.123.0) (2025-11-10)

### Features

- **limit-orders:** check permit validity in orders table ([#6496](https://github.com/cowprotocol/cowswap/issues/6496)) ([0390370](https://github.com/cowprotocol/cowswap/commit/03903702f5fddee093cccde9785d2c49c65aff95))
- **new-chains:** add q4 chains ([#6404](https://github.com/cowprotocol/cowswap/issues/6404)) ([ba4edb0](https://github.com/cowprotocol/cowswap/commit/ba4edb0fdc7b4c700dfeae9023da330d74a9faea))

### Bug Fixes

- hide affected order section user disable partial approve ([#6479](https://github.com/cowprotocol/cowswap/issues/6479)) ([1385188](https://github.com/cowprotocol/cowswap/commit/13851882e8446bb1c822052ccc64c08c52f77b1a))
- **trade:** compare tx approve amount with min amount to swap ([#6501](https://github.com/cowprotocol/cowswap/issues/6501)) ([6f649ec](https://github.com/cowprotocol/cowswap/commit/6f649ec3a2562b3a65aa8c338041ef34fbe9e8ad))

## [1.122.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.121.5...cowswap-v1.122.0) (2025-11-05)

### Features

- **hook-dapps:** register aave flash-loans hooks ([#6470](https://github.com/cowprotocol/cowswap/issues/6470)) ([a033304](https://github.com/cowprotocol/cowswap/commit/a033304a8a6376ccb28319e998c13a7916eebcd5))

### Bug Fixes

- **approve:** display partial approve widget only when can swap & adjust tooltip ([#6408](https://github.com/cowprotocol/cowswap/issues/6408)) ([828e005](https://github.com/cowprotocol/cowswap/commit/828e005f3f0c7ed2055fc24d2d97beed792d809a))
- **approve:** hide "may block" banner when not partial approve ([#6410](https://github.com/cowprotocol/cowswap/issues/6410)) ([479f61b](https://github.com/cowprotocol/cowswap/commit/479f61b7d21b9656caff38d043d9fa540dd83f93))
- **approve:** reset custom approve amount when trade changes ([#6421](https://github.com/cowprotocol/cowswap/issues/6421)) ([73dbdbc](https://github.com/cowprotocol/cowswap/commit/73dbdbcb2e2504309c0c2e5b442e6f0df7fdbe14))
- check swap type to calculate amount to approve ([#6463](https://github.com/cowprotocol/cowswap/issues/6463)) ([3abb7d3](https://github.com/cowprotocol/cowswap/commit/3abb7d3492a541cf521072610b6a231e6965dfc2))
- conditionally apply hover effect based on loading state ([#6461](https://github.com/cowprotocol/cowswap/issues/6461)) ([d7f0c86](https://github.com/cowprotocol/cowswap/commit/d7f0c866273b25c91a671ca8387fbd62ec01a15a))
- merge conflicts ([cb5e4e3](https://github.com/cowprotocol/cowswap/commit/cb5e4e346f76e34dd78c9aeddb3475afb8fe841b))
- put correct array for motion ([#6458](https://github.com/cowprotocol/cowswap/issues/6458)) ([c4472b9](https://github.com/cowprotocol/cowswap/commit/c4472b98ede1d7bd33190fd95e85f34fb6d62ffc))
- show warning in safe for eth in limit orders/twap ([#6464](https://github.com/cowprotocol/cowswap/issues/6464)) ([7f1b5bc](https://github.com/cowprotocol/cowswap/commit/7f1b5bc01443e4445b9905d39a6337d2286dab50))
- use ff to hide partial approve block ([#6462](https://github.com/cowprotocol/cowswap/issues/6462)) ([4f51b54](https://github.com/cowprotocol/cowswap/commit/4f51b5427b22cb3a01d1e568e9ab94923e25a516))

## [1.121.5](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.121.4...cowswap-v1.121.5) (2025-10-29)

### Bug Fixes

- **widget:** revert "fix(widget): consider widget when inside an iframe ([#6447](https://github.com/cowprotocol/cowswap/issues/6447))" ([#6452](https://github.com/cowprotocol/cowswap/issues/6452)) ([aaaec55](https://github.com/cowprotocol/cowswap/commit/aaaec5527cbef9a3a11f6d7a79d9b5b03e5c5f6f))

## [1.121.4](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.121.3...cowswap-v1.121.4) (2025-10-28)

### Bug Fixes

- update BodyWrapper to conditionally apply dark Halloween background ([#6450](https://github.com/cowprotocol/cowswap/issues/6450)) ([3f959b1](https://github.com/cowprotocol/cowswap/commit/3f959b14ad88c95e41110063b0ce07459ee182a3))

## [1.121.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.121.2...cowswap-v1.121.3) (2025-10-28)

### Bug Fixes

- **widget:** consider widget when inside an iframe ([#6447](https://github.com/cowprotocol/cowswap/issues/6447)) ([9817a4e](https://github.com/cowprotocol/cowswap/commit/9817a4e4d4d648d09366d8a33e9a8874a62f6473))

## [1.121.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.121.1...cowswap-v1.121.2) (2025-10-28)

### Bug Fixes

- **widget:** no custom themes for widget ([#6445](https://github.com/cowprotocol/cowswap/issues/6445)) ([6ae03b1](https://github.com/cowprotocol/cowswap/commit/6ae03b1149b56323fcc6df8bbd2b8d2f52f447b9))

## [1.121.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.121.0...cowswap-v1.121.1) (2025-10-23)

### Bug Fixes

- do not log proxy recipient in prod like envs ([#6418](https://github.com/cowprotocol/cowswap/issues/6418)) ([0a9a229](https://github.com/cowprotocol/cowswap/commit/0a9a2298a610bc0cdc9087a489b7137db32ffb16))

## [1.121.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.120.0...cowswap-v1.121.0) (2025-10-23)

### Features

- add additional step for approval modal + token amount + double click fix ([#6355](https://github.com/cowprotocol/cowswap/issues/6355)) ([7016731](https://github.com/cowprotocol/cowswap/commit/7016731bff3ddac7603803623cdb258563e10ca1))
- add careers to menu ([#6391](https://github.com/cowprotocol/cowswap/issues/6391)) ([bdae6fe](https://github.com/cowprotocol/cowswap/commit/bdae6fed582ff0557f875e926e880dd076c4d3fe))
- add cow speech bubble component for hiring announcement ([#6343](https://github.com/cowprotocol/cowswap/issues/6343)) ([8a1f372](https://github.com/cowprotocol/cowswap/commit/8a1f3723baaaa2a436af9fd4af34278ef3b9a534))
- add support for receiver based bridge providers ([b812a21](https://github.com/cowprotocol/cowswap/commit/b812a21c09e28bdb082a5d1bb8722913695d9dbb))
- align seasonal theme priority with feature flags and dark mode ([#6378](https://github.com/cowprotocol/cowswap/issues/6378)) ([94e79c6](https://github.com/cowprotocol/cowswap/commit/94e79c6e697237c5f206f94b17065e93deaa6bb0))
- **approve:** adjust partial approves for buy orders ([#6376](https://github.com/cowprotocol/cowswap/issues/6376)) ([5646eae](https://github.com/cowprotocol/cowswap/commit/5646eae9b913c870e105ee44ee18e7abfb9c06a6))
- implement a provider to test the new family of providers ([872dabf](https://github.com/cowprotocol/cowswap/commit/872dabf65d62d68551c61902b8c6b41daa293ecd))
- implement a provider to test the new family of providers in CoW Swap ([1c8147f](https://github.com/cowprotocol/cowswap/commit/1c8147f979677be09b3c1a24e411e9d7a3ad034c))
- implement a provider to test the new family of providers in CoW Swap ([1c8147f](https://github.com/cowprotocol/cowswap/commit/1c8147f979677be09b3c1a24e411e9d7a3ad034c))
- implement partial approve wrapped flow ([#6351](https://github.com/cowprotocol/cowswap/issues/6351)) ([590d8ae](https://github.com/cowprotocol/cowswap/commit/590d8ae50a15bb1e6a493cde1f171140400b0763))
- **notifications:** show trade alerts popover ([#6208](https://github.com/cowprotocol/cowswap/issues/6208)) ([d97c801](https://github.com/cowprotocol/cowswap/commit/d97c801ab43dd6ec208326ba80e145471a53a16d))
- **trade:** enhance TradeWidgetForm with trade type handling ([#6368](https://github.com/cowprotocol/cowswap/issues/6368)) ([9237f2c](https://github.com/cowprotocol/cowswap/commit/9237f2ca6a1093257f3703a7096fc7f37b2080ab))

### Bug Fixes

- **approve:** support safe bundling flow ([#6382](https://github.com/cowprotocol/cowswap/issues/6382)) ([8deff78](https://github.com/cowprotocol/cowswap/commit/8deff7894a2782532a269bae666c42d21d3ffab7))
- **approve:** update 'edit' icon's color ([#6396](https://github.com/cowprotocol/cowswap/issues/6396)) ([b3281f0](https://github.com/cowprotocol/cowswap/commit/b3281f03a54b07c3c35316b186951d90d054efc6))
- dependency loop ([a550e81](https://github.com/cowprotocol/cowswap/commit/a550e81d5cb89dc2aba628199291ff6a699a7a88))
- don't show the approved order in affected list/prevent double approve/remove link ([#6366](https://github.com/cowprotocol/cowswap/issues/6366)) ([cf13320](https://github.com/cowprotocol/cowswap/commit/cf13320a183b5fff6c48116a6451682cf39083ed))
- favicon update states ([#6358](https://github.com/cowprotocol/cowswap/issues/6358)) ([6efa771](https://github.com/cowprotocol/cowswap/commit/6efa77165917268df062c22c664b9db6b15f81fe))
- hide unlock banner unsupported network ([#6315](https://github.com/cowprotocol/cowswap/issues/6315)) ([9b25e06](https://github.com/cowprotocol/cowswap/commit/9b25e06769814e76e9fe0b31080f36b96ed3da19))
- **limit-orders:** fix partialFillability toggle ([#6407](https://github.com/cowprotocol/cowswap/issues/6407)) ([94a18f0](https://github.com/cowprotocol/cowswap/commit/94a18f05df71fd40f2212f3f952e2284cdab0ba4))
- **partial-approvals:** add plural to partial approvals text ([#6400](https://github.com/cowprotocol/cowswap/issues/6400)) ([09cd7b0](https://github.com/cowprotocol/cowswap/commit/09cd7b00b5bb75bbb93146d1b5f817e6af692c25))
- **partial-approvals:** change warning message to more generic one ([#6401](https://github.com/cowprotocol/cowswap/issues/6401)) ([13420a4](https://github.com/cowprotocol/cowswap/commit/13420a412f9bf9f8e10a52c152e6e43feafc4d47))
- theme blink issue ([#6371](https://github.com/cowprotocol/cowswap/issues/6371)) ([e21949e](https://github.com/cowprotocol/cowswap/commit/e21949e646493e2681c7068210a97354b1c854a4))
- **twap:** update twap status periodically ([#6369](https://github.com/cowprotocol/cowswap/issues/6369)) ([9e97ab6](https://github.com/cowprotocol/cowswap/commit/9e97ab69f56ea5964d72d92d5d188799057705c2))

## [1.120.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.119.1...cowswap-v1.120.0) (2025-10-14)

### Features

- animated favicon ([#6331](https://github.com/cowprotocol/cowswap/issues/6331)) ([0b05e96](https://github.com/cowprotocol/cowswap/commit/0b05e96953e5e78e95762351598abd4b22cdd630))
- implement partial approve with new ui/ux ([7826f77](https://github.com/cowprotocol/cowswap/commit/7826f772d131055c7ccbb8fd9e1aeb7b4e5ac1b0))
- use suggested slippage from BFF ([#6313](https://github.com/cowprotocol/cowswap/issues/6313)) ([30c5ff6](https://github.com/cowprotocol/cowswap/commit/30c5ff6c118513aad75edf2355282f9097194c1d))

### Bug Fixes

- optimize quote API requests ([#6285](https://github.com/cowprotocol/cowswap/issues/6285)) ([04d9448](https://github.com/cowprotocol/cowswap/commit/04d9448b5f4767283d576f84cd095dc7d7ce65b6))
- sync order state changes with order progress bar ([#6350](https://github.com/cowprotocol/cowswap/issues/6350)) ([dcea356](https://github.com/cowprotocol/cowswap/commit/dcea356b1d8964b87dabf1749eff8f2719f7f5bb))
- trade toast intermediary token display ([#6270](https://github.com/cowprotocol/cowswap/issues/6270)) ([a641781](https://github.com/cowprotocol/cowswap/commit/a6417810ff0e06532f4b6b05aaf102e6b499090e))
- use old approval flow if ff is disabled ([#6344](https://github.com/cowprotocol/cowswap/issues/6344)) ([da31468](https://github.com/cowprotocol/cowswap/commit/da31468b7f41cd742ee7af77b1f5aba680b161c4))

## [1.119.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.119.0...cowswap-v1.119.1) (2025-10-03)

### Bug Fixes

- **account-modal:** prevent crash with unexpected empty appData.metadata ([#6335](https://github.com/cowprotocol/cowswap/issues/6335)) ([db263c7](https://github.com/cowprotocol/cowswap/commit/db263c7846f999266cecaf1acaea4766c29d73cc))
- **bridging:** disable Across bridging provider on prod like envs ([#6336](https://github.com/cowprotocol/cowswap/issues/6336)) ([f7e21fe](https://github.com/cowprotocol/cowswap/commit/f7e21fe17fc4ba7937b8a4680cce5bf90c966391))

## [1.119.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.13...cowswap-v1.119.0) (2025-10-02)

### Features

- **bridge:** use best quote among all providers ([#6299](https://github.com/cowprotocol/cowswap/issues/6299)) ([ba90184](https://github.com/cowprotocol/cowswap/commit/ba901842f4f940e30dedda66b0b39273f53713ae))
- load balances via bff API ([#6213](https://github.com/cowprotocol/cowswap/issues/6213)) ([8884a89](https://github.com/cowprotocol/cowswap/commit/8884a89b1cf11b44a9cc92f7d7bb4e7b3415747c))

### Bug Fixes

- fix network switching from token selector ([#6312](https://github.com/cowprotocol/cowswap/issues/6312)) ([3abf90f](https://github.com/cowprotocol/cowswap/commit/3abf90f2084f35f36a6090fb6c09bcf7d2def49d))
- fix token selector opening for output token ([#6326](https://github.com/cowprotocol/cowswap/issues/6326)) ([bd11fc9](https://github.com/cowprotocol/cowswap/commit/bd11fc91b48dd2fc7a56bf3c3dd58287b9894068))
- **limit-orders:** handle zero approval for lo ([#6308](https://github.com/cowprotocol/cowswap/issues/6308)) ([58fd644](https://github.com/cowprotocol/cowswap/commit/58fd6447a429a0ab0f81f11ec41562e1f24529d9))

## [1.118.13](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.12...cowswap-v1.118.13) (2025-09-25)

### Bug Fixes

- add return type annotations (to trigger release please build) ([#6307](https://github.com/cowprotocol/cowswap/issues/6307)) ([dcfcc86](https://github.com/cowprotocol/cowswap/commit/dcfcc86679e082fde2d6c5e8cbd61c8db65bf286))

## [1.118.12](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.11...cowswap-v1.118.12) (2025-09-23)

### Bug Fixes

- trigger version bump ([#6296](https://github.com/cowprotocol/cowswap/issues/6296)) ([1fc4f2c](https://github.com/cowprotocol/cowswap/commit/1fc4f2cb3462809bdde328baaf15d37fb65902da))

## [1.118.11](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.10...cowswap-v1.118.11) (2025-09-18)

### Bug Fixes

- **bridge:** allow bridging when wallet not connected ([#6281](https://github.com/cowprotocol/cowswap/issues/6281)) ([00c1f69](https://github.com/cowprotocol/cowswap/commit/00c1f692f528eb81104b8e634c74f198c334d423))

## [1.118.10](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.9...cowswap-v1.118.10) (2025-09-15)

### Bug Fixes

- update CoW Swap and Explorer with bungee changes ([#6265](https://github.com/cowprotocol/cowswap/issues/6265)) ([a38b9d9](https://github.com/cowprotocol/cowswap/commit/a38b9d97ebffd9837ef4d1ea9a946e979d9ed7e4))

## [1.118.9](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.8...cowswap-v1.118.9) (2025-09-12)

### Bug Fixes

- ensure token selector closes on token selection ([#6252](https://github.com/cowprotocol/cowswap/issues/6252)) ([fe35182](https://github.com/cowprotocol/cowswap/commit/fe351822913fa8db44a34cc5c778ba4630da3e95))

## [1.118.8](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.7...cowswap-v1.118.8) (2025-09-12)

### Bug Fixes

- skip trade if order valid time is non-positive ([#6243](https://github.com/cowprotocol/cowswap/issues/6243)) ([bc9783c](https://github.com/cowprotocol/cowswap/commit/bc9783c98be352047360b1e8b61b692aa309e464))
- **swap:** improve lock screen logic in SwapWidget to prevent flash ([#6195](https://github.com/cowprotocol/cowswap/issues/6195)) ([159b199](https://github.com/cowprotocol/cowswap/commit/159b199e5e63d13feabe7832c0c8cd877024717a))

## [1.118.7](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.6...cowswap-v1.118.7) (2025-09-11)

### Bug Fixes

- **twap:** fix navigation for big count of orders ([#6237](https://github.com/cowprotocol/cowswap/issues/6237)) ([dcf51a7](https://github.com/cowprotocol/cowswap/commit/dcf51a7dbc290ea9540d816e564d101daaed6dad))

## [1.118.6](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.5...cowswap-v1.118.6) (2025-09-11)

### Bug Fixes

- **twap:** adjust safe tx history depth ([#6233](https://github.com/cowprotocol/cowswap/issues/6233)) ([3e626e1](https://github.com/cowprotocol/cowswap/commit/3e626e1b21df0102364f6670a092dbeda6e383d7))
- **twap:** load orders history faster ([#6226](https://github.com/cowprotocol/cowswap/issues/6226)) ([bfba891](https://github.com/cowprotocol/cowswap/commit/bfba89170c63333e3182adb27624cac33106af1d))

## [1.118.5](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.4...cowswap-v1.118.5) (2025-09-09)

### Bug Fixes

- **swap:** adjust swap banner header font size ([#6221](https://github.com/cowprotocol/cowswap/issues/6221)) ([c5d895d](https://github.com/cowprotocol/cowswap/commit/c5d895d2935737dbac9d4b0c9e71850f6011d0b5))

## [1.118.4](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.3...cowswap-v1.118.4) (2025-09-09)

### Bug Fixes

- **swap:** replace swap unlock screen banner header ([#6217](https://github.com/cowprotocol/cowswap/issues/6217)) ([2e61b94](https://github.com/cowprotocol/cowswap/commit/2e61b942d5b31d14b8aa8884106a1206f6e85187))

## [1.118.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.2...cowswap-v1.118.3) (2025-09-02)

### Bug Fixes

- **trade:** do not close auto-import modal when account changes ([#6209](https://github.com/cowprotocol/cowswap/issues/6209)) ([af643a9](https://github.com/cowprotocol/cowswap/commit/af643a94c0b28fe60639aeed22a69ea591b3fdcc))

## [1.118.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.1...cowswap-v1.118.2) (2025-09-01)

### Bug Fixes

- do not crash when metadata is undefined ([#6204](https://github.com/cowprotocol/cowswap/issues/6204)) ([38de63a](https://github.com/cowprotocol/cowswap/commit/38de63ace9b104211e0eeacc4c68045fff6c793f))

## [1.118.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.118.0...cowswap-v1.118.1) (2025-08-28)

### Bug Fixes

- **bungee:** remove custom affiliate logic/endpoints ([#6193](https://github.com/cowprotocol/cowswap/issues/6193)) ([d4feb5c](https://github.com/cowprotocol/cowswap/commit/d4feb5cbdedcbd4761498d0ab7c1e055cbc5e545))

## [1.118.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.117.2...cowswap-v1.118.0) (2025-08-28)

### Features

- **account-proxy:** add links to cowshed releases ([#6175](https://github.com/cowprotocol/cowswap/issues/6175)) ([9641d53](https://github.com/cowprotocol/cowswap/commit/9641d5371ba5c7b682096386c2738991002506f5))
- add swap unlock screen ([#6181](https://github.com/cowprotocol/cowswap/issues/6181)) ([6bb5593](https://github.com/cowprotocol/cowswap/commit/6bb55937792f9a13c620555a0a82eaeaa9d41e21))
- **bridge:** add bridge appzi nps survey ([#6179](https://github.com/cowprotocol/cowswap/issues/6179)) ([83b8e2e](https://github.com/cowprotocol/cowswap/commit/83b8e2e1dec88af2e7f4b87162e3bce369244866))
- **bridging:** enable mainnet-&gt;gnosis bridge ([#6172](https://github.com/cowprotocol/cowswap/issues/6172)) ([d1bb3d5](https://github.com/cowprotocol/cowswap/commit/d1bb3d5376cdd09ce2801a9bbf4a67b8b70f5d1b))
- handle weekend for ondo tokens ([#6183](https://github.com/cowprotocol/cowswap/issues/6183)) ([cb3af07](https://github.com/cowprotocol/cowswap/commit/cb3af077192a24d09e23272fbcbfef69ea0f5812))
- **trade:** implement partial approve ([#6139](https://github.com/cowprotocol/cowswap/issues/6139)) ([6f9d6b0](https://github.com/cowprotocol/cowswap/commit/6f9d6b055323d25705ee88a533f71190944be6e2))

## [1.117.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.117.1...cowswap-v1.117.2) (2025-08-21)

### Bug Fixes

- **ga:** rename bridging events ([#6164](https://github.com/cowprotocol/cowswap/issues/6164)) ([ff6a649](https://github.com/cowprotocol/cowswap/commit/ff6a649a4d3155217a08ed569304f6bb6cf4f3fe))
- ignore wallet chainId changes when tab is inactive ([#6143](https://github.com/cowprotocol/cowswap/issues/6143)) ([5bac4cb](https://github.com/cowprotocol/cowswap/commit/5bac4cbdf43fefef36fad5900a6f0ac6fa7b547a))
- **lens:** fix lens twap cancellation ([#6170](https://github.com/cowprotocol/cowswap/issues/6170)) ([d04d82e](https://github.com/cowprotocol/cowswap/commit/d04d82ebe4eb7943d8cde4493446cdc5e3344f51))
- **lens:** lens fee addresses ([#6167](https://github.com/cowprotocol/cowswap/issues/6167)) ([2027ee1](https://github.com/cowprotocol/cowswap/commit/2027ee18324f89342d45219908e3673a91dec972))
- **lens:** update surplus tooltip for Lens ([#6168](https://github.com/cowprotocol/cowswap/issues/6168)) ([3efc943](https://github.com/cowprotocol/cowswap/commit/3efc943c1abd6aeebecbf3c254dcc192c7aabe1f))
- **limit-orders:** display multi cancellation error ([#6163](https://github.com/cowprotocol/cowswap/issues/6163)) ([aebb129](https://github.com/cowprotocol/cowswap/commit/aebb129dc70f63e081bb46cc8956ef00c602f266))
- **trade:** add a link to recipient as ens name ([#6142](https://github.com/cowprotocol/cowswap/issues/6142)) ([22a3c7f](https://github.com/cowprotocol/cowswap/commit/22a3c7f8b068736b2cdca11fde98e3c3fd7aabfc))

## [1.117.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.117.0...cowswap-v1.117.1) (2025-08-14)

### Bug Fixes

- **token-search:** increase results limit from 10 to 100 ([#6158](https://github.com/cowprotocol/cowswap/issues/6158)) ([b81c459](https://github.com/cowprotocol/cowswap/commit/b81c4598475a0b5097d7ff05046f41c8a3270ed8))

## [1.117.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.116.0...cowswap-v1.117.0) (2025-08-12)

### Features

- rename Permit hook dapp id ([#6138](https://github.com/cowprotocol/cowswap/issues/6138)) ([41b0b18](https://github.com/cowprotocol/cowswap/commit/41b0b182d4a673bb1799a699ea83029ee8c6d73b))

### Bug Fixes

- **balances:** skip balances update from old blocks ([#6137](https://github.com/cowprotocol/cowswap/issues/6137)) ([0748151](https://github.com/cowprotocol/cowswap/commit/074815141e2992171cf752ef395a5dc34ecf6176))
- do not validate proxy when provider network mismatch ([#6124](https://github.com/cowprotocol/cowswap/issues/6124)) ([33544c2](https://github.com/cowprotocol/cowswap/commit/33544c2d6590dabc912e68b45cd99e4942131c33))

## [1.116.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.115.1...cowswap-v1.116.0) (2025-08-07)

### Features

- **bridging:** add Avalanche bridge support ([#6106](https://github.com/cowprotocol/cowswap/issues/6106)) ([c3a8881](https://github.com/cowprotocol/cowswap/commit/c3a88818e4d8c7300491ef29b7e4579a1fee5950))
- don't use mm sdk if injected provider exists or mobile device is used ([#6094](https://github.com/cowprotocol/cowswap/issues/6094)) ([f77de45](https://github.com/cowprotocol/cowswap/commit/f77de45ccf0b1423e85e0dbee5742e3b8dc6ca17))

## [1.115.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.115.0...cowswap-v1.115.1) (2025-08-05)

### Bug Fixes

- get relevant provider network for multicall ([#6093](https://github.com/cowprotocol/cowswap/issues/6093)) ([47f4cfb](https://github.com/cowprotocol/cowswap/commit/47f4cfbea5f2a394a0fc10c9b90d313a46613373))

## [1.115.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.114.0...cowswap-v1.115.0) (2025-08-04)

### Features

- update same tokens warning message, address wrapped tokens bug ([#6028](https://github.com/cowprotocol/cowswap/issues/6028)) ([95b9089](https://github.com/cowprotocol/cowswap/commit/95b9089744cd6fd9445e1c2ebd021a86cf3da29a))

### Bug Fixes

- **bridge:** broken network switching when try to select the same network as dst in token select ([#6067](https://github.com/cowprotocol/cowswap/issues/6067)) ([ed00fe4](https://github.com/cowprotocol/cowswap/commit/ed00fe4f19f00e80e6850f8098c761f09d576bdc))
- **bridge:** fix received amount parsing from executed info ([#6088](https://github.com/cowprotocol/cowswap/issues/6088)) ([071a361](https://github.com/cowprotocol/cowswap/commit/071a361d7bf26a4260b91cd72f8af051cc733d1e))

## [1.114.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.113.0...cowswap-v1.114.0) (2025-07-31)

### Features

- **bridge:** add feature flag areUnsupportedChainsEnabled ([#6054](https://github.com/cowprotocol/cowswap/issues/6054)) ([89b8f08](https://github.com/cowprotocol/cowswap/commit/89b8f08896ff729e862b188a4e74ccca5f73df99))

### Bug Fixes

- **bridge:** remove bridge disclaimer from swap stop ([#6047](https://github.com/cowprotocol/cowswap/issues/6047)) ([2b21db8](https://github.com/cowprotocol/cowswap/commit/2b21db8433460c22144903a34eba2208cad100ac))
- **bridge:** remove timeline dot from ConfirmDetailsItem ([#6053](https://github.com/cowprotocol/cowswap/issues/6053)) ([4a910d0](https://github.com/cowprotocol/cowswap/commit/4a910d063cbded0063a1d53e87b1a448f0367f3b))
- **bridge:** show at least when swap hasn't being completed yet ([#6052](https://github.com/cowprotocol/cowswap/issues/6052)) ([f6acd37](https://github.com/cowprotocol/cowswap/commit/f6acd370df192c0e95ae7faade336c821d3007bd))
- **bridge:** swap protocol icon colors for better contrast ([#6059](https://github.com/cowprotocol/cowswap/issues/6059)) ([52bbb97](https://github.com/cowprotocol/cowswap/commit/52bbb970383947f5ca56eb2abdad5d25d4ed27ed))
- **bridge:** update protocol icons to use correct color scheme ([#6056](https://github.com/cowprotocol/cowswap/issues/6056)) ([2530852](https://github.com/cowprotocol/cowswap/commit/2530852b801eb11c3246c1b8107d68f709a26d18))
- **bridge:** wait 0.5s between hook and order signing ([#6050](https://github.com/cowprotocol/cowswap/issues/6050)) ([e0479e7](https://github.com/cowprotocol/cowswap/commit/e0479e724d0bbc9bd8dbd960275015e6e44c4b19))

## [1.113.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.112.4...cowswap-v1.113.0) (2025-07-30)

### Features

- add warning banner if bridge fees are over limit ([#6009](https://github.com/cowprotocol/cowswap/issues/6009)) ([a11bd0a](https://github.com/cowprotocol/cowswap/commit/a11bd0a6d5c6145cb52bdd09d1286b35e565b80d))
- **bridge:** add bridging analytics ([#6029](https://github.com/cowprotocol/cowswap/issues/6029)) ([8940b85](https://github.com/cowprotocol/cowswap/commit/8940b857f2acc6cf0819b5b024d11a2080db3ab5))

### Bug Fixes

- **bridge:** adjust displayed amounts ([#6036](https://github.com/cowprotocol/cowswap/issues/6036)) ([1e44e2c](https://github.com/cowprotocol/cowswap/commit/1e44e2c57a27ecdab9b03f4522ec4eadb3bcd907))
- **bridge:** adjust success bridging message ([#6032](https://github.com/cowprotocol/cowswap/issues/6032)) ([8503a3c](https://github.com/cowprotocol/cowswap/commit/8503a3c57ad571a285750a3b6b90418f183035d1))
- **bridge:** close widget if dst token has another chainId ([9e4464d](https://github.com/cowprotocol/cowswap/commit/9e4464dca5652f07d6fa151f4256956e04defc1b))
- **bridge:** display chain name in token selector ([#6019](https://github.com/cowprotocol/cowswap/issues/6019)) ([090289c](https://github.com/cowprotocol/cowswap/commit/090289ccac53381871f078dde13aa7373ab3d198))
- **bridge:** slow network selection issue ([#6027](https://github.com/cowprotocol/cowswap/issues/6027)) ([6aed0f1](https://github.com/cowprotocol/cowswap/commit/6aed0f1c85faf2a96070bda2886415de0eaff53e))
- high fee warning banner style and logic ([#6044](https://github.com/cowprotocol/cowswap/issues/6044)) ([bb4aadb](https://github.com/cowprotocol/cowswap/commit/bb4aadbf1cba2bd8434e26a6b8f18c1f2838de0d))
- migrate tokens store from localStorage to indexedDB ([#6037](https://github.com/cowprotocol/cowswap/issues/6037)) ([99f67eb](https://github.com/cowprotocol/cowswap/commit/99f67eb97d2cb111f00292427ac4c8d40e353464))

## [1.112.4](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.112.3...cowswap-v1.112.4) (2025-07-25)

### Bug Fixes

- **url-trade-amounts:** don't store url state when amount is 0 ([#6024](https://github.com/cowprotocol/cowswap/issues/6024)) ([6cf148d](https://github.com/cowprotocol/cowswap/commit/6cf148d0b3a61f55376a5930e62bb7e423aa6c07))

## [1.112.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.112.2...cowswap-v1.112.3) (2025-07-22)

### Bug Fixes

- **time-offset:** detect time in the past ([#6011](https://github.com/cowprotocol/cowswap/issues/6011)) ([32f0746](https://github.com/cowprotocol/cowswap/commit/32f0746c7b91620e89a4efadf2eac7f3b67da606))

## [1.112.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.112.1...cowswap-v1.112.2) (2025-07-22)

### Bug Fixes

- **trade:** compare only selected metadata fields ([#6001](https://github.com/cowprotocol/cowswap/issues/6001)) ([#6006](https://github.com/cowprotocol/cowswap/issues/6006)) ([230e47c](https://github.com/cowprotocol/cowswap/commit/230e47c6f569d3c290238168cd1f9e1d587dd4b8))

## [1.112.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.112.0...cowswap-v1.112.1) (2025-07-10)

### Bug Fixes

- **balances:** update balances after network switching ([#5955](https://github.com/cowprotocol/cowswap/issues/5955)) ([9714e60](https://github.com/cowprotocol/cowswap/commit/9714e60d8ca4c1e287e749107d23e3185aa5377e))

## [1.112.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.111.3...cowswap-v1.112.0) (2025-07-10)

### Features

- **bridge:** display combined fee in collapsed accordion ([#5921](https://github.com/cowprotocol/cowswap/issues/5921)) ([0dbaa56](https://github.com/cowprotocol/cowswap/commit/0dbaa5662012967079c3d6f1bbb7797126639a01))
- **bridge:** display execution price in swap details ([#5920](https://github.com/cowprotocol/cowswap/issues/5920)) ([81d7f7a](https://github.com/cowprotocol/cowswap/commit/81d7f7a72f953d6e9423ada0c2732fd73ad6b092))
- **trade:** slippage config for integrators ([#5906](https://github.com/cowprotocol/cowswap/issues/5906)) ([cbfa3b1](https://github.com/cowprotocol/cowswap/commit/cbfa3b142571df7bdf55919b8ae6df986017aeab))

### Bug Fixes

- **account-proxy:** fetch prio balances for proxy ([#5928](https://github.com/cowprotocol/cowswap/issues/5928)) ([40d71c9](https://github.com/cowprotocol/cowswap/commit/40d71c9e2ebaa2722fcadd082f08bfec33f66325))
- add fontBold prop for customizable font weight ([#5949](https://github.com/cowprotocol/cowswap/issues/5949)) ([f212bf5](https://github.com/cowprotocol/cowswap/commit/f212bf56feec9ec1e3b39be9e75a670f8690bbfe))
- fix quote updating when window visibility changes ([#5938](https://github.com/cowprotocol/cowswap/issues/5938)) ([948ee77](https://github.com/cowprotocol/cowswap/commit/948ee775c9fdce02363c919a880756bee32b2fb0))

## [1.111.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.111.2...cowswap-v1.111.3) (2025-07-07)

### Bug Fixes

- empty change to trigger a deployment ([#5933](https://github.com/cowprotocol/cowswap/issues/5933)) ([c8a78a5](https://github.com/cowprotocol/cowswap/commit/c8a78a5519a0c7429b1ebadb7eecb22b39778bd6))

## [1.111.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.111.1...cowswap-v1.111.2) (2025-07-04)

### Bug Fixes

- **rpc:** add Polygon and Avalanche env vars to Vercel ([#5931](https://github.com/cowprotocol/cowswap/issues/5931)) ([0ad0c66](https://github.com/cowprotocol/cowswap/commit/0ad0c660b64bf689d56324b24aec7a168c7038cf))

## [1.111.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.111.0...cowswap-v1.111.1) (2025-07-04)

### Bug Fixes

- fix input amount validation for buy order ([#5929](https://github.com/cowprotocol/cowswap/issues/5929)) ([34391c2](https://github.com/cowprotocol/cowswap/commit/34391c25cefd040039c79308999556fa76d0e3f2))

## [1.111.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.110.1...cowswap-v1.111.0) (2025-07-03)

### Features

- **bridge:** add collapsible banner for proxy account information ([#5895](https://github.com/cowprotocol/cowswap/issues/5895)) ([0825186](https://github.com/cowprotocol/cowswap/commit/0825186e2870abf4c3251dd819a07802c69456dc))
- **hooks:** add Morpho Lending hook to registry ([#5646](https://github.com/cowprotocol/cowswap/issues/5646)) ([198db52](https://github.com/cowprotocol/cowswap/commit/198db528011ebaf4c2787be1d3413e2e105d2125))
- use `eip155` chain names adding chain parameter to walllet ([#5916](https://github.com/cowprotocol/cowswap/issues/5916)) ([318c1bc](https://github.com/cowprotocol/cowswap/commit/318c1bcbb7528fdd3abf233068cebfff371dbea9))

### Bug Fixes

- **eth-flow:** fix refund tx detection ([#5904](https://github.com/cowprotocol/cowswap/issues/5904)) ([76285e2](https://github.com/cowprotocol/cowswap/commit/76285e2e4e126f040791a31d8d34efe9a8b8dfa1))
- **limit-orders:** udpate quote when back from confirm ([#5922](https://github.com/cowprotocol/cowswap/issues/5922)) ([f3d721e](https://github.com/cowprotocol/cowswap/commit/f3d721eda45506f77ae3564f447994e87d9cd445))
- **progress-bar:** ignore active solvers flag from CMS ([#5905](https://github.com/cowprotocol/cowswap/issues/5905)) ([0af9abb](https://github.com/cowprotocol/cowswap/commit/0af9abb54abba01f0a19e3389c812d0210bde3ca))
- **trade-quote:** do not update quote when trade is not ready ([#5914](https://github.com/cowprotocol/cowswap/issues/5914)) ([e948ae8](https://github.com/cowprotocol/cowswap/commit/e948ae8d708767eaec600a3cf341abd7ebf7928e))
- **trade:** fix quote refetching triggers ([#5903](https://github.com/cowprotocol/cowswap/issues/5903)) ([bfd968c](https://github.com/cowprotocol/cowswap/commit/bfd968cc8d5cd6d7311ce5a31cda5db0a123fc8b))
- **trade:** updating priority balances ([#5884](https://github.com/cowprotocol/cowswap/issues/5884)) ([272cebc](https://github.com/cowprotocol/cowswap/commit/272cebcdf68a07dcc0066402dbd9d729a98d10e7))
- update buy COW link ([#5899](https://github.com/cowprotocol/cowswap/issues/5899)) ([52f917e](https://github.com/cowprotocol/cowswap/commit/52f917e17e7cc2431b42e66489fd2964ddfa57e4))

## [1.110.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.110.0...cowswap-v1.110.1) (2025-06-27)

### Bug Fixes

- **partner-fee:** update fee address ([#5896](https://github.com/cowprotocol/cowswap/issues/5896)) ([fc40661](https://github.com/cowprotocol/cowswap/commit/fc406616261ed1c77c6ee663ab9cc5e2f671232f))

## [1.110.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.109.0...cowswap-v1.110.0) (2025-06-20)

### Features

- account shows banner is COW token is unavaillable ([#5833](https://github.com/cowprotocol/cowswap/issues/5833)) ([b553228](https://github.com/cowprotocol/cowswap/commit/b55322899161785076f95ee420a1b796661a1e52))
- **auto-slippage:** apply auto slippage for ETH flow ([#5836](https://github.com/cowprotocol/cowswap/issues/5836)) ([5bd3807](https://github.com/cowprotocol/cowswap/commit/5bd38079e73380ee489727bcaff0614b89e24439))

## [1.109.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.108.2...cowswap-v1.109.0) (2025-06-18)

### Features

- **analytics:** enhance UTM handling and analytics readiness checks ([#5779](https://github.com/cowprotocol/cowswap/issues/5779)) ([3fb616c](https://github.com/cowprotocol/cowswap/commit/3fb616cf8f5b5ad7c1736bd095912d692bbf1fd5))
- hide non-prod envs from search engines ([#5800](https://github.com/cowprotocol/cowswap/issues/5800)) ([5ed181d](https://github.com/cowprotocol/cowswap/commit/5ed181d2a9f1f61f3bed3c971ea4eac4007277ea))

### Bug Fixes

- **limit-orders:** display prices in orders table ([#5808](https://github.com/cowprotocol/cowswap/issues/5808)) ([6393e2c](https://github.com/cowprotocol/cowswap/commit/6393e2c7a5ce0b537dcd10a4564f56106c374beb))
- make order progress bar UI more stable ([#5834](https://github.com/cowprotocol/cowswap/issues/5834)) ([80cebd1](https://github.com/cowprotocol/cowswap/commit/80cebd1104a0a2e30e12ce8a4b3d62c212559cec))
- reduce rerenders count and theme recalculation ([#5831](https://github.com/cowprotocol/cowswap/issues/5831)) ([96a7a35](https://github.com/cowprotocol/cowswap/commit/96a7a350f366615a1e5149097541b5e2ccf880f1))
- refetch quote when slippage changed ([#5824](https://github.com/cowprotocol/cowswap/issues/5824)) ([00238b9](https://github.com/cowprotocol/cowswap/commit/00238b9b526d6f71c16a46704dc22290234d10a1))
- **service-worker:** disable verbose workbox logging in production ([#5815](https://github.com/cowprotocol/cowswap/issues/5815)) ([cb53ccb](https://github.com/cowprotocol/cowswap/commit/cb53ccb5a39a8857dfc030f0fb13869060211c8a))
- **slippage:** cap auto-slippage with 50% ([#5807](https://github.com/cowprotocol/cowswap/issues/5807)) ([1bea824](https://github.com/cowprotocol/cowswap/commit/1bea824717d5e74c5389b7da7d99ac5ca4940925))
- **token-logo:** fix network logo size in mobile ([#5809](https://github.com/cowprotocol/cowswap/issues/5809)) ([6c4d2f4](https://github.com/cowprotocol/cowswap/commit/6c4d2f47771f3868a3fe530bc9ac1779175b2db5))
- **trade:** fix sellToken comparing for quote fetch skip ([#5802](https://github.com/cowprotocol/cowswap/issues/5802)) ([7786c99](https://github.com/cowprotocol/cowswap/commit/7786c99257b75b68c0d7436cd0676c50dd309d1e))
- **trade:** hide auto-slippage warning when amounts are not set ([#5811](https://github.com/cowprotocol/cowswap/issues/5811)) ([a1898bf](https://github.com/cowprotocol/cowswap/commit/a1898bf987156440bfad7e86a1350bf758e8ffc8))
- **trade:** reset loading state when confirm wasn't happen ([#5818](https://github.com/cowprotocol/cowswap/issues/5818)) ([38883ad](https://github.com/cowprotocol/cowswap/commit/38883ad6b137659a11b1ef766231a989b0b16d14))
- update to latest app-data ([#5762](https://github.com/cowprotocol/cowswap/issues/5762)) ([54e6882](https://github.com/cowprotocol/cowswap/commit/54e68826ea00c93834cf8f7cf1c17c7b6c4831e6))
- **widget:** do not request wallet capabilities for wallet-connect ([#5823](https://github.com/cowprotocol/cowswap/issues/5823)) ([49f22ad](https://github.com/cowprotocol/cowswap/commit/49f22ade0da4ffe95aaa11a6265cd4eeaf339e08))
- **widget:** get slippage value directly from active quote ([#5830](https://github.com/cowprotocol/cowswap/issues/5830)) ([154e374](https://github.com/cowprotocol/cowswap/commit/154e37490b7d558a3b182269bee6936751d3eba4))

## [1.108.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.108.1...cowswap-v1.108.2) (2025-06-06)

### Bug Fixes

- empty change to trigger cowswap deployment ([b06ba6a](https://github.com/cowprotocol/cowswap/commit/b06ba6ad20adfbbfbe3366f4eed787e2dd8fd21d))

## [1.108.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.108.0...cowswap-v1.108.1) (2025-05-29)

### Bug Fixes

- **twap:** use indexedDB to persist state ([#5771](https://github.com/cowprotocol/cowswap/issues/5771)) ([bf410ec](https://github.com/cowprotocol/cowswap/commit/bf410ecc1d27d0d9eadd835c1b74141c6cee4341))

## [1.108.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.107.1...cowswap-v1.108.0) (2025-05-28)

### Features

- **appzi:** disable appzi for Coinbase Wallet ([#5671](https://github.com/cowprotocol/cowswap/issues/5671)) ([381e4b1](https://github.com/cowprotocol/cowswap/commit/381e4b1e8a7b1eec9b99d9d21841c647d66a7420))

## [1.107.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.107.0...cowswap-v1.107.1) (2025-05-22)

### Bug Fixes

- update tokens lib ([#5746](https://github.com/cowprotocol/cowswap/issues/5746)) ([10c59fe](https://github.com/cowprotocol/cowswap/commit/10c59fe86ce3a497078e0c1091db0d87fc3493f9))

## [1.107.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.106.7...cowswap-v1.107.0) (2025-05-21)

### Features

- update tokens lib ([#5738](https://github.com/cowprotocol/cowswap/issues/5738)) ([2939365](https://github.com/cowprotocol/cowswap/commit/29393656301e33b3e38ee78001e18f7627321ea3))

## [1.106.7](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.106.6...cowswap-v1.106.7) (2025-05-19)

### Bug Fixes

- fix order presign flow ([#5714](https://github.com/cowprotocol/cowswap/issues/5714)) ([2ff6dbd](https://github.com/cowprotocol/cowswap/commit/2ff6dbdb6b723c304107c778f7eba3d0ef5b4a83))
- handle presign tx signature for Safe via Rabby ([#5711](https://github.com/cowprotocol/cowswap/issues/5711)) ([3e33751](https://github.com/cowprotocol/cowswap/commit/3e3375171a59e9fa536442222b87bf9622e7fd68))

## [1.106.6](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.106.5...cowswap-v1.106.6) (2025-05-16)

### Bug Fixes

- **permit:** dai permit issues ([#5680](https://github.com/cowprotocol/cowswap/issues/5680)) ([a9e2da0](https://github.com/cowprotocol/cowswap/commit/a9e2da026cab2b0e001adc7fb0ebf11d1b028089))

## [1.106.5](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.106.4...cowswap-v1.106.5) (2025-05-14)

### Bug Fixes

- update curve link ([#5694](https://github.com/cowprotocol/cowswap/issues/5694)) ([718c9b1](https://github.com/cowprotocol/cowswap/commit/718c9b16490fcc27eccbe7b35c033002fe94701a))

## [1.106.4](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.106.3...cowswap-v1.106.4) (2025-05-08)

### Bug Fixes

- skip quote fetching when appData is not changed ([#5676](https://github.com/cowprotocol/cowswap/issues/5676)) ([4d57e8c](https://github.com/cowprotocol/cowswap/commit/4d57e8c2454ad901a826f015e70dd956c33b6661))

## [1.106.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.106.2...cowswap-v1.106.3) (2025-05-08)

### Bug Fixes

- null change to trigger cowswap build ([#5675](https://github.com/cowprotocol/cowswap/issues/5675)) ([b6be5f5](https://github.com/cowprotocol/cowswap/commit/b6be5f52dd3c4a5022e21766b5d46d6041d2c4e5))

## [1.106.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.106.1...cowswap-v1.106.2) (2025-05-07)

### Bug Fixes

- button's text color on Confirm price impact modal ([#5664](https://github.com/cowprotocol/cowswap/issues/5664)) ([8f50581](https://github.com/cowprotocol/cowswap/commit/8f50581df40cedeb9e75b549a842b5afc61ea310))
- mix UI fixes ([#5666](https://github.com/cowprotocol/cowswap/issues/5666)) ([3a9ef2b](https://github.com/cowprotocol/cowswap/commit/3a9ef2baf46364876be84e781d0b456ccb247008))
- **tokens:** fix token import logic for user-added tokens ([#5668](https://github.com/cowprotocol/cowswap/issues/5668)) ([73aeba3](https://github.com/cowprotocol/cowswap/commit/73aeba388892106cb7bf7c9b5addef6d679d491d))
- **twap:** quote 405 error ([#5665](https://github.com/cowprotocol/cowswap/issues/5665)) ([1182531](https://github.com/cowprotocol/cowswap/commit/1182531efc94ec711ea0755d5e78f6b193e81c54))

## [1.106.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.106.0...cowswap-v1.106.1) (2025-05-01)

### Bug Fixes

- **twap:** chainid url v2 ([#5657](https://github.com/cowprotocol/cowswap/issues/5657)) ([aa9c4c5](https://github.com/cowprotocol/cowswap/commit/aa9c4c51706de3928bb46455ad8310d55be3eff4))

## [1.106.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.105.3...cowswap-v1.106.0) (2025-04-25)

### Features

- **notifications:** subscribe to Telegram notifications ([#5613](https://github.com/cowprotocol/cowswap/issues/5613)) ([293f9f7](https://github.com/cowprotocol/cowswap/commit/293f9f7aee73c5c9d0d8fc88e1a3a77bb7fe9456))
- **trade:** use Trading SDK in trade flows ([#5549](https://github.com/cowprotocol/cowswap/issues/5549)) ([d4eaad9](https://github.com/cowprotocol/cowswap/commit/d4eaad91d977a9dcb2add425ca09811c26de4b2c))

### Bug Fixes

- **deps-update:** bump react-router-dom from 6.24.0 to 7.5.1 ([#5618](https://github.com/cowprotocol/cowswap/issues/5618)) ([2470bfa](https://github.com/cowprotocol/cowswap/commit/2470bfaf7ec0629223ea4dd5b42f090dd58a45df))
- disable Swap if insufficient balance ([#5614](https://github.com/cowprotocol/cowswap/issues/5614)) ([71b74bc](https://github.com/cowprotocol/cowswap/commit/71b74bc691c107601500f29644659556bafc1e93))
- disable Swap in insufficient balance - updated logic ([#5637](https://github.com/cowprotocol/cowswap/issues/5637)) ([8f8f599](https://github.com/cowprotocol/cowswap/commit/8f8f599f9c5f6b956fa5fbd132e5ad2a77fc95bb))
- fix token list modal import on mobile ([#5599](https://github.com/cowprotocol/cowswap/issues/5599)) ([d23878e](https://github.com/cowprotocol/cowswap/commit/d23878e9cb09e63d981b7d398b5a0191d0026d30))
- **hooks:** make partiallyFillable orders in Hooks widget ([#5641](https://github.com/cowprotocol/cowswap/issues/5641)) ([1d34f7d](https://github.com/cowprotocol/cowswap/commit/1d34f7dfe29cb473fd9c3492b9e4004e8354051d))
- **links:** change links on suplus card and twap form ([#5596](https://github.com/cowprotocol/cowswap/issues/5596)) ([1674a60](https://github.com/cowprotocol/cowswap/commit/1674a60da10de0cefc4a9348687af9f6c6c2903f))
- progress bar image alignment during `executing` step ([#5624](https://github.com/cowprotocol/cowswap/issues/5624)) ([7fce9ec](https://github.com/cowprotocol/cowswap/commit/7fce9ecc03fa4435d18e16fc7aa4ec85365f4b56))
- update links on limit orders page ([#5636](https://github.com/cowprotocol/cowswap/issues/5636)) ([1350e61](https://github.com/cowprotocol/cowswap/commit/1350e61b31a452e5a7ac85a0e586473762b5bce3))
- **wallets:** hide trezor option ([#5630](https://github.com/cowprotocol/cowswap/issues/5630)) ([16f2eb7](https://github.com/cowprotocol/cowswap/commit/16f2eb7a99ea054e1f4b10be0184099d05ab1918))

## [1.105.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.105.2...cowswap-v1.105.3) (2025-04-03)

### Bug Fixes

- issue [#5379](https://github.com/cowprotocol/cowswap/issues/5379): page name not updating ([#5579](https://github.com/cowprotocol/cowswap/issues/5579)) ([a21e054](https://github.com/cowprotocol/cowswap/commit/a21e054f089ab5c367858800a1ee93c4dbed4af0))
- remove irrelevant link from cancellation modal ([#5580](https://github.com/cowprotocol/cowswap/issues/5580)) ([5c6ac46](https://github.com/cowprotocol/cowswap/commit/5c6ac46b9229d62e590799a8dfe9d01a0121b53a))

## [1.105.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.105.1...cowswap-v1.105.2) (2025-03-31)

### Bug Fixes

- **safe-app-fee:** replace Safe App Fee recipient address ([#5581](https://github.com/cowprotocol/cowswap/issues/5581)) ([f72485b](https://github.com/cowprotocol/cowswap/commit/f72485bc8b16fff0a96b5b045b83be1fd4e53368))

## [1.105.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.105.0...cowswap-v1.105.1) (2025-03-27)

### Bug Fixes

- **balances:** updated balances on network changes ([#5569](https://github.com/cowprotocol/cowswap/issues/5569)) ([1aaf6b5](https://github.com/cowprotocol/cowswap/commit/1aaf6b58a205be331e6668bdf411f93f6cbb32ca))

## [1.105.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.104.2...cowswap-v1.105.0) (2025-03-27)

### Features

- move inside a popup "copy address" and "view details" ([#5532](https://github.com/cowprotocol/cowswap/issues/5532)) ([c060193](https://github.com/cowprotocol/cowswap/commit/c060193028b716b7ba062d55dbc5cac67a170031))

### Bug Fixes

- **bridge:** ignore buy token selection when bridging is not enabled ([#5561](https://github.com/cowprotocol/cowswap/issues/5561)) ([bd7b501](https://github.com/cowprotocol/cowswap/commit/bd7b5012c6d5b4fb98812a4d374fd01da3e11d70))

## [1.104.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.104.1...cowswap-v1.104.2) (2025-03-24)

### Bug Fixes

- do not ask apporval for native sell token ([#5545](https://github.com/cowprotocol/cowswap/issues/5545)) ([ca29c8e](https://github.com/cowprotocol/cowswap/commit/ca29c8eb6dfd0d33f065c7c565ee7dd58378626d))

## [1.104.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.104.0...cowswap-v1.104.1) (2025-03-24)

### Bug Fixes

- **swap:** wait for a optimal quote before eth-flow ([#5530](https://github.com/cowprotocol/cowswap/issues/5530)) ([acd0f49](https://github.com/cowprotocol/cowswap/commit/acd0f493c28af15451b9cae0af34c80917bfb586))
- **trade:** reset recipient when turn off settings ([#5538](https://github.com/cowprotocol/cowswap/issues/5538)) ([0abfb94](https://github.com/cowprotocol/cowswap/commit/0abfb94c29a5317dd2cf920a73640adbaef14063))

## [1.104.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.103.5...cowswap-v1.104.0) (2025-03-20)

### Features

- add a warning message to the order limit price tooltip modal ([#5487](https://github.com/cowprotocol/cowswap/issues/5487)) ([ebe0bf0](https://github.com/cowprotocol/cowswap/commit/ebe0bf07d07f031660cd2b9044ef57fb794f260d))
- **bridge:** add network logo token icon ([#5511](https://github.com/cowprotocol/cowswap/issues/5511)) ([1e74585](https://github.com/cowprotocol/cowswap/commit/1e74585ebe0d4a2d9f1a535972192b820a643869))
- **bridge:** display tokens in selector from bridge provider ([#5489](https://github.com/cowprotocol/cowswap/issues/5489)) ([b5b08ee](https://github.com/cowprotocol/cowswap/commit/b5b08ee8da9c1746bd3b2147444c2090afdf3950))
- **bridge:** do not fetch balances too often ([#5509](https://github.com/cowprotocol/cowswap/issues/5509)) ([a673668](https://github.com/cowprotocol/cowswap/commit/a6736681aadc2e1e42dea3ca13827728976e4ce2))
- **bridge:** select sell token from another chain ([#5521](https://github.com/cowprotocol/cowswap/issues/5521)) ([f0fc900](https://github.com/cowprotocol/cowswap/commit/f0fc900c7035e47331e07b0d5b7a31674dc7bc13))
- bring arb1 feature flag back "Revert ([#5500](https://github.com/cowprotocol/cowswap/issues/5500))" ([#5519](https://github.com/cowprotocol/cowswap/issues/5519)) ([4aa518e](https://github.com/cowprotocol/cowswap/commit/4aa518e2bf640b0acac6201f773856fa9701554f))
- **learn:** enhance search and article fetching functionality ([#5461](https://github.com/cowprotocol/cowswap/issues/5461)) ([8344440](https://github.com/cowprotocol/cowswap/commit/8344440e8136a2f20fc9c0888ec6a39d64f6214c))
- remove arb1CowSwapFeePercentage feature flag ([#5500](https://github.com/cowprotocol/cowswap/issues/5500)) ([937686e](https://github.com/cowprotocol/cowswap/commit/937686e5a3770f4d99ebc95e032966a8795b86dc))

### Bug Fixes

- issue [#5490](https://github.com/cowprotocol/cowswap/issues/5490) ([#5495](https://github.com/cowprotocol/cowswap/issues/5495)) ([b98737d](https://github.com/cowprotocol/cowswap/commit/b98737de3e6ece64b92d9d62053d843e38069e7d))
- **wallets:** disable coinbase in widget mobile ([#5516](https://github.com/cowprotocol/cowswap/issues/5516)) ([7233573](https://github.com/cowprotocol/cowswap/commit/7233573925c164de35017a3c48fc2af00d6106d2))
- **wallets:** show MM warning only to affected/unknown versions ([#5510](https://github.com/cowprotocol/cowswap/issues/5510)) ([50c65fc](https://github.com/cowprotocol/cowswap/commit/50c65fc3b4b651534178f887c25657669ffd5f21))

## [1.103.5](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.103.4...cowswap-v1.103.5) (2025-03-10)

### Bug Fixes

- **swap:** disable button when costs warning is not accepted ([#5494](https://github.com/cowprotocol/cowswap/issues/5494)) ([cfdf773](https://github.com/cowprotocol/cowswap/commit/cfdf7731d4e08225f08381a9e3eecfbb67f6feb7))

## [1.103.4](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.103.3...cowswap-v1.103.4) (2025-03-10)

### Bug Fixes

- **swap:** update quote in confirm screen ([#5485](https://github.com/cowprotocol/cowswap/issues/5485)) ([91187d9](https://github.com/cowprotocol/cowswap/commit/91187d9129f571b131e381a4c1b46814b4f3b479))

## [1.103.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.103.2...cowswap-v1.103.3) (2025-03-07)

### Bug Fixes

- revert [#5456](https://github.com/cowprotocol/cowswap/issues/5456) as Safe tx service is live again ([#5486](https://github.com/cowprotocol/cowswap/issues/5486)) ([0737eda](https://github.com/cowprotocol/cowswap/commit/0737edab51859d402361b6179668fee6d8c5b595))

## [1.103.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.103.1...cowswap-v1.103.2) (2025-03-06)

### Bug Fixes

- **appzi:** remove open state styles ([b5f873b](https://github.com/cowprotocol/cowswap/commit/b5f873b944b947d1b6f4d9351c17b965a83a9941))

## [1.103.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.103.0...cowswap-v1.103.1) (2025-02-27)

### Bug Fixes

- **twap:** migrate to new Safe api for orders history ([#5456](https://github.com/cowprotocol/cowswap/issues/5456)) ([03c89fe](https://github.com/cowprotocol/cowswap/commit/03c89fe227c65c3f9f2c0852ff69c5f8170dde40))

## [1.103.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.102.0...cowswap-v1.103.0) (2025-02-25)

### Features

- **analytics:** migrate to GTM-based analytics ([#5360](https://github.com/cowprotocol/cowswap/issues/5360)) ([f404d02](https://github.com/cowprotocol/cowswap/commit/f404d0280d9d1d86cc249d70852a5c0ec9827475))

### Bug Fixes

- Orders table: 'Learn more' link update ([#5440](https://github.com/cowprotocol/cowswap/issues/5440)) ([49f4a26](https://github.com/cowprotocol/cowswap/commit/49f4a262a2262f56615f95e8e15d239a09a2ff81))
- **ui:** minor layout and styling tweaks across components ([#5437](https://github.com/cowprotocol/cowswap/issues/5437)) ([2602d1c](https://github.com/cowprotocol/cowswap/commit/2602d1ca0848571d09ef94a4ee6ff7024cdc736c))
- **volume-fee:** remove hardcoded stablecoins check for Safe fee ([#5436](https://github.com/cowprotocol/cowswap/issues/5436)) ([ce77355](https://github.com/cowprotocol/cowswap/commit/ce773552fe29fbca1571a17b9d0177522a847183))

## [1.102.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.101.0...cowswap-v1.102.0) (2025-02-17)

### Features

- **correlated-tokens:** use new CMS model Correlated Tokens ([#5427](https://github.com/cowprotocol/cowswap/issues/5427)) ([6ed415a](https://github.com/cowprotocol/cowswap/commit/6ed415a05c6a7f228fda704ea27c664d6c8d3321))

### Bug Fixes

- do not check capabilities in mobile wc ([#5429](https://github.com/cowprotocol/cowswap/issues/5429)) ([26b907d](https://github.com/cowprotocol/cowswap/commit/26b907dad4c7310bdc3e560e5592fdeb3db11b95))
- **twap:** do not show FallbackHandler warning after first order ([#5418](https://github.com/cowprotocol/cowswap/issues/5418)) ([337795a](https://github.com/cowprotocol/cowswap/commit/337795a4746e7a36c5144b0ff590c35bcad88a3f))

## [1.101.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.100.1...cowswap-v1.101.0) (2025-02-12)

### Features

- support EIP-5792 batch tx for Safe via WC ([#5417](https://github.com/cowprotocol/cowswap/issues/5417)) ([8aa612f](https://github.com/cowprotocol/cowswap/commit/8aa612f7b93a40d69efa364a10634863bc743e95))

### Bug Fixes

- use quote currency on fill at tooltip ([#5421](https://github.com/cowprotocol/cowswap/issues/5421)) ([24920e8](https://github.com/cowprotocol/cowswap/commit/24920e804b636baf715335a8cabb18d4762036e1))

## [1.100.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.100.0...cowswap-v1.100.1) (2025-02-07)

### Bug Fixes

- use address for default buy token ([#5410](https://github.com/cowprotocol/cowswap/issues/5410)) ([92c3a96](https://github.com/cowprotocol/cowswap/commit/92c3a96972b92807aa81709f08d84f9101264381))

## [1.100.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.99.0...cowswap-v1.100.0) (2025-02-06)

### Features

- use new deterministic ethflow contracts ([#5334](https://github.com/cowprotocol/cowswap/issues/5334)) ([f11fb61](https://github.com/cowprotocol/cowswap/commit/f11fb613b02825aa6c571ffdc3414086557b48e9))

## [1.99.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.98.2...cowswap-v1.99.0) (2025-02-05)

### Features

- **limit-orders:** upgrade and redesign ([#5249](https://github.com/cowprotocol/cowswap/issues/5249)) ([5c868bb](https://github.com/cowprotocol/cowswap/commit/5c868bb794d648363afb88371178ddc35deaf7a7))

### Bug Fixes

- **limit-orders:** do not display rate input when wrap/unwrap ([#5385](https://github.com/cowprotocol/cowswap/issues/5385)) ([d174a31](https://github.com/cowprotocol/cowswap/commit/d174a3128ec9569be4986738172076e2605e4283))
- **orders-table:** prevent excessive transactions on approvals ([#5390](https://github.com/cowprotocol/cowswap/issues/5390)) ([fce1931](https://github.com/cowprotocol/cowswap/commit/fce1931db0d07b33d7d1d03c291c2ff1528956fd))
- reset zero approval state ([#5387](https://github.com/cowprotocol/cowswap/issues/5387)) ([d9cd435](https://github.com/cowprotocol/cowswap/commit/d9cd43589a96084b84195df43d8fde729de66b17))
- **safe-app:** remove approval+order placement bundling banner ([#5393](https://github.com/cowprotocol/cowswap/issues/5393)) ([571029d](https://github.com/cowprotocol/cowswap/commit/571029d11f7c2d1afe608f8dd3481c404e0efea0))
- update chainId in TradeRouteContext from Account page ([#5348](https://github.com/cowprotocol/cowswap/issues/5348)) ([47a2787](https://github.com/cowprotocol/cowswap/commit/47a2787afe8d8b594327741fcca94433ba354baf))
- **usd-rate-input:** keep track of usd toggle in the rate input on limit form ([#5391](https://github.com/cowprotocol/cowswap/issues/5391)) ([95c2e22](https://github.com/cowprotocol/cowswap/commit/95c2e22a5f0e6b54906b5a43ab2d94264be660ae))

## [1.98.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.98.1...cowswap-v1.98.2) (2025-02-03)

### Bug Fixes

- display Metamask warning only for extension/mobile wallets ([#5370](https://github.com/cowprotocol/cowswap/issues/5370)) ([abb5683](https://github.com/cowprotocol/cowswap/commit/abb56834b1e21029ca66362f3b721cd47e080547))

## [1.98.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.98.0...cowswap-v1.98.1) (2025-01-31)

### Bug Fixes

- css for Metamask warning banner ([#5365](https://github.com/cowprotocol/cowswap/issues/5365)) ([753899d](https://github.com/cowprotocol/cowswap/commit/753899d1ec9b0b613a6602e35b24cbe2024c30b3))

## [1.98.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.97.1...cowswap-v1.98.0) (2025-01-31)

### Features

- warn users about metamask transactions ([#5362](https://github.com/cowprotocol/cowswap/issues/5362)) ([55e71b0](https://github.com/cowprotocol/cowswap/commit/55e71b09d512771185c75c80f291098796411689))

## [1.97.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.97.0...cowswap-v1.97.1) (2025-01-30)

### Bug Fixes

- type guard to make sure provider is a JsonRpcProvider ([#5357](https://github.com/cowprotocol/cowswap/issues/5357)) ([6a2e030](https://github.com/cowprotocol/cowswap/commit/6a2e030aa7f88ef207fad8910750b18dcf719503))

## [1.97.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.96.2...cowswap-v1.97.0) (2025-01-29)

### Features

- make useContract chainId aware and handle errors and loading state ([#5352](https://github.com/cowprotocol/cowswap/issues/5352)) ([d66e8ff](https://github.com/cowprotocol/cowswap/commit/d66e8ffc8668ad7563130228fb9bec28ae1d7e7e))

### Bug Fixes

- use provider.send('eth_chainId',[]) to avoid cached values ([#5354](https://github.com/cowprotocol/cowswap/issues/5354)) ([ad34521](https://github.com/cowprotocol/cowswap/commit/ad3452181287acb151b22d541feb156d208db482))

## [1.96.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.96.1...cowswap-v1.96.2) (2025-01-27)

### Bug Fixes

- **wrap/unwrap:** enforce chainId when wrapping/unwrapping ([#5349](https://github.com/cowprotocol/cowswap/issues/5349)) ([7023f6e](https://github.com/cowprotocol/cowswap/commit/7023f6e449924eafc7afa0154844c78b315c6b37))

## [1.96.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.96.0...cowswap-v1.96.1) (2025-01-09)

### Bug Fixes

- **token-lists:** remove old token lists from cache ([#5275](https://github.com/cowprotocol/cowswap/issues/5275)) ([1ca7211](https://github.com/cowprotocol/cowswap/commit/1ca7211729c552c1c834b12c2d343ce981b02cf1))

## [1.96.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.95.3...cowswap-v1.96.0) (2025-01-09)

### Features

- executedSurplusFee removal ([#5262](https://github.com/cowprotocol/cowswap/issues/5262)) ([3be8a65](https://github.com/cowprotocol/cowswap/commit/3be8a65309048d4082f2ce25f5b39624e092dbf2))
- **swap:** partial approve ([#5256](https://github.com/cowprotocol/cowswap/issues/5256)) ([f080ffd](https://github.com/cowprotocol/cowswap/commit/f080ffdb098612e729f3a3f829410ce78697979f))

## [1.95.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.95.2...cowswap-v1.95.3) (2024-12-23)

### Bug Fixes

- fix order filled condition for permit check ([#5253](https://github.com/cowprotocol/cowswap/issues/5253)) ([b81842c](https://github.com/cowprotocol/cowswap/commit/b81842c8aed196f23a9cbcb42d637299f1e7708e))

## [1.95.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.95.1...cowswap-v1.95.2) (2024-12-23)

### Bug Fixes

- **snackbars:** stick snackbars widget to header menu ([4582d67](https://github.com/cowprotocol/cowswap/commit/4582d67156364fe1866a40227f76c8101d11e1bd))
- **widget:** do not display Christmas background ([6a4ae4c](https://github.com/cowprotocol/cowswap/commit/6a4ae4cc7bad90c9dc1fcb1ef71f8635415cd3cd))

## [1.95.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.95.0...cowswap-v1.95.1) (2024-12-20)

### Bug Fixes

- **eth-flow:** set chainId explicitly when sending ethFlow tx ([#5244](https://github.com/cowprotocol/cowswap/issues/5244)) ([983536d](https://github.com/cowprotocol/cowswap/commit/983536d300a17e84dff691eb55d645b46ad1437b))

## [1.95.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.94.0...cowswap-v1.95.0) (2024-12-18)

### Features

- force release to release, pleaseeee ([a59eb27](https://github.com/cowprotocol/cowswap/commit/a59eb275a96fb13c9521784a051f734d947a1b1f))

## [1.94.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.93.2...cowswap-v1.94.0) (2024-12-18)

### Features

- allow 1 year max deadline ([#5227](https://github.com/cowprotocol/cowswap/issues/5227)) ([64e3f40](https://github.com/cowprotocol/cowswap/commit/64e3f40a19da19ba7d44f4ebcb1b494fd4426882))

### Bug Fixes

- account for a bad CMS request ([#5221](https://github.com/cowprotocol/cowswap/issues/5221)) ([8d2edd7](https://github.com/cowprotocol/cowswap/commit/8d2edd7d87f0622fdc5885b45175b89b49eae1ec))

## [1.93.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.93.1...cowswap-v1.93.2) (2024-12-13)

### Bug Fixes

- **twap:** cache fb handler verification for 10min ([#5200](https://github.com/cowprotocol/cowswap/issues/5200)) ([c09f073](https://github.com/cowprotocol/cowswap/commit/c09f07338868654a89ba570987a8bc9bec59141c))

## [1.93.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.93.0...cowswap-v1.93.1) (2024-12-12)

### Bug Fixes

- **volume-fee:** control safe app fees for stablecoins with ff ([#5187](https://github.com/cowprotocol/cowswap/issues/5187)) ([e7bc7c5](https://github.com/cowprotocol/cowswap/commit/e7bc7c5df35e233da9af8da950973a4272f10365))

## [1.93.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.92.2...cowswap-v1.93.0) (2024-12-11)

### Features

- **cow-fi:** upgrade project structure to /app ([#5167](https://github.com/cowprotocol/cowswap/issues/5167)) ([ed152f7](https://github.com/cowprotocol/cowswap/commit/ed152f7ac0fa62ab2c0b9c93035a551c3b8cb4b6))

## [1.92.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.92.1...cowswap-v1.92.2) (2024-12-05)

### Bug Fixes

- add safe apps fee in Base network ([#5161](https://github.com/cowprotocol/cowswap/issues/5161)) ([cefdb55](https://github.com/cowprotocol/cowswap/commit/cefdb55475f4989d745857fc9f8f2cfa77be5243))

## [1.92.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.92.0...cowswap-v1.92.1) (2024-12-05)

### Bug Fixes

- **twap:** fix orders fetching ([#5157](https://github.com/cowprotocol/cowswap/issues/5157)) ([47195e2](https://github.com/cowprotocol/cowswap/commit/47195e2d326650a1fc11960077bd4861bdfcf418))
- update safe fee tooltip label ([#5158](https://github.com/cowprotocol/cowswap/issues/5158)) ([d186042](https://github.com/cowprotocol/cowswap/commit/d186042fc75c79ccd95defe30f6b5e0d17792f17))

## [1.92.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.91.0...cowswap-v1.92.0) (2024-12-04)

### Features

- upgrade react@19 and next@15 ([#5147](https://github.com/cowprotocol/cowswap/issues/5147)) ([a00b1b9](https://github.com/cowprotocol/cowswap/commit/a00b1b930602ab1e6b2f0b3cd148497f68bf4cb5))

## [1.91.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.90.0...cowswap-v1.91.0) (2024-12-03)

### Features

- allow adding networks without invalidating local-storage ([#5134](https://github.com/cowprotocol/cowswap/issues/5134)) ([995b4c0](https://github.com/cowprotocol/cowswap/commit/995b4c05da90356c6621a92dc58efbd6f37349ff))
- **base:** add base chain support ([#5044](https://github.com/cowprotocol/cowswap/issues/5044)) ([4cf0c91](https://github.com/cowprotocol/cowswap/commit/4cf0c91a300d6fcdc026364e74c45e5b2f729f2b))
- improve custom hook validation messages ([#5123](https://github.com/cowprotocol/cowswap/issues/5123)) ([91bab8d](https://github.com/cowprotocol/cowswap/commit/91bab8dc3b124a32790c3bb1955b01dd3a75ea7b))
- **volume-fee:** add volume fee for Safe ([#5139](https://github.com/cowprotocol/cowswap/issues/5139)) ([bb14c6a](https://github.com/cowprotocol/cowswap/commit/bb14c6a6ecfaba7d1a9a1da5366fac054efb97aa))

### Bug Fixes

- display usd value for tokens with small prices ([#5137](https://github.com/cowprotocol/cowswap/issues/5137)) ([74c27fd](https://github.com/cowprotocol/cowswap/commit/74c27fd38e0280a5cf24575bf002a9598994ff95))
- **hooks-store:** update hooks learn link ([#5126](https://github.com/cowprotocol/cowswap/issues/5126)) ([a3b378c](https://github.com/cowprotocol/cowswap/commit/a3b378cda5be4d33fc816e9b3b4c62efe7df5c39))
- reset trade completely if default token is duplicated ([#5140](https://github.com/cowprotocol/cowswap/issues/5140)) ([32e1ca0](https://github.com/cowprotocol/cowswap/commit/32e1ca0108e8bf789d2bad01f8129d9343875bce))
- **wallet:** remove change wallet feature ([#5136](https://github.com/cowprotocol/cowswap/issues/5136)) ([329c1df](https://github.com/cowprotocol/cowswap/commit/329c1df3aa2e2617b0bb15a94904b51c6063ff3d))

## [1.90.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.89.0...cowswap-v1.90.0) (2024-11-21)

### Features

- **hooks-store:** add loading logo for hook-dapp ([#5112](https://github.com/cowprotocol/cowswap/issues/5112)) ([4b7267f](https://github.com/cowprotocol/cowswap/commit/4b7267fb6ea37c7bfcc896c7953b70fa8af2729d))
- refactor badge component and experimental icon ([#5102](https://github.com/cowprotocol/cowswap/issues/5102)) ([f642ce5](https://github.com/cowprotocol/cowswap/commit/f642ce5d5a8f2f81dbc72cb1d8942eaa8905bb3b))
- refactor trade container styles ([#5103](https://github.com/cowprotocol/cowswap/issues/5103)) ([29ab5c4](https://github.com/cowprotocol/cowswap/commit/29ab5c45971767716df2d048b87198ac1acb2c90))

### Bug Fixes

- **hooks-store:** fix custom hook alert title and trim slash from url ([#5117](https://github.com/cowprotocol/cowswap/issues/5117)) ([4858b7c](https://github.com/cowprotocol/cowswap/commit/4858b7c1cfd220b98d2f185682c6f71af2f8edfc))
- **hooks-store:** log simulation only on trade simulation ([#5101](https://github.com/cowprotocol/cowswap/issues/5101)) ([84f5d5e](https://github.com/cowprotocol/cowswap/commit/84f5d5e3252f78564821be67ad738009426150f1))
- **limit-orders:** do not crash when sell amount is giant ([#5120](https://github.com/cowprotocol/cowswap/issues/5120)) ([94d71f1](https://github.com/cowprotocol/cowswap/commit/94d71f1c785a682e608d00ad477f429ee4df4e9d))
- **yield:** show green banner only when vampire attack is ready ([#5064](https://github.com/cowprotocol/cowswap/issues/5064)) ([cd9f2e1](https://github.com/cowprotocol/cowswap/commit/cd9f2e18b36a280d25c8727f730414c95ea90979))

## [1.89.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.88.0...cowswap-v1.89.0) (2024-11-14)

### Features

- enable hooks using settings ([#5081](https://github.com/cowprotocol/cowswap/issues/5081)) ([20f543a](https://github.com/cowprotocol/cowswap/commit/20f543a4690e99e2df18a73995e476ce0efc4a6a))
- make hooks use partially fillable by default ([#5086](https://github.com/cowprotocol/cowswap/issues/5086)) ([27a8d4d](https://github.com/cowprotocol/cowswap/commit/27a8d4d0f827495cefb16c09c228151fc9f89426))
- misc hooks improvements ([#5079](https://github.com/cowprotocol/cowswap/issues/5079)) ([adec6fe](https://github.com/cowprotocol/cowswap/commit/adec6fecaed225531140ae947801be9d5ee52532))

### Bug Fixes

- add cow-shed page ([#5088](https://github.com/cowprotocol/cowswap/issues/5088)) ([a0bc92c](https://github.com/cowprotocol/cowswap/commit/a0bc92cf3ce8263c620ccd488cdf663028490324))
- add cow-shed page ([#5089](https://github.com/cowprotocol/cowswap/issues/5089)) ([1102691](https://github.com/cowprotocol/cowswap/commit/1102691f8f8260dbbcae9f2fba2629ef59b4384d))
- **combinedBalances:** Optimize balance diff calculations ([#5082](https://github.com/cowprotocol/cowswap/issues/5082)) ([38aae71](https://github.com/cowprotocol/cowswap/commit/38aae718e54fb50634706eafb973e8027d2b28df))

## [1.88.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.87.0...cowswap-v1.88.0) (2024-11-06)

### Features

- **protocol-fees:** arb1 protocol fee ([#5055](https://github.com/cowprotocol/cowswap/issues/5055)) ([ed176c3](https://github.com/cowprotocol/cowswap/commit/ed176c3ab95fe51065a905e05ca184f3abf7e282))
- **yield:** define token category by default for selection ([#5018](https://github.com/cowprotocol/cowswap/issues/5018)) ([7c18b7d](https://github.com/cowprotocol/cowswap/commit/7c18b7d85de6feac9c7e64740a93572f3af3c273))
- **yield:** display cow amm banner conditionally ([#5035](https://github.com/cowprotocol/cowswap/issues/5035)) ([1a517a3](https://github.com/cowprotocol/cowswap/commit/1a517a3f21b94c10b8e59e68bc49a569c1be904b))
- **yield:** display pools info in widget ([#5046](https://github.com/cowprotocol/cowswap/issues/5046)) ([562d020](https://github.com/cowprotocol/cowswap/commit/562d0207d1acf4e1735c4b3f629ff63dd65d3725))
- **yield:** use lp-token in widget ([#5013](https://github.com/cowprotocol/cowswap/issues/5013)) ([b66d206](https://github.com/cowprotocol/cowswap/commit/b66d2068a9f3bcaddc8da7df5499c17fc05f693f))

### Bug Fixes

- **hooks:** support native currency rescuing from proxy ([#5062](https://github.com/cowprotocol/cowswap/issues/5062)) ([843e00b](https://github.com/cowprotocol/cowswap/commit/843e00b0e84e8060b9241c6d4767962df3de96eb))
- remove isNotificationsFeedEnabled ([#5054](https://github.com/cowprotocol/cowswap/issues/5054)) ([0fbb9b5](https://github.com/cowprotocol/cowswap/commit/0fbb9b585c4beb0978309c8ebda7e8aa1f8bf57c))
- **swap:** take slippage into account for buy orders ([#5067](https://github.com/cowprotocol/cowswap/issues/5067)) ([21f39fe](https://github.com/cowprotocol/cowswap/commit/21f39fe3811fb65d6f1a98bb2185321f378afdd4))
- **widget:** remove irrelevant change trade params events ([#5060](https://github.com/cowprotocol/cowswap/issues/5060)) ([6ae8ca1](https://github.com/cowprotocol/cowswap/commit/6ae8ca1569d9248bb8f82bb3fea777eb03f12d49))

## [1.87.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.86.1...cowswap-v1.87.0) (2024-10-29)

### Features

- add vampire attack banner ([#4981](https://github.com/cowprotocol/cowswap/issues/4981)) ([5246046](https://github.com/cowprotocol/cowswap/commit/52460461d6cc80635a25aefe5b119dbd7de1fb69))
- **halloween:** add Halloween mode ([#5036](https://github.com/cowprotocol/cowswap/issues/5036)) ([791796d](https://github.com/cowprotocol/cowswap/commit/791796d139828f3dd0657222cbf98a5ce93ff321))
- **hook-store:** create bundle hooks tenderly simulation ([#4943](https://github.com/cowprotocol/cowswap/issues/4943)) ([435bfdf](https://github.com/cowprotocol/cowswap/commit/435bfdfa3e68cea1652bc00dcf5908bbc991d7b1))
- **swap-deadline:** higher swap deadline ([#5002](https://github.com/cowprotocol/cowswap/issues/5002)) ([f6f6f8c](https://github.com/cowprotocol/cowswap/commit/f6f6f8cb9c8df72857d55f42d1e521a6784f9126))

### Bug Fixes

- fix bad merge ([1abd825](https://github.com/cowprotocol/cowswap/commit/1abd82527dc1f96d6897533d750dcc6f2a51e7a0))
- fix trade type selector mobile view ([#5023](https://github.com/cowprotocol/cowswap/issues/5023)) ([661cf2f](https://github.com/cowprotocol/cowswap/commit/661cf2fcffa1b0e329a6df905c5949ee71ee24c7))
- **smart-slippage:** replace volatity with trade size on tooltips ([#5012](https://github.com/cowprotocol/cowswap/issues/5012)) ([9308fc1](https://github.com/cowprotocol/cowswap/commit/9308fc1e35ce5ecfdc69c76974136182352eeca0))
- sound widget logic ([#5051](https://github.com/cowprotocol/cowswap/issues/5051)) ([37d04c1](https://github.com/cowprotocol/cowswap/commit/37d04c168fff949ec453052feabf3e8d8795cfd1))
- **swap:** disable partial fills ([#5016](https://github.com/cowprotocol/cowswap/issues/5016)) ([cbbeb8b](https://github.com/cowprotocol/cowswap/commit/cbbeb8bc3d89796da989fd4b17a6eb6e3a4629a4))
- **swap:** fix safe eth-flow ([#5041](https://github.com/cowprotocol/cowswap/issues/5041)) ([09f5124](https://github.com/cowprotocol/cowswap/commit/09f512407f8a37d49ccd422e951da20e6733afc4))
- **swap:** reset widget start after successful swap ([#5047](https://github.com/cowprotocol/cowswap/issues/5047)) ([a062ff5](https://github.com/cowprotocol/cowswap/commit/a062ff5309c89fa3d1cddb56bc85a0a0badf0ca5))
- **trade:** use recipient address in order data ([#5040](https://github.com/cowprotocol/cowswap/issues/5040)) ([229f243](https://github.com/cowprotocol/cowswap/commit/229f243bd834da7d962c64bf151b5cf5db644259))

## [1.86.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.86.0...cowswap-v1.86.1) (2024-10-18)

### Bug Fixes

- **widget:** ignore selected eip6963 provider when in widget ([#5009](https://github.com/cowprotocol/cowswap/issues/5009)) ([3f8446b](https://github.com/cowprotocol/cowswap/commit/3f8446b48a4f493448b262959b943756a24382d9))

## [1.86.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.85.0...cowswap-v1.86.0) (2024-10-18)

### Features

- display new label for cow amm ([#4994](https://github.com/cowprotocol/cowswap/issues/4994)) ([531e63f](https://github.com/cowprotocol/cowswap/commit/531e63f666ffcafdaf8e2b1c2850991facbe5cf1))
- **hooks-store:** add claim vesting iframe hook ([#4924](https://github.com/cowprotocol/cowswap/issues/4924)) ([395f48f](https://github.com/cowprotocol/cowswap/commit/395f48f57d93de67305791fdb9a668bdd693074e))
- **hooks-store:** add sell/buy amounts to hook-dapp context ([#4990](https://github.com/cowprotocol/cowswap/issues/4990)) ([26cbffb](https://github.com/cowprotocol/cowswap/commit/26cbffbbfe8edbc0a4a9ba31fe9c0d42852118d9))
- **slippage:** small order slippage v2 ([#4934](https://github.com/cowprotocol/cowswap/issues/4934)) ([7b2a49c](https://github.com/cowprotocol/cowswap/commit/7b2a49c41ecfd62107a3128e771003743094d246))
- **smart-slippage:** update smart slippage text ([#4982](https://github.com/cowprotocol/cowswap/issues/4982)) ([4b89ecb](https://github.com/cowprotocol/cowswap/commit/4b89ecbf661e6c30193586c704e23c78b2bfc22b))
- **widget:** deadline widget param ([#4991](https://github.com/cowprotocol/cowswap/issues/4991)) ([ce3b5b8](https://github.com/cowprotocol/cowswap/commit/ce3b5b8adb5cc95a5ca3097d5cf2d45b249748c2))
- **widget:** hide bridge info ([#4992](https://github.com/cowprotocol/cowswap/issues/4992)) ([9842afd](https://github.com/cowprotocol/cowswap/commit/9842afdb887497d235a01538663488b0b8852bb5))
- **widget:** hide orders table ([#4993](https://github.com/cowprotocol/cowswap/issues/4993)) ([681fb20](https://github.com/cowprotocol/cowswap/commit/681fb20dab0b4155d50ad7f32c7a48cb95e084a3))

### Bug Fixes

- **smart-slippage:** fix smart slip tooltip and feature flag ([#5004](https://github.com/cowprotocol/cowswap/issues/5004)) ([c6ea5af](https://github.com/cowprotocol/cowswap/commit/c6ea5af5d24b9a806540d53d2a0d9e12799d4eff))

## [1.85.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.84.0...cowswap-v1.85.0) (2024-10-10)

### Features

- **hooks-store:** add dapp id to hook callData ([#4920](https://github.com/cowprotocol/cowswap/issues/4920)) ([7111756](https://github.com/cowprotocol/cowswap/commit/7111756e359a8e52daa674068f99217efe27ee5b))
- **hooks-store:** adjust hook details and rescue funds styles ([#4948](https://github.com/cowprotocol/cowswap/issues/4948)) ([aedc8d1](https://github.com/cowprotocol/cowswap/commit/aedc8d14c9b8dc3b25f964985b41b25229fd1547))
- **hooks-store:** style hook details ([#4932](https://github.com/cowprotocol/cowswap/issues/4932)) ([83184d2](https://github.com/cowprotocol/cowswap/commit/83184d23da3c812eff87bfc0ec5a2832af0ff235))
- **hooks-store:** use dappId from hook model to match with dapp ([#4938](https://github.com/cowprotocol/cowswap/issues/4938)) ([46699cb](https://github.com/cowprotocol/cowswap/commit/46699cbe6df02b0f7a3c6c380a04842e9f403a88))
- improve mobile rendering of custom recipient ([#4954](https://github.com/cowprotocol/cowswap/issues/4954)) ([64e58c6](https://github.com/cowprotocol/cowswap/commit/64e58c6a6995c8b91792aad5e68129cbf30b7c3a))
- rescue funds from CoW Shed Proxy ([#4935](https://github.com/cowprotocol/cowswap/issues/4935)) ([5fb7f34](https://github.com/cowprotocol/cowswap/commit/5fb7f344bec8dfd26177f62c765ed1e589c56a56))
- **swap:** display order hooks details ([#4925](https://github.com/cowprotocol/cowswap/issues/4925)) ([1e776fc](https://github.com/cowprotocol/cowswap/commit/1e776fc4f6dfb28eebf881e79bb45dbfd693e472))

### Bug Fixes

- **tokens-selector:** fix tokens displaying on mobile view ([#4929](https://github.com/cowprotocol/cowswap/issues/4929)) ([f055957](https://github.com/cowprotocol/cowswap/commit/f055957af450967b4bc4d58a15fc7a7b80f0aa77))

## [1.84.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.83.0...cowswap-v1.84.0) (2024-09-30)

### Features

- **cow-fi:** lazy load cms images /learn/ pages ([#4906](https://github.com/cowprotocol/cowswap/issues/4906)) ([897ce91](https://github.com/cowprotocol/cowswap/commit/897ce91ca60a6b2d3823e6a002c3bf64c5384afe))
- **cow-hooks:** add claim airdrop hook app ([#4897](https://github.com/cowprotocol/cowswap/issues/4897)) ([cab2407](https://github.com/cowprotocol/cowswap/commit/cab240778128dfbdd29f0873062a39b23695d577))
- **hooks-store:** import custom hook-dapps ([#4910](https://github.com/cowprotocol/cowswap/issues/4910)) ([5847017](https://github.com/cowprotocol/cowswap/commit/584701715500525365475660732edb6bbf7ba396))
- **hooks-store:** style hook store ([#4905](https://github.com/cowprotocol/cowswap/issues/4905)) ([9fca0d9](https://github.com/cowprotocol/cowswap/commit/9fca0d9e9fac5715d3d05eb1c1fe234083af03fc))
- **hooks-store:** support iframe hook-dapps ([#4885](https://github.com/cowprotocol/cowswap/issues/4885)) ([5116f29](https://github.com/cowprotocol/cowswap/commit/5116f296a0e4866d0a51a806b7abe55e809d26e9))

### Bug Fixes

- fix import list warning styles ([#4917](https://github.com/cowprotocol/cowswap/issues/4917)) ([fa3c4cb](https://github.com/cowprotocol/cowswap/commit/fa3c4cb09fb0728233de92c81c1e0a410143f65a))

## [1.83.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.82.0...cowswap-v1.83.0) (2024-09-18)

### Features

- **hook-store:** enhance items sorting ux ([#4893](https://github.com/cowprotocol/cowswap/issues/4893)) ([9d72b77](https://github.com/cowprotocol/cowswap/commit/9d72b77f35358e25510495eeb8903ba9a7c18558))

### Bug Fixes

- don't request network switching at page load ([#4903](https://github.com/cowprotocol/cowswap/issues/4903)) ([da375be](https://github.com/cowprotocol/cowswap/commit/da375be55f34bd35e5cf1152e0f3f5d0bcc92aa5))
- remove blocknative mempool checking ([#4902](https://github.com/cowprotocol/cowswap/issues/4902)) ([79fcfe4](https://github.com/cowprotocol/cowswap/commit/79fcfe41c84a272077e735382ffbbf313b01398c))

## [1.82.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.81.2...cowswap-v1.82.0) (2024-09-17)

### Features

- change finished step layout ([#4880](https://github.com/cowprotocol/cowswap/issues/4880)) ([181acb1](https://github.com/cowprotocol/cowswap/commit/181acb11f55485d6c76cfadbae618a6ed10ea79c))
- **hooks-store:** add order params and signer to hook dapp context ([#4878](https://github.com/cowprotocol/cowswap/issues/4878)) ([700da7e](https://github.com/cowprotocol/cowswap/commit/700da7e64c680072bf97ac240b04439a26ceaa0d))
- **hooks-store:** new design & refactoring ([#4859](https://github.com/cowprotocol/cowswap/issues/4859)) ([1b989fa](https://github.com/cowprotocol/cowswap/commit/1b989fa037b276d507adfa0462129ab53fe2ac6d))
- **smart-slippage:** add smartSlippage flag to appData quote metadata ([#4866](https://github.com/cowprotocol/cowswap/issues/4866)) ([e28364f](https://github.com/cowprotocol/cowswap/commit/e28364fee6c0c0d9b8c07b8bf5892b52e4c6e3dd))
- **smart-slippage:** improve ux ([#4826](https://github.com/cowprotocol/cowswap/issues/4826)) ([ce3ba87](https://github.com/cowprotocol/cowswap/commit/ce3ba875c5f6ebce3032e89ec5b231f59a9a4fc1))

### Bug Fixes

- **hooks-store:** ignore permit data for sc wallets ([#4875](https://github.com/cowprotocol/cowswap/issues/4875)) ([3d0bc32](https://github.com/cowprotocol/cowswap/commit/3d0bc32ea4a2ffa9cb073e321e8382e4a9b6a2e4))
- **widget:** widget tokens flickering ([#4883](https://github.com/cowprotocol/cowswap/issues/4883)) ([0f8f256](https://github.com/cowprotocol/cowswap/commit/0f8f256d3d0e717306be8def7d44aeb35811bb9e))

## [1.81.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.81.1...cowswap-v1.81.2) (2024-09-05)

### Bug Fixes

- **progress-bar:** fix styling issues ([#4841](https://github.com/cowprotocol/cowswap/issues/4841)) ([083d489](https://github.com/cowprotocol/cowswap/commit/083d489198033516d58e769075707d42e4fcaedc))
- **twap:** display relevant price after slippage ([#4844](https://github.com/cowprotocol/cowswap/issues/4844)) ([14064c0](https://github.com/cowprotocol/cowswap/commit/14064c0a8ebc9bbf7ca42edaec1e7311c1dfa641))
- **twap:** don't crash when slippage is 100 ([#4845](https://github.com/cowprotocol/cowswap/issues/4845)) ([f2f092c](https://github.com/cowprotocol/cowswap/commit/f2f092c66050b7fd9f5e7d56cf71d921c974af12))

## [1.81.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.81.0...cowswap-v1.81.1) (2024-08-29)

### Bug Fixes

- **widget:** update tokens based on widget params ([#4820](https://github.com/cowprotocol/cowswap/issues/4820)) ([659c95d](https://github.com/cowprotocol/cowswap/commit/659c95d225a0af2c58a5596ae1e55f3f4b4a1019))

## [1.81.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.80.0...cowswap-v1.81.0) (2024-08-27)

### Features

- **dynamic-slippage:** add tooltip and change message ([#4819](https://github.com/cowprotocol/cowswap/issues/4819)) ([75a16ac](https://github.com/cowprotocol/cowswap/commit/75a16aca98541b42583399b6aad3a99f7ced3ab7))
- **progress-bar-v2:** replace progress bar with v2 ([#4033](https://github.com/cowprotocol/cowswap/issues/4033)) ([e199bff](https://github.com/cowprotocol/cowswap/commit/e199bff492ad3f91df23be34a829ebe1f246444a))

### Bug Fixes

- adjust dynamic slippage wording ([a2375e6](https://github.com/cowprotocol/cowswap/commit/a2375e6651a6fba7d2a99cc67395011133486676))

## [1.80.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.79.0...cowswap-v1.80.0) (2024-08-14)

### Features

- add analytics event for closing CoW AMM banner ([#4790](https://github.com/cowprotocol/cowswap/issues/4790)) ([46add78](https://github.com/cowprotocol/cowswap/commit/46add78c41e8612986514ffa946cb60d1c180a33))
- add analytics for notifications ([#4785](https://github.com/cowprotocol/cowswap/issues/4785)) ([5755ca0](https://github.com/cowprotocol/cowswap/commit/5755ca0b60707319c88d210c32ee8ec0b2e198cd))

### Bug Fixes

- fix issue with the swap label don't showing ([#4789](https://github.com/cowprotocol/cowswap/issues/4789)) ([63c0f55](https://github.com/cowprotocol/cowswap/commit/63c0f55c3a5e6565484708fc0bb27251843cf1ee))

## [1.79.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.78.2...cowswap-v1.79.0) (2024-08-09)

### Features

- add cow amm banner ([#4780](https://github.com/cowprotocol/cowswap/issues/4780)) ([#4781](https://github.com/cowprotocol/cowswap/issues/4781)) ([19791e5](https://github.com/cowprotocol/cowswap/commit/19791e58c7f55248f475bb9ee767d3ca6d6936af))
- switch cowfi header cta button ([#4769](https://github.com/cowprotocol/cowswap/issues/4769)) ([f87c0fe](https://github.com/cowprotocol/cowswap/commit/f87c0feee1bd3dce0a524ff61b54c86265b81605))

### Bug Fixes

- height ([a224463](https://github.com/cowprotocol/cowswap/commit/a22446352e52a9752d5888fd86cbdec43d3f5d64))

## [1.78.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.78.1...cowswap-v1.78.2) (2024-08-02)

### Bug Fixes

- fix race condition with unsuported tokens ([#4762](https://github.com/cowprotocol/cowswap/issues/4762)) ([ee70bb0](https://github.com/cowprotocol/cowswap/commit/ee70bb0b10e98621909d1811c4fece520ae5c6b3))

## [1.78.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.78.0...cowswap-v1.78.1) (2024-07-31)

### Bug Fixes

- flashing network selector/tokens when connect to a wallet in ano… ([#4747](https://github.com/cowprotocol/cowswap/issues/4747)) ([856240f](https://github.com/cowprotocol/cowswap/commit/856240f688a8238ed4138a1c8ec053c34b2e4ce6))
- **twap:** make TWAP warning less scary ([#4728](https://github.com/cowprotocol/cowswap/issues/4728)) ([00b24d1](https://github.com/cowprotocol/cowswap/commit/00b24d1ada6b0673ddefbb3bff5ba4eb9b0988c9))

## [1.78.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.77.1...cowswap-v1.78.0) (2024-07-18)

### Features

- refactor and untangle analytics ([#4718](https://github.com/cowprotocol/cowswap/issues/4718)) ([ee396eb](https://github.com/cowprotocol/cowswap/commit/ee396eb1c4ef9a786810ed20b20020b4cb986460))

### Bug Fixes

- keep accordion open on price refresh ([#4725](https://github.com/cowprotocol/cowswap/issues/4725)) ([99ef519](https://github.com/cowprotocol/cowswap/commit/99ef519b48ea64e9bd76acbfe032778b23997e2d))

## [1.77.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.77.0...cowswap-v1.77.1) (2024-07-17)

### Bug Fixes

- **permit:** filter out permit signer and rotate it ([#4719](https://github.com/cowprotocol/cowswap/issues/4719)) ([bfb1f29](https://github.com/cowprotocol/cowswap/commit/bfb1f295997ba8cf16744afce45dbd19eb8990c6))
- **permit:** typefy hooks and allow only 1 permit ([#4726](https://github.com/cowprotocol/cowswap/issues/4726)) ([0e59ce1](https://github.com/cowprotocol/cowswap/commit/0e59ce1ef730ce37e15a50407da19b6816878c4d))

## [1.77.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.76.2...cowswap-v1.77.0) (2024-07-12)

### Features

- **hooks:** simulate hook transaction via Tenderly ([#4702](https://github.com/cowprotocol/cowswap/issues/4702)) ([19ee90a](https://github.com/cowprotocol/cowswap/commit/19ee90ab37638df29269bd47572898dcc94be8f4))
- **swap:** use smart slippage ([#4649](https://github.com/cowprotocol/cowswap/issues/4649)) ([ebb22ce](https://github.com/cowprotocol/cowswap/commit/ebb22cec497dfc696d32a2fd75ecc17cfd58eb41))
- update favicon icons and manifest ([#4689](https://github.com/cowprotocol/cowswap/issues/4689)) ([549bcc0](https://github.com/cowprotocol/cowswap/commit/549bcc0dea929efdb6adbffa956dac013a73c679))

### Bug Fixes

- **hooks:** link hooks page to swap trade state ([#4698](https://github.com/cowprotocol/cowswap/issues/4698)) ([bab250c](https://github.com/cowprotocol/cowswap/commit/bab250cb9888b3ec3dab422fc91fbaf23541b778))
- **limit:** clear limit output amount when price is empty ([#4678](https://github.com/cowprotocol/cowswap/issues/4678)) ([0620a9a](https://github.com/cowprotocol/cowswap/commit/0620a9a70a31687f70ec4abc6da280d54a823cb8))
- **limit:** missing price error takes precedence over missing approval ([#4693](https://github.com/cowprotocol/cowswap/issues/4693)) ([306059e](https://github.com/cowprotocol/cowswap/commit/306059ee46c57cb14bb69eb48f06aa6c85a9e4f6))
- **safe-bundle:** don't show active SWAP button unless trade is valid ([#4672](https://github.com/cowprotocol/cowswap/issues/4672)) ([1ea49ea](https://github.com/cowprotocol/cowswap/commit/1ea49ea7552ce8a314b35c9092bc234ba38fa66f))
- **trade:** display trade details when there is no usd value of costs ([#4704](https://github.com/cowprotocol/cowswap/issues/4704)) ([62e6b78](https://github.com/cowprotocol/cowswap/commit/62e6b78ea934836f709ef4a4c6ab5f817baf592a))
- vercel redirects ([#4686](https://github.com/cowprotocol/cowswap/issues/4686)) ([107ed3a](https://github.com/cowprotocol/cowswap/commit/107ed3ad74318c14ef608cd090d1086d6389426b))

## [1.76.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.76.1...cowswap-v1.76.2) (2024-07-05)

### Bug Fixes

- don't reset output amount when it's not expected ([#4663](https://github.com/cowprotocol/cowswap/issues/4663)) ([2a0310e](https://github.com/cowprotocol/cowswap/commit/2a0310e6ea56f9115cd435a433520272dbb9bf22))
- uploading appData too late ([#4667](https://github.com/cowprotocol/cowswap/issues/4667)) ([cf6f037](https://github.com/cowprotocol/cowswap/commit/cf6f0377e5f4b9a3fa5298acf6ba55c026ea3232))
- **widget:** always open links from widget markdown in a new tab ([#4671](https://github.com/cowprotocol/cowswap/issues/4671)) ([#4684](https://github.com/cowprotocol/cowswap/issues/4684)) ([9edbe5b](https://github.com/cowprotocol/cowswap/commit/9edbe5bbda714463a7b035624c44aa523b494468))

## [1.76.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.76.0...cowswap-v1.76.1) (2024-07-02)

### Bug Fixes

- **widget:** use custom label and content for partner fee ([#4646](https://github.com/cowprotocol/cowswap/issues/4646)) ([#4651](https://github.com/cowprotocol/cowswap/issues/4651)) ([2d71424](https://github.com/cowprotocol/cowswap/commit/2d714245fded22bba70b0d3197a28d43764eb6ee))

## [1.76.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.75.0...cowswap-v1.76.0) (2024-06-27)

### Features

- update legal pages ([#4619](https://github.com/cowprotocol/cowswap/issues/4619)) ([de136fe](https://github.com/cowprotocol/cowswap/commit/de136fe708aabb32ae9e23ae9170d296956fd737))

### Bug Fixes

- fix inconsistent use of the word favourite between US/UK version ([#4572](https://github.com/cowprotocol/cowswap/issues/4572)) ([c60f8b4](https://github.com/cowprotocol/cowswap/commit/c60f8b409291d6acd1ee997b3cb2fcac24acb325))
- **limit-orders:** redesign confirm modal context usage ([#4628](https://github.com/cowprotocol/cowswap/issues/4628)) ([856f180](https://github.com/cowprotocol/cowswap/commit/856f180573c156c9da73bf68a8a7317eea49cb67))
- **trade:** keep trade state after navigating from trade widgets ([#4601](https://github.com/cowprotocol/cowswap/issues/4601)) ([56d4eda](https://github.com/cowprotocol/cowswap/commit/56d4eda76007d60292a5be288c68e98a918b638a))

## [1.75.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.74.1...cowswap-v1.75.0) (2024-06-25)

### Features

- update vcow image ([#4611](https://github.com/cowprotocol/cowswap/issues/4611)) ([8212880](https://github.com/cowprotocol/cowswap/commit/821288029e011b104598fb58c8174ee2bf840f80))

### Bug Fixes

- update cow token logo ([#4608](https://github.com/cowprotocol/cowswap/issues/4608)) ([51ad5f4](https://github.com/cowprotocol/cowswap/commit/51ad5f47a7e4bf0e4ea8b9998774a82874f47306))
- **widget:** override new button text color ([#4616](https://github.com/cowprotocol/cowswap/issues/4616)) ([77793a4](https://github.com/cowprotocol/cowswap/commit/77793a4f0f740494ec929966efc64ebd0f24b9f9))

## [1.74.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.74.0...cowswap-v1.74.1) (2024-06-25)

### Bug Fixes

- improve UI responsiveness ([#4593](https://github.com/cowprotocol/cowswap/issues/4593)) ([2ba1492](https://github.com/cowprotocol/cowswap/commit/2ba14925c590b5939d26658543c16a512fff7bf1))
- use same settings icon on all forms ([#4594](https://github.com/cowprotocol/cowswap/issues/4594)) ([49f550f](https://github.com/cowprotocol/cowswap/commit/49f550f1ffdeb189c540d6141f23f750e51ba597))

## [1.74.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.73.0...cowswap-v1.74.0) (2024-06-24)

### Features

- **explorer:** truncated orderId with CSS ([#4557](https://github.com/cowprotocol/cowswap/issues/4557)) ([88b5c06](https://github.com/cowprotocol/cowswap/commit/88b5c061beefdf7866a39a84a940ea01715e9c0b))
- **rebranding:** merge 📦 Big Package "Re-branding" 📦 ([#4543](https://github.com/cowprotocol/cowswap/issues/4543)) ([ce9ab43](https://github.com/cowprotocol/cowswap/commit/ce9ab4317f304c86e3e1ec37825379e427099518))
- theme unification and cleaning ([#4580](https://github.com/cowprotocol/cowswap/issues/4580)) ([c1538b1](https://github.com/cowprotocol/cowswap/commit/c1538b16d9c890c95d73ea92ffb93b2065233d90))

### Bug Fixes

- detect a connected user in a safe ([#4508](https://github.com/cowprotocol/cowswap/issues/4508)) ([0fed667](https://github.com/cowprotocol/cowswap/commit/0fed667d7063c9db07f5cd5671dcc36ee25ab685))
- **rebranding:** polish UI ([#4581](https://github.com/cowprotocol/cowswap/issues/4581)) ([a038458](https://github.com/cowprotocol/cowswap/commit/a038458a23d91fb9b624679950ee6492a966ccba))
- remove SafeTokenWarning banner ([#4578](https://github.com/cowprotocol/cowswap/issues/4578)) ([778e392](https://github.com/cowprotocol/cowswap/commit/778e3926d1cc3f7d9daa3e97f09639f5a4352f37))
- reset isDropdownVisible status in large screen ([#4584](https://github.com/cowprotocol/cowswap/issues/4584)) ([d5fa633](https://github.com/cowprotocol/cowswap/commit/d5fa63339f8c65a89631ab07540518329c8c674f))
- **twap:** improve output amount resetting logic ([#4571](https://github.com/cowprotocol/cowswap/issues/4571)) ([9109d7c](https://github.com/cowprotocol/cowswap/commit/9109d7cc5e394d5806e2cf899333de3df5b4db23))
- **widget:** fix widget usage in more than one iframe ([#4586](https://github.com/cowprotocol/cowswap/issues/4586)) ([65522e5](https://github.com/cowprotocol/cowswap/commit/65522e57d0f3f9a5692cadc32bed475e35b9f7d1))

## [1.73.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.72.1...cowswap-v1.73.0) (2024-06-18)

### Features

- cowswap volume fee ([#4547](https://github.com/cowprotocol/cowswap/issues/4547)) ([85ef997](https://github.com/cowprotocol/cowswap/commit/85ef997771a7ce5e51d6b1f41335d89913b5dfbb))
- **limit-orders:** add partner fee (variant A) ([#4502](https://github.com/cowprotocol/cowswap/issues/4502)) ([9e12875](https://github.com/cowprotocol/cowswap/commit/9e12875ed9a7625ae9e7f5c26b3a8a680b828e34))
- **limit-orders:** allow partner fee (variant B) ([#4467](https://github.com/cowprotocol/cowswap/issues/4467)) ([72d9af8](https://github.com/cowprotocol/cowswap/commit/72d9af8869618e8f12aa2170326cf18b35db786a))
- reduce ethflow slippage for non mainnet chains ([#4524](https://github.com/cowprotocol/cowswap/issues/4524)) ([8c47780](https://github.com/cowprotocol/cowswap/commit/8c4778022b9d4970c0aa716f66285a04dac4c101))
- **trade:** sync trade amounts between widgets ([#4521](https://github.com/cowprotocol/cowswap/issues/4521)) ([538bf04](https://github.com/cowprotocol/cowswap/commit/538bf04cc38744af04a719d5f4261f0951a07203))
- **twap:** add partner fee ([#4496](https://github.com/cowprotocol/cowswap/issues/4496)) ([a882522](https://github.com/cowprotocol/cowswap/commit/a88252272229728663941d291a4a3813d90e97a8))
- update T&C for arb1 ([#4552](https://github.com/cowprotocol/cowswap/issues/4552)) ([f43786e](https://github.com/cowprotocol/cowswap/commit/f43786e90a040c42a0cb58c38c8280a0cd5a5acb))
- **widget:** use flexible config for partner fee ([#4546](https://github.com/cowprotocol/cowswap/issues/4546)) ([e23194a](https://github.com/cowprotocol/cowswap/commit/e23194acde8d97b8b4f852e73f4f59b33e65a8b8))

### Bug Fixes

- **arb1:** adjust progress bar timing to 40s ([#4523](https://github.com/cowprotocol/cowswap/issues/4523)) ([49e0957](https://github.com/cowprotocol/cowswap/commit/49e0957a8b2228d655038b3beebf7e5084f70120))
- connect wallet in e2e tests ([#4531](https://github.com/cowprotocol/cowswap/issues/4531)) ([0b5c369](https://github.com/cowprotocol/cowswap/commit/0b5c369f633151fc7f77768d6f39a4580d1c553f))
- display network selector for Rabby + Safe ([#4510](https://github.com/cowprotocol/cowswap/issues/4510)) ([1bfafeb](https://github.com/cowprotocol/cowswap/commit/1bfafeb1b10ea8b5622827a3f84f19faeab95b70))
- **limit:** do not allow wrap without full balance ([#4526](https://github.com/cowprotocol/cowswap/issues/4526)) ([7142d1c](https://github.com/cowprotocol/cowswap/commit/7142d1c3a5215aca3e4c1e793501feb25f0fc402))
- **quotes:** remove verified quotes ([#4528](https://github.com/cowprotocol/cowswap/issues/4528)) ([d05b397](https://github.com/cowprotocol/cowswap/commit/d05b397a2054a88246f4c9e73bc08ee411f33d70))
- **slippage:** always reset ethflow slippage when changing networks ([#4559](https://github.com/cowprotocol/cowswap/issues/4559)) ([e34cf14](https://github.com/cowprotocol/cowswap/commit/e34cf14b6279f12751071762bf97d50240c721b6))
- **trade:** check recipient against account and ens name ([#4530](https://github.com/cowprotocol/cowswap/issues/4530)) ([d2dd0b6](https://github.com/cowprotocol/cowswap/commit/d2dd0b6aa835904e4fbe191ef63bca586a222c60))
- **trade:** display recipient on confirm screen ([#4558](https://github.com/cowprotocol/cowswap/issues/4558)) ([7e8e3e6](https://github.com/cowprotocol/cowswap/commit/7e8e3e6ec9d2ed214ae37481e296800ecb17aed1))
- **widget:** allow using walletconnect in widget mobile ([#4522](https://github.com/cowprotocol/cowswap/issues/4522)) ([ff58638](https://github.com/cowprotocol/cowswap/commit/ff586381f673314cf5d847f4f52da2e9e4015bea))
- **widget:** remove favorite tooltip for widget ([#4527](https://github.com/cowprotocol/cowswap/issues/4527)) ([3b864f5](https://github.com/cowprotocol/cowswap/commit/3b864f57c09fdb74a4fdc90e93c6a64e1e30315f))

## [1.72.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.72.0...cowswap-v1.72.1) (2024-06-06)

### Bug Fixes

- force release please to make a release ([#4517](https://github.com/cowprotocol/cowswap/issues/4517)) ([a5029cd](https://github.com/cowprotocol/cowswap/commit/a5029cd122d9fb2420680b2164573fa182b16bd3))

## [1.72.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.71.1...cowswap-v1.72.0) (2024-06-06)

### Features

- expose the address of a token in the HTML ([#4501](https://github.com/cowprotocol/cowswap/issues/4501)) ([0d5f468](https://github.com/cowprotocol/cowswap/commit/0d5f468e48c1b2dee56375bc80ed3f3c785c6b66))
- use bff proxies ([#4491](https://github.com/cowprotocol/cowswap/issues/4491)) ([cb9586b](https://github.com/cowprotocol/cowswap/commit/cb9586bbb4f78498a39b2b01c6bb1e4255dd0c46))

### Bug Fixes

- fix lint issue ([#4514](https://github.com/cowprotocol/cowswap/issues/4514)) ([48a7536](https://github.com/cowprotocol/cowswap/commit/48a75363422e5e63e246f0553e8372ce94a3f6b6))

## [1.71.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.71.0...cowswap-v1.71.1) (2024-06-04)

### Bug Fixes

- change something for cowswap to deploy with release please ([#4506](https://github.com/cowprotocol/cowswap/issues/4506)) ([df0c832](https://github.com/cowprotocol/cowswap/commit/df0c8325d77a097161aa4da9490d3bc3d6dcd94c))

## [1.71.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.70.0...cowswap-v1.71.0) (2024-05-29)

### Features

- add support for ERC-3770 on recipient addr ([#4418](https://github.com/cowprotocol/cowswap/issues/4418)) ([3e1732d](https://github.com/cowprotocol/cowswap/commit/3e1732dfb11f2cb4fdb815802e68c1d03af29c80))
- **arbitrum:** add arbitrum_one ([#4407](https://github.com/cowprotocol/cowswap/issues/4407)) ([166e33f](https://github.com/cowprotocol/cowswap/commit/166e33f3c494972738b154cf844584dd78e12c7d))
- don't pollute the history with widget changes ([#4470](https://github.com/cowprotocol/cowswap/issues/4470)) ([9e813bd](https://github.com/cowprotocol/cowswap/commit/9e813bd835f67f6d3676a2e06164606e7c434d5a))
- improve message for wrong prefix on networks ([#4468](https://github.com/cowprotocol/cowswap/issues/4468)) ([fdb36e5](https://github.com/cowprotocol/cowswap/commit/fdb36e57ec937c883106d200df130e3072181f02))

### Bug Fixes

- **explorer:** adjust almost fully filled orders displaying ([#4482](https://github.com/cowprotocol/cowswap/issues/4482)) ([3a5d654](https://github.com/cowprotocol/cowswap/commit/3a5d65484ab8818f5a5ba6aa18e6519243f686ee))
- fix safe read-only button tooltip ([#4475](https://github.com/cowprotocol/cowswap/issues/4475)) ([f33a1eb](https://github.com/cowprotocol/cowswap/commit/f33a1ebb5eb347e62deca26211a7779f41db63df))
- **limit-orders:** adjust almost fully filled orders displaying ([#4477](https://github.com/cowprotocol/cowswap/issues/4477)) ([d89a0d4](https://github.com/cowprotocol/cowswap/commit/d89a0d4ba76836c05526091c9ab6bee8a5048616))
- **limit-orders:** don't update trade context after review modal open ([#4476](https://github.com/cowprotocol/cowswap/issues/4476)) ([972ddd9](https://github.com/cowprotocol/cowswap/commit/972ddd93b2ad3c8cb7fbbf7a4ce4c1e452324fe0))
- navigate with widget awareness ([#4471](https://github.com/cowprotocol/cowswap/issues/4471)) ([f0c4134](https://github.com/cowprotocol/cowswap/commit/f0c41344eea751006a4fe0b66865b2c5c30a5310))
- **usd-estimation:** no usd estimations for native ([#4352](https://github.com/cowprotocol/cowswap/issues/4352)) ([e986ec4](https://github.com/cowprotocol/cowswap/commit/e986ec4812119ed5c79347efe8d21aa25c9629dd))

## [1.70.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.69.0...cowswap-v1.70.0) (2024-05-22)

### Features

- notifications feed ([#4409](https://github.com/cowprotocol/cowswap/issues/4409)) ([d6f2987](https://github.com/cowprotocol/cowswap/commit/d6f2987b57e3b5bd90d029aca0215134ec1a050b))
- **usd-estimation:** add defillama price source ([#4341](https://github.com/cowprotocol/cowswap/issues/4341)) ([96a0343](https://github.com/cowprotocol/cowswap/commit/96a03437710b807c966debdaa8ce5219ddaff7a4))
- **wallets:** support eip6963 multi-injected providers ([#4416](https://github.com/cowprotocol/cowswap/issues/4416)) ([85a78bb](https://github.com/cowprotocol/cowswap/commit/85a78bbfe9b0a8fe5428b25aba0b38944b10987d))

### Bug Fixes

- **notifications:** don't fail when CMS API is down ([#4464](https://github.com/cowprotocol/cowswap/issues/4464)) ([6ba4e76](https://github.com/cowprotocol/cowswap/commit/6ba4e76d89304cea1941ba77dd9d976911338288))
- **twap:** lower minimum sell amount ([#4428](https://github.com/cowprotocol/cowswap/issues/4428)) ([fb9e91b](https://github.com/cowprotocol/cowswap/commit/fb9e91ba5e46a2df3bef15842a5da9a1cfa6d534))
- **widget-cfg:** don't request network switching with standalone mode ([#4463](https://github.com/cowprotocol/cowswap/issues/4463)) ([41ef4cc](https://github.com/cowprotocol/cowswap/commit/41ef4cc83358c17742fb3e5472e1aa8dc19d475d))

## [1.69.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.68.5...cowswap-v1.69.0) (2024-05-14)

### Features

- support counterfactual safes ([461b83a](https://github.com/cowprotocol/cowswap/commit/461b83a139509ef308e3d147e7674f53ca52fe73))

## [1.68.5](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.68.4...cowswap-v1.68.5) (2024-05-13)

### Bug Fixes

- clean outdated localStorage stores ([#4413](https://github.com/cowprotocol/cowswap/issues/4413)) ([a193338](https://github.com/cowprotocol/cowswap/commit/a193338717134d5a2f3a9c02a73b865553e99d38))

## [1.68.4](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.68.3...cowswap-v1.68.4) (2024-05-03)

### Bug Fixes

- **widget:** improve PartnerFeeDiscarded error ([#4405](https://github.com/cowprotocol/cowswap/issues/4405)) ([2053e98](https://github.com/cowprotocol/cowswap/commit/2053e980adaac7a422a30933e2ce635ea32c2727))

## [1.68.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.68.2...cowswap-v1.68.3) (2024-05-03)

### Bug Fixes

- **widget:** log an error when partnerFee was discarded ([#4403](https://github.com/cowprotocol/cowswap/issues/4403)) ([4131598](https://github.com/cowprotocol/cowswap/commit/413159818fc0e44315041dba2daf73a87d021d53))

## [1.68.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.68.1...cowswap-v1.68.2) (2024-05-02)

### Bug Fixes

- fix ipfs relative paths ([#4400](https://github.com/cowprotocol/cowswap/issues/4400)) ([322d72a](https://github.com/cowprotocol/cowswap/commit/322d72a8e9eb4ef01402af6c7df4dc0cf0ab0428))

## [1.68.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.68.0...cowswap-v1.68.1) (2024-05-02)

### Bug Fixes

- deploy to IPFS automatically ([#4397](https://github.com/cowprotocol/cowswap/issues/4397)) ([754066c](https://github.com/cowprotocol/cowswap/commit/754066c6f58c2195fa392442136205b05ad52cc7))

## [1.68.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.67.0...cowswap-v1.68.0) (2024-05-02)

### Features

- add coingecko token list to Gnosis chain ([#4365](https://github.com/cowprotocol/cowswap/issues/4365)) ([9bc853f](https://github.com/cowprotocol/cowswap/commit/9bc853fd4089669d9bb046d6bb8fc2fe60c0ffe0))

## [1.67.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.66.0...cowswap-v1.67.0) (2024-05-01)

### Features

- allow to modify the label of the fee and its tooltip ([a5dd0ba](https://github.com/cowprotocol/cowswap/commit/a5dd0baf19e6831fc135dd6c089e66ea0edd14f4))
- hide tooltips on scroll ([8d68cb1](https://github.com/cowprotocol/cowswap/commit/8d68cb1a8e58a9d8fd1dffc57143828c55e3222e))
- improve UX for tooltips on mobile ([8d68cb1](https://github.com/cowprotocol/cowswap/commit/8d68cb1a8e58a9d8fd1dffc57143828c55e3222e))
- unify all tooltips so the behavior is coherent ([8d68cb1](https://github.com/cowprotocol/cowswap/commit/8d68cb1a8e58a9d8fd1dffc57143828c55e3222e))

## [1.66.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.65.2...cowswap-v1.66.0) (2024-04-23)

### Features

- **swap:** display warning for safe token ([#4290](https://github.com/cowprotocol/cowswap/issues/4290)) ([1e20da6](https://github.com/cowprotocol/cowswap/commit/1e20da6ae9ba4647a139f526ae0548ea67f9180e))
- **swap:** improve read only message for safe ([#4296](https://github.com/cowprotocol/cowswap/issues/4296)) ([e58aee3](https://github.com/cowprotocol/cowswap/commit/e58aee39c3d85f267218a8575f85f7495dc8d290))

### Bug Fixes

- **swap:** display order button in the widget top ([#4297](https://github.com/cowprotocol/cowswap/issues/4297)) ([16d1def](https://github.com/cowprotocol/cowswap/commit/16d1def3fbb1a3bb803cf2e1978dcd96668f8bc9))

## [1.65.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.65.1...cowswap-v1.65.2) (2024-04-18)

### Bug Fixes

- **approve:** remove Metamask special approve flow ([#4244](https://github.com/cowprotocol/cowswap/issues/4244)) ([6d13b22](https://github.com/cowprotocol/cowswap/commit/6d13b223e9cc916a41a9735e9a930880e4a80d15))
- **blocknative:** fix blocknative invalid tx hash ([#4258](https://github.com/cowprotocol/cowswap/issues/4258)) ([2994b50](https://github.com/cowprotocol/cowswap/commit/2994b501aafb0e232c9cc32514f8d708ee5ebbb7))
- display initial for tokens without image ([#4230](https://github.com/cowprotocol/cowswap/issues/4230)) ([ca7d62c](https://github.com/cowprotocol/cowswap/commit/ca7d62c1469bb54a6955d3007a779b23ea3985e6))
- **sentry:** ignore apple devices TypeError ([#4252](https://github.com/cowprotocol/cowswap/issues/4252)) ([33f697b](https://github.com/cowprotocol/cowswap/commit/33f697bd267646b39266831792fb0dc560b8d218))
- **tooltips:** replace tooltip &lt;p&gt; with <br /> ([#4253](https://github.com/cowprotocol/cowswap/issues/4253)) ([ed5f9d2](https://github.com/cowprotocol/cowswap/commit/ed5f9d2346206f194eeeb791a3cb1237d8b934d2))
- **trade:** take time offset into account for quote and order validTo ([#4236](https://github.com/cowprotocol/cowswap/issues/4236)) ([7184ad4](https://github.com/cowprotocol/cowswap/commit/7184ad4655c3ae74fde084e306426fc49a11a360))

## [1.65.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.65.0...cowswap-v1.65.1) (2024-04-15)

### Bug Fixes

- **widget:** don't reset palette state while navigating ([#4239](https://github.com/cowprotocol/cowswap/issues/4239)) ([b963bc3](https://github.com/cowprotocol/cowswap/commit/b963bc32739084e729320c49c50f51e8aed86616))

## [1.65.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.64.3...cowswap-v1.65.0) (2024-04-11)

### Features

- **recreate:** add analytics events for recreate modal ([#4134](https://github.com/cowprotocol/cowswap/issues/4134)) ([fb3a0b9](https://github.com/cowprotocol/cowswap/commit/fb3a0b962833be594f15fd54661bd16c2f482481))
- **tokens-table:** do not show explorer link for native token ([#4187](https://github.com/cowprotocol/cowswap/issues/4187)) ([af89cd1](https://github.com/cowprotocol/cowswap/commit/af89cd1be54a67a3d38c23b59c5ca70b1c6f13f0))
- **widget:** customize images ([#4159](https://github.com/cowprotocol/cowswap/issues/4159)) ([0b14b2b](https://github.com/cowprotocol/cowswap/commit/0b14b2b19279a1688f75dc4f2954b8c267e57c40))
- **widget:** option to disable sounds ([#4172](https://github.com/cowprotocol/cowswap/issues/4172)) ([a1d330d](https://github.com/cowprotocol/cowswap/commit/a1d330d46620d3724bb97fb03a07e9080966c1e4))
- **widget:** option to hide safe banner ([#4175](https://github.com/cowprotocol/cowswap/issues/4175)) ([84108f4](https://github.com/cowprotocol/cowswap/commit/84108f4362333f8638d8da7c4ad4849d9f5a796c))
- **widget:** use custom sounds in widget ([#4162](https://github.com/cowprotocol/cowswap/issues/4162)) ([0dfd679](https://github.com/cowprotocol/cowswap/commit/0dfd67946a1ed383a5ffeeadee3044e45bd92eb0))
- **widget:** use custom tokens as virtual list ([#4164](https://github.com/cowprotocol/cowswap/issues/4164)) ([8424a33](https://github.com/cowprotocol/cowswap/commit/8424a337f2ea2fd21cc3cb664d2f91facace00fb))
- **widget:** use theme colors from URL ([#4188](https://github.com/cowprotocol/cowswap/issues/4188)) ([1623b37](https://github.com/cowprotocol/cowswap/commit/1623b37a1b50499473cf82a7aa0dd8f73f63a415))

### Bug Fixes

- add partner fee too app-data only for swap orders ([#4182](https://github.com/cowprotocol/cowswap/issues/4182)) ([280f94c](https://github.com/cowprotocol/cowswap/commit/280f94c385b059828d60e2dd47d631a4f093ae32))
- **eth-flow:** adjust stepper appearance ([#4154](https://github.com/cowprotocol/cowswap/issues/4154)) ([a13cb95](https://github.com/cowprotocol/cowswap/commit/a13cb953216f2cee2ed590f1afd20409821d359d))
- **eth-flow:** handle creation tx replacement ([#4143](https://github.com/cowprotocol/cowswap/issues/4143)) ([974181c](https://github.com/cowprotocol/cowswap/commit/974181c91a42e6659a7799d93d14dadd47aef4b6))
- fix feedback and fortune buttons displaying ([#4142](https://github.com/cowprotocol/cowswap/issues/4142)) ([d914270](https://github.com/cowprotocol/cowswap/commit/d9142702eb3d8a37a165bcf20f45c1ff888cea78))
- **limit-orders:** revert use ff for zero balance orders ([0ca904c](https://github.com/cowprotocol/cowswap/commit/0ca904c2faab89ec837e4e5fafb7f22ed97fb886))
- **mobile:** adjust fee display for tiny widths ([#4189](https://github.com/cowprotocol/cowswap/issues/4189)) ([6663e0c](https://github.com/cowprotocol/cowswap/commit/6663e0c81475f1421e95da5544adc8ab9abf34bc))
- **permit:** gnosis chain permits ([#4152](https://github.com/cowprotocol/cowswap/issues/4152)) ([26b703f](https://github.com/cowprotocol/cowswap/commit/26b703f2a45715fce0c4418d1f45fdceab2a716e))
- **recreate:** fix recreate buy amount for pairs with different decimal precision ([#4129](https://github.com/cowprotocol/cowswap/issues/4129)) ([64ebbd5](https://github.com/cowprotocol/cowswap/commit/64ebbd53d22f4c6da052039789485aedf85c35a8))
- remove outdated transactions ([#4062](https://github.com/cowprotocol/cowswap/issues/4062)) ([9fc63ed](https://github.com/cowprotocol/cowswap/commit/9fc63ed73b6b79f3df126b2f86ccdef3d2b817df))
- **safe:** add replaced status to transactions ([#4125](https://github.com/cowprotocol/cowswap/issues/4125)) ([6714081](https://github.com/cowprotocol/cowswap/commit/671408195d9e8abef4e39dcc7a86b82bc3707556))
- **safe:** handle tx via wc with 1/1 signs ([#4174](https://github.com/cowprotocol/cowswap/issues/4174)) ([86ae80c](https://github.com/cowprotocol/cowswap/commit/86ae80c56140f35b23c819a801a25a7c33d35125))
- **safe:** hide pre-signed order when it was replaced ([#4130](https://github.com/cowprotocol/cowswap/issues/4130)) ([ecb22a8](https://github.com/cowprotocol/cowswap/commit/ecb22a885b30915b110e12c44364a50b0138867a))
- sentry error toLowerCase ([#4191](https://github.com/cowprotocol/cowswap/issues/4191)) ([8fd5f19](https://github.com/cowprotocol/cowswap/commit/8fd5f19f5bbb3509212cd5d876c3a83f4330410b))
- **transactions:** add expiration time to on-chain txs ([#4140](https://github.com/cowprotocol/cowswap/issues/4140)) ([1f7957a](https://github.com/cowprotocol/cowswap/commit/1f7957abddfe55c2a312dc50c51c43560627071e))
- **widget:** disable connect wallet button in dapp mode ([#4170](https://github.com/cowprotocol/cowswap/issues/4170)) ([46d89da](https://github.com/cowprotocol/cowswap/commit/46d89daa7551be544f272f218e547b5f0c6a0d19))
- **widget:** send trade params to widget integrator ([#4196](https://github.com/cowprotocol/cowswap/issues/4196)) ([0036a6b](https://github.com/cowprotocol/cowswap/commit/0036a6b3cd8ac8015a4271ea3477232d1a4e180d))

## [1.64.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.64.2...cowswap-v1.64.3) (2024-04-02)

### Bug Fixes

- **april-fools:** revert april fools ([#4116](https://github.com/cowprotocol/cowswap/issues/4116)) ([c8fb7d1](https://github.com/cowprotocol/cowswap/commit/c8fb7d1cb124f154e1b317c3e6fd503a65a12336))

## [1.64.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.64.1...cowswap-v1.64.2) (2024-03-29)

### Bug Fixes

- **limit-orders:** use ff for zero balance orders ([#4117](https://github.com/cowprotocol/cowswap/issues/4117)) ([28c60bd](https://github.com/cowprotocol/cowswap/commit/28c60bda7b8817ff7156e9e24f253f57da427b36))

## [1.64.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.64.0...cowswap-v1.64.1) (2024-03-28)

### Bug Fixes

- fix(april-fools): replace dpaste lists with a version stored on github ([#4112](https://github.com/cowprotocol/cowswap/issues/4112)) ([9ba35d9](https://github.com/cowprotocol/cowswap/commit/9ba35d9ba1f45b834f172d030e27d29ebc6b9774))

## [1.64.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.63.3...cowswap-v1.64.0) (2024-03-28)

### Features

- **april-fools:** add `I'm Feeling Lucky` ([#4094](https://github.com/cowprotocol/cowswap/issues/4094)) ([895991b](https://github.com/cowprotocol/cowswap/commit/895991bbdaa6fb496483a8c369b1b0f445828db5))
- **limit:** allow limit orders without balance ([#3742](https://github.com/cowprotocol/cowswap/issues/3742)) ([9c69a01](https://github.com/cowprotocol/cowswap/commit/9c69a011d4575a370eda9ae5bb11538cc9f2ac93))
- **limit:** edit limit order (disabled) ([#4015](https://github.com/cowprotocol/cowswap/issues/4015)) ([a4e9c5b](https://github.com/cowprotocol/cowswap/commit/a4e9c5b545125104d699a878633ef3a54d82fb60))

## [1.63.3](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.63.2...cowswap-v1.63.3) (2024-03-21)

### Bug Fixes

- show link to Explorer for twap orders ([#4075](https://github.com/cowprotocol/cowswap/issues/4075)) ([cab8652](https://github.com/cowprotocol/cowswap/commit/cab86522f8275ae24510e447add7db108ee1149c))

## [1.63.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.63.1...cowswap-v1.63.2) (2024-03-21)

### Bug Fixes

- display correct links for on-chain notifications ([#4072](https://github.com/cowprotocol/cowswap/issues/4072)) ([aef847f](https://github.com/cowprotocol/cowswap/commit/aef847f19e831a6badc81e95a3c008e716ab004c))

## [1.63.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.63.0...cowswap-v1.63.1) (2024-03-21)

### Bug Fixes

- **explorer:** use feature flag to show charts and tokens table ([#4068](https://github.com/cowprotocol/cowswap/issues/4068)) ([9bff945](https://github.com/cowprotocol/cowswap/commit/9bff945c0f891aa5d6527a51c509b9f0802741d5))

## [1.63.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.62.0...cowswap-v1.63.0) (2024-03-20)

### Features

- **events:** fire on-chain transactions events ([#4045](https://github.com/cowprotocol/cowswap/issues/4045)) ([362b937](https://github.com/cowprotocol/cowswap/commit/362b9371e8d0ad09ea5501e5a58608c28eb5cf43))

### Bug Fixes

- **recreate:** fix 1h duration orders ([#4059](https://github.com/cowprotocol/cowswap/issues/4059)) ([d4d82fc](https://github.com/cowprotocol/cowswap/commit/d4d82fca355ac6ff316d7583cbe5de5d7def7fd1))
- **twap:** add on TWAP wallet requirements note about Safe not deployed ([#4061](https://github.com/cowprotocol/cowswap/issues/4061)) ([1223e20](https://github.com/cowprotocol/cowswap/commit/1223e20d7d1b153b726d8033d0829e9fde90aa40))

## [1.62.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.61.1...cowswap-v1.62.0) (2024-03-12)

### Features

- add option to define the base URL for the widget ([#3991](https://github.com/cowprotocol/cowswap/issues/3991)) ([6b70572](https://github.com/cowprotocol/cowswap/commit/6b7057239c137b6b80f8277fdda7d8b06a5b2ed0))
- **partner-fee:** validate, display and sign order with partner fee ([#3941](https://github.com/cowprotocol/cowswap/issues/3941)) ([036f5d7](https://github.com/cowprotocol/cowswap/commit/036f5d7a06eb9d461101b28d917cc8eba3ec4fc2))

### Bug Fixes

- **order-receipt:** fix recreate order button style ([#4019](https://github.com/cowprotocol/cowswap/issues/4019)) ([e023d65](https://github.com/cowprotocol/cowswap/commit/e023d653c6f063232926aaeb83e12dc428acfd39))
- rebrand fee labels and improve tooltips ([#4005](https://github.com/cowprotocol/cowswap/issues/4005)) ([6488f52](https://github.com/cowprotocol/cowswap/commit/6488f52cf84604aae3a63320eee55d5768ef566c))
- **recreate:** add limit to recreate limit order modal title ([#3988](https://github.com/cowprotocol/cowswap/issues/3988)) ([294bc5d](https://github.com/cowprotocol/cowswap/commit/294bc5d6b18cb4f659126aa5141cb9aa99c1ccab))
- **swap:** no quote expired when there's no input ([#3985](https://github.com/cowprotocol/cowswap/issues/3985)) ([d32f07f](https://github.com/cowprotocol/cowswap/commit/d32f07fe47dd62243533f7336c04ecb8e9320d7b))
- use trade object to determine expired quote rather than removed property ([#3994](https://github.com/cowprotocol/cowswap/issues/3994)) ([6c6db8e](https://github.com/cowprotocol/cowswap/commit/6c6db8ecbc86bb948ba0b7e4138f157aabf1e5d4))
- use trade object to determine expired quote rather than removed property ([#3994](https://github.com/cowprotocol/cowswap/issues/3994)) ([#4003](https://github.com/cowprotocol/cowswap/issues/4003)) ([102f2ad](https://github.com/cowprotocol/cowswap/commit/102f2ad0691db4c6dc9dd69c7a2967f3b1807213))

## [1.61.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.61.0...cowswap-v1.61.1) (2024-03-04)

### Bug Fixes

- **eth-flow:** prevent orders with expired quotes ([#3965](https://github.com/cowprotocol/cowswap/issues/3965)) ([f965020](https://github.com/cowprotocol/cowswap/commit/f965020cec5e0901138130e050939cc912ca4fd8))

## [1.61.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.60.0...cowswap-v1.61.0) (2024-02-29)

### Features

- **appzi:** new appzi survey for limit orders ([#3918](https://github.com/cowprotocol/cowswap/issues/3918)) ([99e004a](https://github.com/cowprotocol/cowswap/commit/99e004ad410aefacfd2090423ef2e480ed48302e))
- **settings:** remove expert mode ([#3905](https://github.com/cowprotocol/cowswap/issues/3905)) ([4f98075](https://github.com/cowprotocol/cowswap/commit/4f98075dbcacdbf49e9f43fb2a0936411d6a7365))

### Bug Fixes

- always open hash links in new tab ([#3888](https://github.com/cowprotocol/cowswap/issues/3888)) ([0275de9](https://github.com/cowprotocol/cowswap/commit/0275de9f3ec04f697878b0507a5b09c8842aa7ba))
- increase quote refresh interval for Swap and TWAP ([#3935](https://github.com/cowprotocol/cowswap/issues/3935)) ([55b5e22](https://github.com/cowprotocol/cowswap/commit/55b5e22b8ad0edba5e8c114fcd11f8caa39b5ab4))
- **limit-orders:** price updated warning should not be displayed ([#3925](https://github.com/cowprotocol/cowswap/issues/3925)) ([7a5b64d](https://github.com/cowprotocol/cowswap/commit/7a5b64d9c0c0d7e44aa15502735c843d43bc1fc7))
- **twap:** allow creating orders with 100% slippage ([#3897](https://github.com/cowprotocol/cowswap/issues/3897)) ([05a604d](https://github.com/cowprotocol/cowswap/commit/05a604d0fd92f0ca0295b1ccef0cf4c7725ab24c))

## [1.60.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.59.2...cowswap-v1.60.0) (2024-02-22)

### Features

- style improvements ([#3884](https://github.com/cowprotocol/cowswap/issues/3884)) ([f4d5e17](https://github.com/cowprotocol/cowswap/commit/f4d5e175df0b8090ec68f83af607e3ae407c64e2))
- **token-lists:** limit token lists by 5000 tokens ([#3881](https://github.com/cowprotocol/cowswap/issues/3881)) ([d8a5816](https://github.com/cowprotocol/cowswap/commit/d8a581652fcca40fc8ec2f63e904855b616951c6))
- **trade:** display loading state for trade confirmation ([#3856](https://github.com/cowprotocol/cowswap/issues/3856)) ([980f721](https://github.com/cowprotocol/cowswap/commit/980f721da30af439ef1ed1c28733b717d38bbc7c))
- update T&C content and add ToC to policies pages ([#3865](https://github.com/cowprotocol/cowswap/issues/3865)) ([72f8a43](https://github.com/cowprotocol/cowswap/commit/72f8a4391840b3ad342f14e05bface90ccdc9d60))
- **widget:** let the host app be the one connecting ([#3846](https://github.com/cowprotocol/cowswap/issues/3846)) ([05a3321](https://github.com/cowprotocol/cowswap/commit/05a3321ede220e7c07dc41df2f2f706028fc4afb))

### Bug Fixes

- don't request network changing just after previous one ([#3848](https://github.com/cowprotocol/cowswap/issues/3848)) ([58c70a0](https://github.com/cowprotocol/cowswap/commit/58c70a07f45c0886fbc75cac0aa33fae015282fe))
- **notifications:** display proper type in order notifications ([#3887](https://github.com/cowprotocol/cowswap/issues/3887)) ([bfb6c01](https://github.com/cowprotocol/cowswap/commit/bfb6c01e9f3e744a47774cb52836469c2ad2f09f))
- place order notification sell amount ([#3857](https://github.com/cowprotocol/cowswap/issues/3857)) ([2909e69](https://github.com/cowprotocol/cowswap/commit/2909e69b30d7c2feb86f86f4a2ab315cec140c26))
- **trade:** unify recipient displaying on confirm screen ([#3877](https://github.com/cowprotocol/cowswap/issues/3877)) ([5a86527](https://github.com/cowprotocol/cowswap/commit/5a8652776cd8d93500532f8881894d3a0d3a5a53))
- **widget:** widget displaying and expanded colors panel ([#3854](https://github.com/cowprotocol/cowswap/issues/3854)) ([025d223](https://github.com/cowprotocol/cowswap/commit/025d2238fd06e14d2bd471f73f02379e86ff94c1))
- **widget:** widget displaying and expanded colors panel ([#3854](https://github.com/cowprotocol/cowswap/issues/3854)) ([eed09c8](https://github.com/cowprotocol/cowswap/commit/eed09c81f941c5d5e11cc9daed92aaf0faa0922e))

## [1.59.2](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.59.1...cowswap-v1.59.2) (2024-02-14)

### Bug Fixes

- disable ab-testing for fee-zero. Enable flag for all users ([#3850](https://github.com/cowprotocol/cowswap/issues/3850)) ([eb589cf](https://github.com/cowprotocol/cowswap/commit/eb589cf836b60e8009e8333a56b3d6bb0420643a))

## [1.59.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.59.0...cowswap-v1.59.1) (2024-02-12)

### Bug Fixes

- fix wrap/unwrap message ([#3781](https://github.com/cowprotocol/cowswap/issues/3781)) ([0003926](https://github.com/cowprotocol/cowswap/commit/0003926e6c883c9a373bd288ef4633debb42982e))
- **limit:** placement error handling ([#3814](https://github.com/cowprotocol/cowswap/issues/3814)) ([decd0b5](https://github.com/cowprotocol/cowswap/commit/decd0b534ad531e78a027c557d7950fe59d9ec33))

## [1.59.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.58.0...cowswap-v1.59.0) (2024-02-02)

### Features

- increase AB testing for fee 0 to 30% of users ([#3770](https://github.com/cowprotocol/cowswap/issues/3770)) ([ecee36d](https://github.com/cowprotocol/cowswap/commit/ecee36d88dd3f4d5c143d8cd6e54f31342668a61))

### Bug Fixes

- do not touch fee=0 ethflow fees ([#3763](https://github.com/cowprotocol/cowswap/issues/3763)) ([0eabb20](https://github.com/cowprotocol/cowswap/commit/0eabb2049243b24d292a3c12c071fb4a4ec3acdb))

## [1.58.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.57.1...cowswap-v1.58.0) (2024-02-01)

### Features

- account icon improvements ([#3739](https://github.com/cowprotocol/cowswap/issues/3739)) ([9888fa1](https://github.com/cowprotocol/cowswap/commit/9888fa1dbdb2c72de3ffa13254fb1d401e1f9e4f))
- add tag styling for tokenlist ([#3686](https://github.com/cowprotocol/cowswap/issues/3686)) ([d4d87a6](https://github.com/cowprotocol/cowswap/commit/d4d87a628eb4c41587071ce56e756a6253c7e77b))
- remove goerli ([#3735](https://github.com/cowprotocol/cowswap/issues/3735)) ([2eaae50](https://github.com/cowprotocol/cowswap/commit/2eaae5063f1623d03328e4c2a0fb49c7799ff0a3))

### Bug Fixes

- cancelling status for SWAP/LIMIT ([#3681](https://github.com/cowprotocol/cowswap/issues/3681)) ([6eaf3fe](https://github.com/cowprotocol/cowswap/commit/6eaf3fe252f867c9ced50751553be28421164f16))
- fix fortune cookie position ([#3732](https://github.com/cowprotocol/cowswap/issues/3732)) ([45a534e](https://github.com/cowprotocol/cowswap/commit/45a534e63535bf636551d3e898094ef06c2f32db))
- **permit-utils:** aave permit ([#3684](https://github.com/cowprotocol/cowswap/issues/3684)) ([68566d8](https://github.com/cowprotocol/cowswap/commit/68566d882f0c0bebde93b8228645a59d76c2120d))
- **permit:** presign ([#3698](https://github.com/cowprotocol/cowswap/issues/3698)) ([d1c8f65](https://github.com/cowprotocol/cowswap/commit/d1c8f652aa5f16d71221d29804fdc1de01472797))

## [1.57.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.57.0...cowswap-v1.57.1) (2024-01-25)

### Bug Fixes

- fix label for fee0 ([#3714](https://github.com/cowprotocol/cowswap/issues/3714)) ([4a5c9a3](https://github.com/cowprotocol/cowswap/commit/4a5c9a35ee6d57047353b8a3aa9bb341357d3607))

## [1.57.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.56.1...cowswap-v1.57.0) (2024-01-25)

### Features

- **feeZero:** deliver fee zero only to 10% of users ([#3614](https://github.com/cowprotocol/cowswap/issues/3614)) ([5c6c312](https://github.com/cowprotocol/cowswap/commit/5c6c312cc07030d30e85080a30dfd384b20dba20))

### Bug Fixes

- **permit:** invalidate static and user permit cache ([#3713](https://github.com/cowprotocol/cowswap/issues/3713)) ([2e6504a](https://github.com/cowprotocol/cowswap/commit/2e6504aaa6092bb33b53ee9666d8cafebae62d22))

## [1.56.1](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.56.0...cowswap-v1.56.1) (2024-01-24)

### Bug Fixes

- minimum change just to cowswap app to trigger the release ([#3693](https://github.com/cowprotocol/cowswap/issues/3693)) ([8103980](https://github.com/cowprotocol/cowswap/commit/8103980a28261d4a014948565dafd20b4f6a8aad))

## [1.56.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.55.0...cowswap-v1.56.0) (2024-01-23)

### Features

- **appzi:** add appzi triggers for limit orders ([#3676](https://github.com/cowprotocol/cowswap/issues/3676)) ([c20ee4a](https://github.com/cowprotocol/cowswap/commit/c20ee4a70e53bc2889a37d48d61145e4e5a5ee46))

### Bug Fixes

- **fee=0:** buy order amounts again ([#3679](https://github.com/cowprotocol/cowswap/issues/3679)) ([72526eb](https://github.com/cowprotocol/cowswap/commit/72526eb96da007bf7242a0b6e763acf368a53edf))

## [1.55.0](https://github.com/cowprotocol/cowswap/compare/cowswap-v1.54.2...cowswap-v1.55.0) (2024-01-17)

### Features

- **explorer:** update project and migrate to vite ([#3579](https://github.com/cowprotocol/cowswap/issues/3579)) ([3056162](https://github.com/cowprotocol/cowswap/commit/30561629f872612e85d64757004d9400f1600781))
- **fee=0:** classify order types ([#3559](https://github.com/cowprotocol/cowswap/issues/3559)) ([a2f8def](https://github.com/cowprotocol/cowswap/commit/a2f8def2f203301885e4548b49f73336abbabe21))
- **limit:** max limit order deadline ([#3567](https://github.com/cowprotocol/cowswap/issues/3567)) ([1428596](https://github.com/cowprotocol/cowswap/commit/1428596de28027ea36edbb8a912e7d27750b70d3))
- **networks:** support Sepolia ([#3558](https://github.com/cowprotocol/cowswap/issues/3558)) ([ab8b179](https://github.com/cowprotocol/cowswap/commit/ab8b1794fb60da851f3fccdd861ebef4b18df30e))
- sell eth warning for limit/twap ([#3573](https://github.com/cowprotocol/cowswap/issues/3573)) ([ff14c4b](https://github.com/cowprotocol/cowswap/commit/ff14c4b40a4b356a11b4b746d3240c2660dc0060))
- **surplus:** update surplus percentage calculation ([#3548](https://github.com/cowprotocol/cowswap/issues/3548)) ([3d6dc3d](https://github.com/cowprotocol/cowswap/commit/3d6dc3da1927b9debcbb0458991f18a90c749ca8))
- **twap:** unlimited twap deadline ([#3568](https://github.com/cowprotocol/cowswap/issues/3568)) ([378977c](https://github.com/cowprotocol/cowswap/commit/378977cf0a4d71f165d968d5b665ad6bb524ba67))
- update docs/learn.cow.fi URLs ([#3611](https://github.com/cowprotocol/cowswap/issues/3611)) ([af0ff6b](https://github.com/cowprotocol/cowswap/commit/af0ff6b71de422e43aab987287f780d26a17ac73))
- **widget:** custom token lists in widget ([#3390](https://github.com/cowprotocol/cowswap/issues/3390)) ([7eabe06](https://github.com/cowprotocol/cowswap/commit/7eabe06d043703718d742809791eda555dff5058))

### Bug Fixes

- disable Christmas theme ([#3582](https://github.com/cowprotocol/cowswap/issues/3582)) ([94643fb](https://github.com/cowprotocol/cowswap/commit/94643fb3ca77aea37b772d823cc48665b441eeaa))
- display cow token logo in header ([#3608](https://github.com/cowprotocol/cowswap/issues/3608)) ([f374960](https://github.com/cowprotocol/cowswap/commit/f3749601f0105f815ca32d744bb68568be3f7f84))
- don't crash when permittable tokens atom doesn't contain new network ([#3603](https://github.com/cowprotocol/cowswap/issues/3603)) ([ac517e8](https://github.com/cowprotocol/cowswap/commit/ac517e8656e6c0a42d3b3e4eb25318d5bc4c69db))
- don't display Sepolia in supported list when it is off ([#3650](https://github.com/cowprotocol/cowswap/issues/3650)) ([1b97ef5](https://github.com/cowprotocol/cowswap/commit/1b97ef5ed7071b3f83f0dda1c7ea060180fb44d0))
- **limit:** show price impact warning for Safe App when bundling ([#3571](https://github.com/cowprotocol/cowswap/issues/3571)) ([98a11e7](https://github.com/cowprotocol/cowswap/commit/98a11e7f9d41442db9c2ced08430813afce85572))
- merge localStorage state with initial state to prevent empty states ([#3604](https://github.com/cowprotocol/cowswap/issues/3604)) ([9cd4bf5](https://github.com/cowprotocol/cowswap/commit/9cd4bf53807e307c213c547c762907b71bb5b343))
- **permit:** report wrong permit to sentry for limit and swap flows ([#3565](https://github.com/cowprotocol/cowswap/issues/3565)) ([7067919](https://github.com/cowprotocol/cowswap/commit/706791978ca2e3412ceb33b5a1ff1ed878dd7f84))
- **swap:** disable eth flow selling on buy orders ([#3574](https://github.com/cowprotocol/cowswap/issues/3574)) ([17f484b](https://github.com/cowprotocol/cowswap/commit/17f484b4162f0a25f655b49902cf4a33b468db33))
- **swap:** fix swap out of market ([#3576](https://github.com/cowprotocol/cowswap/issues/3576)) ([878e99f](https://github.com/cowprotocol/cowswap/commit/878e99f1cb0079c37ff5b163f31fd1dda578f6c9))
- **token-search:** fix token search results ([#3607](https://github.com/cowprotocol/cowswap/issues/3607)) ([955d93f](https://github.com/cowprotocol/cowswap/commit/955d93fd2fce614ff6eb85b358f72ba6c77a1f51))

## [1.54.2](https://github.com/cowprotocol/cowswap/compare/v1.54.1...v1.54.2) (2024-01-08)

### Bug Fixes

- disable Christmas theme ([#3582](https://github.com/cowprotocol/cowswap/issues/3582)) ([94643fb](https://github.com/cowprotocol/cowswap/commit/94643fb3ca77aea37b772d823cc48665b441eeaa))

## [1.54.1](https://github.com/cowprotocol/cowswap/compare/v1.54.0...v1.54.1) (2023-12-28)

### Bug Fixes

- **permit:** replace permit signer used for quoting ([#3562](https://github.com/cowprotocol/cowswap/issues/3562)) ([907d908](https://github.com/cowprotocol/cowswap/commit/907d90825643a5ad5824ed4ff5d24a9227f96f71))

## [1.54.0](https://github.com/cowprotocol/cowswap/compare/v1.53.1...v1.54.0) (2023-12-26)

### Bug Fixes

- filter out twap orders from limit ([#3550](https://github.com/cowprotocol/cowswap/issues/3550)) ([91ccf8c](https://github.com/cowprotocol/cowswap/commit/91ccf8ceaf52e609b69deab98c2e921f4dd647be))
- **swap:** don't add/sub fee for swap orders ([#3552](https://github.com/cowprotocol/cowswap/issues/3552)) ([784d3a8](https://github.com/cowprotocol/cowswap/commit/784d3a8c847cedf88dbab918bdd03e8a18f1a64f))
- **trade:** update allowance immediately after approval tx mined ([#3543](https://github.com/cowprotocol/cowswap/issues/3543)) ([c0474aa](https://github.com/cowprotocol/cowswap/commit/c0474aa3b8bd4af9995acc0d84d8e8e46d12786a))
- **twap:** display twap orders history ([#3553](https://github.com/cowprotocol/cowswap/issues/3553)) ([4046d59](https://github.com/cowprotocol/cowswap/commit/4046d591c08d49102a413722a927857a5f219158))
- **wallets:** don't request network change when connect injected wallet ([#3544](https://github.com/cowprotocol/cowswap/issues/3544)) ([a6eaaf0](https://github.com/cowprotocol/cowswap/commit/a6eaaf0925248251bac6e9e77b02125e46fd4518))
- **wallets:** send request to switch network ([#3551](https://github.com/cowprotocol/cowswap/issues/3551)) ([2bbb745](https://github.com/cowprotocol/cowswap/commit/2bbb74548a290480c6b3001e7e4a8b2eff9032e0))

## [1.53.1](https://github.com/cowprotocol/cowswap/compare/v1.53.0...v1.53.1) (2023-12-21)

### Bug Fixes

- revert "fix: terms and conditions link hover color ([#3538](https://github.com/cowprotocol/cowswap/issues/3538))" ([#3540](https://github.com/cowprotocol/cowswap/issues/3540)) ([94099aa](https://github.com/cowprotocol/cowswap/commit/94099aae21f96c856099d9a322dc93c0b6e0d8ed))

## [1.53.0](https://github.com/cowprotocol/cowswap/compare/v1.52.0...v1.53.0) (2023-12-20)

### Features

- replace time column labels with nouns ([#3531](https://github.com/cowprotocol/cowswap/issues/3531)) ([bba989a](https://github.com/cowprotocol/cowswap/commit/bba989ad7fdc289cd89e1384c4780facee3624c5))
- styling fix ([#3515](https://github.com/cowprotocol/cowswap/issues/3515)) ([6bf809b](https://github.com/cowprotocol/cowswap/commit/6bf809b90b23d812969c4d5f722915135b86d90e))
- winter theme ([#3514](https://github.com/cowprotocol/cowswap/issues/3514)) ([a8dbf9d](https://github.com/cowprotocol/cowswap/commit/a8dbf9d78c258a1ed56ff6c2e9a03dda7794b79a))

### Bug Fixes

- **deps:** upgrade wagmi version to remove ledger lib ([#3513](https://github.com/cowprotocol/cowswap/issues/3513)) ([bd935a7](https://github.com/cowprotocol/cowswap/commit/bd935a7c129bb1e84c45be4a0697f776d3a444e8))
- fix cosmos ([#3535](https://github.com/cowprotocol/cowswap/issues/3535)) ([c8df8f2](https://github.com/cowprotocol/cowswap/commit/c8df8f2503ff7a7d7997729cc053cf0ac607e18a))
- fix ethflow stepper border color ([#3536](https://github.com/cowprotocol/cowswap/issues/3536)) ([a0ba534](https://github.com/cowprotocol/cowswap/commit/a0ba5347e3f822679464ef3457356a6df3c47630))
- remove ledger connector completely ([#3529](https://github.com/cowprotocol/cowswap/issues/3529)) ([96e349f](https://github.com/cowprotocol/cowswap/commit/96e349fd022622e3f5683fd3217c1ff8ce6fa048))
- terms and conditions link hover color ([#3538](https://github.com/cowprotocol/cowswap/issues/3538)) ([f91aabb](https://github.com/cowprotocol/cowswap/commit/f91aabb1573c3e9fc514efe4bb28169a4febe922))
- unsupported token button text color ([#3537](https://github.com/cowprotocol/cowswap/issues/3537)) ([ec4b222](https://github.com/cowprotocol/cowswap/commit/ec4b222aa499699195f4b8f25befeca4fcf5c5f7))
- use button text color for error button ([#3534](https://github.com/cowprotocol/cowswap/issues/3534)) ([179b0b8](https://github.com/cowprotocol/cowswap/commit/179b0b8a76003cfae8ac8b3d1a8b842b6dd00833))

## [1.52.0](https://github.com/cowprotocol/cowswap/compare/v1.51.2...v1.52.0) (2023-12-19)

### Bug Fixes

- **classic-eth-flow:** wrap no longer clears input amounts ([#3518](https://github.com/cowprotocol/cowswap/issues/3518)) ([cfe5c72](https://github.com/cowprotocol/cowswap/commit/cfe5c72b6f3e3cbf7d153d5840446c1c64f8110c))
- **lint:** comment out unused LedgerIcon import ([3c2cea1](https://github.com/cowprotocol/cowswap/commit/3c2cea1b7dcd4e9a032e51874afd917c9f347c73))
- **swap:** fix sell amount for buy orders with zero fee ([#3506](https://github.com/cowprotocol/cowswap/issues/3506)) ([2af7a10](https://github.com/cowprotocol/cowswap/commit/2af7a10fe446ec210e7a6146cd02e65c0b393601))
- **twap:** deduplicate safe transactions with the same order ([#3521](https://github.com/cowprotocol/cowswap/issues/3521)) ([77a9447](https://github.com/cowprotocol/cowswap/commit/77a9447974db8a12770499af29efae01863c5cb2))
- **wallet:** recognize Safe iOS wallet name ([#3524](https://github.com/cowprotocol/cowswap/issues/3524)) ([5b422d7](https://github.com/cowprotocol/cowswap/commit/5b422d75b708e7afd533f5f4f0dda963758d2b7a))

## [1.51.2](https://github.com/cowprotocol/cowswap/compare/v1.51.1...v1.51.2) (2023-12-14)

### Bug Fixes

- remove ledger integration because it's hacked ([#3509](https://github.com/cowprotocol/cowswap/issues/3509)) ([cbf10a4](https://github.com/cowprotocol/cowswap/commit/cbf10a4e32aeb548840510f2cd1902e5e77d7e1e))

## [1.51.1](https://github.com/cowprotocol/cowswap/compare/v1.51.0...v1.51.1) (2023-12-07)

### Features

- prettify token name displaying for Gnosis chain ([#3489](https://github.com/cowprotocol/cowswap/issues/3489)) ([ac18501](https://github.com/cowprotocol/cowswap/commit/ac185010afa685cbf76da998ba5dbcd2eeedef93))

### Bug Fixes

- **orders-table:** show not enough allowance warning only when needed ([#3487](https://github.com/cowprotocol/cowswap/issues/3487)) ([88e868c](https://github.com/cowprotocol/cowswap/commit/88e868c5745f0882fa5c1d301f47df74c4be06b6))
- **trade:** don't display fiat value when there is no amount ([#3488](https://github.com/cowprotocol/cowswap/issues/3488)) ([df4b278](https://github.com/cowprotocol/cowswap/commit/df4b2781abe904b9eb70295cdd624a4f68ef944a))

## [1.51.0](https://github.com/cowprotocol/cowswap/compare/v1.50.2...v1.51.0) (2023-12-06)

### Features

- balances and allowances lib ([#3414](https://github.com/cowprotocol/cowswap/issues/3414)) ([d575bb0](https://github.com/cowprotocol/cowswap/commit/d575bb0f5cdc5b8d00dd8b42385af234b6535d2f))
- **balances:** update balances for priority tokens ([#3417](https://github.com/cowprotocol/cowswap/issues/3417)) ([1d1458c](https://github.com/cowprotocol/cowswap/commit/1d1458c08a545fd2fdd067389987e99b842b68de))
- multicall library ([#3413](https://github.com/cowprotocol/cowswap/issues/3413)) ([621a384](https://github.com/cowprotocol/cowswap/commit/621a3844b22db2bb59aecc579004f1c85768aedc))
- replace uniswap milticall by new balances and allowances lib ([#3416](https://github.com/cowprotocol/cowswap/issues/3416)) ([1d99299](https://github.com/cowprotocol/cowswap/commit/1d99299610e03ac0644311e16005995cbe60340f))

### Bug Fixes

- **limit-orders:** remove high price impact warning flickering ([#3419](https://github.com/cowprotocol/cowswap/issues/3419)) ([8b14e71](https://github.com/cowprotocol/cowswap/commit/8b14e710db1fcacb076156356a23cac51405e238))
- remove uknown price impact warning flickering ([#3418](https://github.com/cowprotocol/cowswap/issues/3418)) ([faca696](https://github.com/cowprotocol/cowswap/commit/faca696864961dc1ea44423aa00e421ec20d30b5))
- **tokens-selector:** add native token to the top of the list if it's not there already ([#3471](https://github.com/cowprotocol/cowswap/issues/3471)) ([887a076](https://github.com/cowprotocol/cowswap/commit/887a07682891d9bdddebc61bd88bbbf7b11632de))

## [1.50.2](https://github.com/cowprotocol/cowswap/compare/v1.50.1...v1.50.2) (2023-11-29)

### Bug Fixes

- make typescript happy ([24d3924](https://github.com/cowprotocol/cowswap/commit/24d39246a5343656b402671a5bca8cbc94b79242))

## [1.50.1](https://github.com/cowprotocol/cowswap/compare/v1.50.0...v1.50.1) (2023-11-27)

### Bug Fixes

- adds NEW! tag to MORE menu item ([#3448](https://github.com/cowprotocol/cowswap/issues/3448)) ([f6a4358](https://github.com/cowprotocol/cowswap/commit/f6a435847bd872f4e9464ee2eaffced8ea17b755))

## [1.50.0](https://github.com/cowprotocol/cowswap/compare/v1.49.6...v1.50.0) (2023-11-24)

### Features

- refactor snippets ([#3409](https://github.com/cowprotocol/cowswap/issues/3409)) ([1b703ea](https://github.com/cowprotocol/cowswap/commit/1b703ea2aa1735a19be9b90d403b9e952e9a4310))
- widget skeleton ([#3393](https://github.com/cowprotocol/cowswap/issues/3393)) ([af1add9](https://github.com/cowprotocol/cowswap/commit/af1add99627abf7787e6957724fdec67c4cebf9a))
- **widget:** embed icons ([#3389](https://github.com/cowprotocol/cowswap/issues/3389)) ([c07a25f](https://github.com/cowprotocol/cowswap/commit/c07a25f5ba1b9bbbdf90ba5d0406d03d4dda9043))

### Bug Fixes

- do not send permit to quote when enough allowance ([#3433](https://github.com/cowprotocol/cowswap/issues/3433)) ([58b6ade](https://github.com/cowprotocol/cowswap/commit/58b6ade450537d7bb304947697e7b3e47b34408e))
- **widget-configurator:** set default trade pair USDC/COW ([#3420](https://github.com/cowprotocol/cowswap/issues/3420)) ([86743fe](https://github.com/cowprotocol/cowswap/commit/86743fe2d51b851d1830fe9b14e7e4b640a36114))

## [1.49.6](https://github.com/cowprotocol/cowswap/compare/v1.49.5...v1.49.6) (2023-11-16)

### Bug Fixes

- **permit:** disable permit for sc wallets ([#3404](https://github.com/cowprotocol/cowswap/issues/3404)) ([db40626](https://github.com/cowprotocol/cowswap/commit/db406264549efa37b988971b66e02f3d4cf02f3b))
- **widget-react:** export all not just types ([#3402](https://github.com/cowprotocol/cowswap/issues/3402)) ([f7c4b40](https://github.com/cowprotocol/cowswap/commit/f7c4b4070748e3b7733f1835e3542296fbb149fe))

## [1.49.5](https://github.com/cowprotocol/cowswap/compare/v1.49.4...v1.49.5) (2023-11-15)

### Bug Fixes

- **token-selector:** show direct match on top ([#3395](https://github.com/cowprotocol/cowswap/issues/3395)) ([e4c24b0](https://github.com/cowprotocol/cowswap/commit/e4c24b0fb2dc530dda1ba82c67adf6d1aa830fa6))

## [1.49.4](https://github.com/cowprotocol/cowswap/compare/v1.49.3...v1.49.4) (2023-11-14)

### Bug Fixes

- fix issue with ts usage ([8101d29](https://github.com/cowprotocol/cowswap/commit/8101d296099a3eb43efdff3dc53c02af8a6c8fc8))

## [1.49.3](https://github.com/cowprotocol/cowswap/compare/v1.49.1...v1.49.3) (2023-11-11)

### Features

- **widget:** add widget link to main menu ([#3381](https://github.com/cowprotocol/cowswap/issues/3381)) ([aba73fe](https://github.com/cowprotocol/cowswap/commit/aba73fecb7a0c6992d7df29d9987e2b2590bbdf0))

### Bug Fixes

- **balances:** always use network provider for multicalls ([#3387](https://github.com/cowprotocol/cowswap/issues/3387)) ([94728d4](https://github.com/cowprotocol/cowswap/commit/94728d4f31163fd93adef775c61fd4de7e78d96d))
- use cache when building library ([#3383](https://github.com/cowprotocol/cowswap/issues/3383)) ([9b9b598](https://github.com/cowprotocol/cowswap/commit/9b9b598ef042f6737382d5a5b83af8b6244b8627))
- **widget:** polish configurator ([#3380](https://github.com/cowprotocol/cowswap/issues/3380)) ([d76bcdb](https://github.com/cowprotocol/cowswap/commit/d76bcdb9724d06d01ed55acd64c37c9c50d55071))

## [1.49.1](https://github.com/cowprotocol/cowswap/compare/v1.49.0...v1.49.1) (2023-11-10)

### Bug Fixes

- **widget:** add a threshold for the widget height ([#3376](https://github.com/cowprotocol/cowswap/issues/3376)) ([654161f](https://github.com/cowprotocol/cowswap/commit/654161f994066a3f6580a72747cc3b5e61520941))

## [1.49.0](https://github.com/cowprotocol/cowswap/compare/v1.48.17...v1.49.0) (2023-11-09)

### Features

- add comment to config ([#3345](https://github.com/cowprotocol/cowswap/issues/3345)) ([1534611](https://github.com/cowprotocol/cowswap/commit/153461103342fbbaa84d340b4eb48ae94cc5b2d3))
- change appKey into appCode ([#3361](https://github.com/cowprotocol/cowswap/issues/3361)) ([b9127d9](https://github.com/cowprotocol/cowswap/commit/b9127d93c05eaf942913065c008d839f694b2ae1))
- change from node v16 to v18 ([#3350](https://github.com/cowprotocol/cowswap/issues/3350)) ([edc7de3](https://github.com/cowprotocol/cowswap/commit/edc7de3d5bb0e17088a58c266641022e79f0e346))
- hide nose picker loader ([#3338](https://github.com/cowprotocol/cowswap/issues/3338)) ([4cc2f1a](https://github.com/cowprotocol/cowswap/commit/4cc2f1abdc8a2429f2772c2992d76036c8d9ac9e))
- improve appCode, config and readme ([#3362](https://github.com/cowprotocol/cowswap/issues/3362)) ([c18bb2e](https://github.com/cowprotocol/cowswap/commit/c18bb2edc8f4f433a4ca0ef1be78e4222747fe8a))
- iterate on configurator ([#3364](https://github.com/cowprotocol/cowswap/issues/3364)) ([c4ba4bb](https://github.com/cowprotocol/cowswap/commit/c4ba4bb2014291454bcae7d0f2a3f4d99b74a3a5))
- **permit:** don't show gas-free flags when permit is not supported ([#3346](https://github.com/cowprotocol/cowswap/issues/3346)) ([1a56029](https://github.com/cowprotocol/cowswap/commit/1a560290b9fc82f3ba17ac1fd9ca9950da796661))
- **permit:** load pre generated permit info ([#3316](https://github.com/cowprotocol/cowswap/issues/3316)) ([46943ad](https://github.com/cowprotocol/cowswap/commit/46943ad45eb58ec5819dc0d8932017144928c144))
- **permit:** remove permit related feature flags ([#3320](https://github.com/cowprotocol/cowswap/issues/3320)) ([372b1a6](https://github.com/cowprotocol/cowswap/commit/372b1a67de71941f1deca46c0459cef2a32c536b))
- **permit:** update gas-free flag tooltip ([#3332](https://github.com/cowprotocol/cowswap/issues/3332)) ([4caf929](https://github.com/cowprotocol/cowswap/commit/4caf9299c697ab838970cd23e4445397b091cf21))
- simplify theme config ([#3363](https://github.com/cowprotocol/cowswap/issues/3363)) ([6b262ab](https://github.com/cowprotocol/cowswap/commit/6b262ab129cbfa62342b0a17ee2e67f26149f045))
- **wallets:** connect wallet rounded modal ([#3368](https://github.com/cowprotocol/cowswap/issues/3368)) ([d5ef0a8](https://github.com/cowprotocol/cowswap/commit/d5ef0a8898e58f8f85d2f0709a24eae513fe00b7))
- **widget-configurator:** button to show drawer ([#3324](https://github.com/cowprotocol/cowswap/issues/3324)) ([cbc1521](https://github.com/cowprotocol/cowswap/commit/cbc152108910f3d954aca10b5815dcf519aa78fd))
- **widget-configurator:** google analytics events ([#3335](https://github.com/cowprotocol/cowswap/issues/3335)) ([9b1074e](https://github.com/cowprotocol/cowswap/commit/9b1074e021399d25e7f105c3228a26113dc2edf1))
- **widget:** links to landing and docs ([#3359](https://github.com/cowprotocol/cowswap/issues/3359)) ([aeb4e11](https://github.com/cowprotocol/cowswap/commit/aeb4e111c7d047bd9607f1c5af3c4c21305f5096))

### Bug Fixes

- fix issue with RPC env ([#3353](https://github.com/cowprotocol/cowswap/issues/3353)) ([ede338d](https://github.com/cowprotocol/cowswap/commit/ede338d29279654873f0f8677d6e09ca2e41686f))
- fix race condition with widget ([#3367](https://github.com/cowprotocol/cowswap/issues/3367)) ([43e2204](https://github.com/cowprotocol/cowswap/commit/43e22046de4ace3c85b9bb7d1a7409c2851fb395))
- **tokens:** fix token lists styles ([#3360](https://github.com/cowprotocol/cowswap/issues/3360)) ([f9a4d0b](https://github.com/cowprotocol/cowswap/commit/f9a4d0b667c621f6f6692db926a727636b774511))
- **tokens:** use default value for user-added tokens migration ([#3347](https://github.com/cowprotocol/cowswap/issues/3347)) ([c9e235c](https://github.com/cowprotocol/cowswap/commit/c9e235cdf466b80d9241099fcfd4cb7c6230ee89))
- **twap:** fix infinite loop in orders hook ([#3348](https://github.com/cowprotocol/cowswap/issues/3348)) ([097728c](https://github.com/cowprotocol/cowswap/commit/097728c92b25f71c2a0ee0de4b56953c888afc0e))
- update chainId in trade state ([#3340](https://github.com/cowprotocol/cowswap/issues/3340)) ([60a16ec](https://github.com/cowprotocol/cowswap/commit/60a16ec96987ed3e9c6115664dbe0eb164c4ddb7))
- update connect wallet modal styles ([#3341](https://github.com/cowprotocol/cowswap/issues/3341)) ([e577b76](https://github.com/cowprotocol/cowswap/commit/e577b766a3e876e8caf167f3a19206a034b7be06))
- **widget-configurator:** switch network only when user changed in the configurator ([#3369](https://github.com/cowprotocol/cowswap/issues/3369)) ([51eb483](https://github.com/cowprotocol/cowswap/commit/51eb483643d80b1b0a39775b68b055a3ff8a8b92))
- **widget-lib:** adjust code for server-side rendering ([#3339](https://github.com/cowprotocol/cowswap/issues/3339)) ([db8743d](https://github.com/cowprotocol/cowswap/commit/db8743d586a58dc8f38ea7b0167e1369c5bb8f06))

## [1.48.17](https://github.com/cowprotocol/cowswap/compare/v1.48.16...v1.48.17) (2023-11-03)

### Bug Fixes

- reset og image cache ([#3330](https://github.com/cowprotocol/cowswap/issues/3330)) ([b336fac](https://github.com/cowprotocol/cowswap/commit/b336fac4ed6484babcb2a0515d570a105b0ee48e))

## [1.48.16](https://github.com/cowprotocol/cowswap/compare/v1.48.15...v1.48.16) (2023-11-03)

### Bug Fixes

- add env as secret ([#3328](https://github.com/cowprotocol/cowswap/issues/3328)) ([88a19aa](https://github.com/cowprotocol/cowswap/commit/88a19aa49cb22bc0cfda56800843a6025c081f9c))

## [1.48.15](https://github.com/cowprotocol/cowswap/compare/v1.48.14...v1.48.15) (2023-11-03)

### Bug Fixes

- pass env to vercel ([#3326](https://github.com/cowprotocol/cowswap/issues/3326)) ([3845e54](https://github.com/cowprotocol/cowswap/commit/3845e542c27ea2e2dc1000508444068a187285e6))

## [1.48.14](https://github.com/cowprotocol/cowswap/compare/v1.48.13...v1.48.14) (2023-11-03)

### Bug Fixes

- add verification for WC v2 project id ([#3323](https://github.com/cowprotocol/cowswap/issues/3323)) ([995e45e](https://github.com/cowprotocol/cowswap/commit/995e45e5d1069fa05c6afe0d936bdce0a29dc3a1))

## [1.48.13](https://github.com/cowprotocol/cowswap/compare/v1.48.12...v1.48.13) (2023-11-01)

### Bug Fixes

- revert halloween theme ([#3306](https://github.com/cowprotocol/cowswap/issues/3306)) ([0c839bc](https://github.com/cowprotocol/cowswap/commit/0c839bcf7342252d825b031e02b46f39975fdb71))

## [1.48.12](https://github.com/cowprotocol/cowswap/compare/v1.48.11...v1.48.12) (2023-10-30)

### Bug Fixes

- fix og:image ([#3299](https://github.com/cowprotocol/cowswap/issues/3299)) ([d5d7c80](https://github.com/cowprotocol/cowswap/commit/d5d7c807d77b3da17b931a17d44013b4b1f84f31))

## [1.48.11](https://github.com/cowprotocol/cowswap/compare/v1.48.10...v1.48.11) (2023-10-30)

### Bug Fixes

- fix og:image ([#3297](https://github.com/cowprotocol/cowswap/issues/3297)) ([5171bca](https://github.com/cowprotocol/cowswap/commit/5171bca00e9364a14c0710b24ab6236f5636c539))

## [1.48.10](https://github.com/cowprotocol/cowswap/compare/v1.48.9...v1.48.10) (2023-10-30)

### Features

- change og image to halloween ([#3294](https://github.com/cowprotocol/cowswap/issues/3294)) ([3780fd5](https://github.com/cowprotocol/cowswap/commit/3780fd5a4cb6f745a801f80a3fb1450d67d591af))

## [1.48.7](https://github.com/cowprotocol/cowswap/compare/v1.48.6...v1.48.7) (2023-10-19)

### Bug Fixes

- **swap:** periodically refresh unsupported tokens state ([#3252](https://github.com/cowprotocol/cowswap/issues/3252)) ([f5986a3](https://github.com/cowprotocol/cowswap/commit/f5986a30f850eead4eb633069967ac34947ab68e))

## [1.48.6](https://github.com/cowprotocol/cowswap/compare/v1.48.5...v1.48.6) (2023-10-18)

### Bug Fixes

- **permit:** usdc limit orders warning ([#3247](https://github.com/cowprotocol/cowswap/issues/3247)) ([d958d0f](https://github.com/cowprotocol/cowswap/commit/d958d0fefb6f18418fb596b75b872e5b381d915d))

## [1.48.5](https://github.com/cowprotocol/cowswap/compare/v1.48.4...v1.48.5) (2023-10-18)

### Features

- deploy to IPFS ([#3237](https://github.com/cowprotocol/cowswap/issues/3237)) ([e69af4d](https://github.com/cowprotocol/cowswap/commit/e69af4d7140e384180c98b4c5175b341a2e9a542))

### Bug Fixes

- display token logos from CoW Protocol correctly ([#3244](https://github.com/cowprotocol/cowswap/issues/3244)) ([caaf980](https://github.com/cowprotocol/cowswap/commit/caaf9800da89e1df21cdffe2afc4eaa98260d0c3))

## [1.48.4](https://github.com/cowprotocol/cowswap/compare/v1.48.3...v1.48.4) (2023-10-18)

### Bug Fixes

- **permit:** add support for usdc mainnet ([#3231](https://github.com/cowprotocol/cowswap/issues/3231)) ([8de7cfc](https://github.com/cowprotocol/cowswap/commit/8de7cfc51e2324f75b968aee015a2488d4dd2ba9))

## [1.48.3](https://github.com/cowprotocol/cowswap/compare/v1.48.2...v1.48.3) (2023-10-18)

### Bug Fixes

- display trade menu item badge ([#3236](https://github.com/cowprotocol/cowswap/issues/3236)) ([9d54b0a](https://github.com/cowprotocol/cowswap/commit/9d54b0acc8fd1af409776d005a2858647db817c6))

## [1.48.2](https://github.com/cowprotocol/cowswap/compare/v1.48.1...v1.48.2) (2023-10-17)

### Bug Fixes

- **swap:** don't reset swap form on recipient ens input ([#3234](https://github.com/cowprotocol/cowswap/issues/3234)) ([9c1f2f1](https://github.com/cowprotocol/cowswap/commit/9c1f2f1b13597a4af5600c1c915bd59ecf14f578))

## [1.48.1](https://github.com/cowprotocol/cowswap/compare/v1.48.0...v1.48.1) (2023-10-17)

### Bug Fixes

- **swap:** don't crash app when token decimals eq 0 ([#3228](https://github.com/cowprotocol/cowswap/issues/3228)) ([aad09c6](https://github.com/cowprotocol/cowswap/commit/aad09c6b71c1c0a8dabb1f3ea85292bed332dbc7))
- **wc:** add back patch which fixes WC path issue ([#3230](https://github.com/cowprotocol/cowswap/issues/3230)) ([4f4b7d5](https://github.com/cowprotocol/cowswap/commit/4f4b7d56e1cf806d52f09875f95c0afa15a06985))

## [1.48.0](https://github.com/cowprotocol/cowswap/compare/v1.47.1...v1.48.0) (2023-10-16)

### Features

- **permit:** allowance warning ([#3184](https://github.com/cowprotocol/cowswap/issues/3184)) ([f4700d9](https://github.com/cowprotocol/cowswap/commit/f4700d9ac34bf281f6efb9bcbc60bebacb8ac68f))
- **permit:** disable permit for SC wallets ([#3213](https://github.com/cowprotocol/cowswap/issues/3213)) ([29e5178](https://github.com/cowprotocol/cowswap/commit/29e5178a4c15eb56568f5da0d0a30990a47bc76f))
- **permit:** modals LIMIT ([#3164](https://github.com/cowprotocol/cowswap/issues/3164)) ([70e5653](https://github.com/cowprotocol/cowswap/commit/70e56534eaa17456e42e2ba30541537e44d76c78))
- **permit:** modals SWAP ([#3158](https://github.com/cowprotocol/cowswap/issues/3158)) ([ed53662](https://github.com/cowprotocol/cowswap/commit/ed53662eedec3fb4ce3d880c9303df701f5059c1))
- **permit:** refactor permit caching ([#3183](https://github.com/cowprotocol/cowswap/issues/3183)) ([e902e36](https://github.com/cowprotocol/cowswap/commit/e902e36d6d6320dfa1649a448a834df49f115ce4))
- remove walletConnect v1 and use v2 by default ([#3156](https://github.com/cowprotocol/cowswap/issues/3156)) ([4b3fbc0](https://github.com/cowprotocol/cowswap/commit/4b3fbc0f6de2f89235cc69fdc6e7eaefb9bd12b6))
- **tokens:** new UI component for token select modal ([#3166](https://github.com/cowprotocol/cowswap/issues/3166)) ([d5b69cd](https://github.com/cowprotocol/cowswap/commit/d5b69cd4716d1a77e94a4ecba808186e96ef4794))
- **tokens:** new UI for tokens management ([#3174](https://github.com/cowprotocol/cowswap/issues/3174)) ([6c2c253](https://github.com/cowprotocol/cowswap/commit/6c2c2535a11707ad1cc30aa17bd003863d832faa))

### Bug Fixes

- **eth-flow:** update refund info for expired orders ([#3222](https://github.com/cowprotocol/cowswap/issues/3222)) ([dede0d0](https://github.com/cowprotocol/cowswap/commit/dede0d0431511ad1b1ed0548f6d42f881b0f95e0))
- **permit:** improve permittable detection ([#3226](https://github.com/cowprotocol/cowswap/issues/3226)) ([79cb48a](https://github.com/cowprotocol/cowswap/commit/79cb48aa9cd21689d64e13fe57044c4f345c4118))
- **swap:** handle errors from order posting API ([#3224](https://github.com/cowprotocol/cowswap/issues/3224)) ([99df6d2](https://github.com/cowprotocol/cowswap/commit/99df6d2ca9fd5040624977f385e03b2442587c15))

## [1.47.1](https://github.com/cowprotocol/cowswap/compare/v1.47.0...v1.47.1) (2023-09-29)

### Features

- allow to change rpc nodes ([#3160](https://github.com/cowprotocol/cowswap/issues/3160)) ([b9b4be2](https://github.com/cowprotocol/cowswap/commit/b9b4be24ece99ddef83f351d47cc86a9ac3ff5da))
- **orders-table:** approve order token from allowance warn tooltip ([#3144](https://github.com/cowprotocol/cowswap/issues/3144)) ([aa943bf](https://github.com/cowprotocol/cowswap/commit/aa943bf06ab2ba3bb3040bae96106b4463f1283a))
- update approve button color ([#3169](https://github.com/cowprotocol/cowswap/issues/3169)) ([802f288](https://github.com/cowprotocol/cowswap/commit/802f288379329d6a526933be988e6669020bb872))

### Bug Fixes

- don't fetch tokens list ens hashes ([#3152](https://github.com/cowprotocol/cowswap/issues/3152)) ([49989f9](https://github.com/cowprotocol/cowswap/commit/49989f987e729749c17c64984ca3338f774198f9))
- fix bad import ([8546bbc](https://github.com/cowprotocol/cowswap/commit/8546bbc6e792cd913511c87ecfa3ab7453648ce6))
- **twap:** approve infinite amount ([#3141](https://github.com/cowprotocol/cowswap/issues/3141)) ([c5ab768](https://github.com/cowprotocol/cowswap/commit/c5ab768f85a0a463accaf436114fdcab7b538d80))

### Miscellaneous Chores

- **release:** hotfix 1.47.1 Merge pull request [#3171](https://github.com/cowprotocol/cowswap/issues/3171) from cowprotocol/hotfix/1.47.1 ([ce8671f](https://github.com/cowprotocol/cowswap/commit/ce8671fe3705f79a0bb73729855dfd59bbd48b52))

## [1.47.0](https://github.com/cowprotocol/cowswap/compare/v1.47.0-RC.0...v1.47.0) (2023-09-11)

### Bug Fixes

- **usd-price:** handle individual token price query failure ([#3127](https://github.com/cowprotocol/cowswap/issues/3127)) ([7d253d9](https://github.com/cowprotocol/cowswap/commit/7d253d9e654cfb3c0d7b862395637430f833b6df))

### Miscellaneous Chores

- **release:** 1.47.0 ([58b3ff4](https://github.com/cowprotocol/cowswap/commit/58b3ff4674a486c725505f3ec24d39df13f34b8d))

## [1.47.0-RC.0](https://github.com/cowprotocol/cowswap/compare/v1.46.0...v1.47.0-RC.0) (2023-09-08)

### Features

- generate the analyze bundle for vite ([#3096](https://github.com/cowprotocol/cowswap/issues/3096)) ([7611a3d](https://github.com/cowprotocol/cowswap/commit/7611a3deea3349bc0000ae0296f90209e452e049))
- usd prices and amounts module ([#3081](https://github.com/cowprotocol/cowswap/issues/3081)) ([10b1c6d](https://github.com/cowprotocol/cowswap/commit/10b1c6deb25342a4654d15cabafe4fa72f53a384))

### Bug Fixes

- add a space between "Added COW" ([#3094](https://github.com/cowprotocol/cowswap/issues/3094)) ([f4f1236](https://github.com/cowprotocol/cowswap/commit/f4f123607dab4047fa6d23d9e207b4c7e2724d17))
- add html space chars before banner token symbols ([#3117](https://github.com/cowprotocol/cowswap/issues/3117)) ([f87b8d2](https://github.com/cowprotocol/cowswap/commit/f87b8d2f78aa9340b6b1a168b038c2a24d24a69f))
- fix crash tokens page due to tiny price ([#3111](https://github.com/cowprotocol/cowswap/issues/3111)) ([1cf0461](https://github.com/cowprotocol/cowswap/commit/1cf0461aa1a74614db1cdcc4d84f365fa4e0629c))
- fix mapping network name from URL query to chainId ([#3125](https://github.com/cowprotocol/cowswap/issues/3125)) ([a3e8bf5](https://github.com/cowprotocol/cowswap/commit/a3e8bf5d456c0a6ecd1ff5d6cffe65ae6278b86e))
- **price-impact:** display unknown price impact warning only when there is no data ([#3114](https://github.com/cowprotocol/cowswap/issues/3114)) ([984dd66](https://github.com/cowprotocol/cowswap/commit/984dd66a9bf4c2114b525bd32d7de315aa808adb))
- remove quote API usage for fiat amount and price impact calc ([#3074](https://github.com/cowprotocol/cowswap/issues/3074)) ([cdaca30](https://github.com/cowprotocol/cowswap/commit/cdaca30b3f8d5a3585e9fda6b515a94d57641d91))
- surplus modal flickering ([#3124](https://github.com/cowprotocol/cowswap/issues/3124)) ([7d5b7ce](https://github.com/cowprotocol/cowswap/commit/7d5b7ce84078a99a559675529ce17162e0cffbb3))
- **swap:** reset state after network changes ([#3116](https://github.com/cowprotocol/cowswap/issues/3116)) ([6377f58](https://github.com/cowprotocol/cowswap/commit/6377f580b5502556e23bbdab7d2d28e30a179f94))
- **trade:** check allowance before pending tx for approval state ([#3090](https://github.com/cowprotocol/cowswap/issues/3090)) ([bebe49d](https://github.com/cowprotocol/cowswap/commit/bebe49d22df6bdb20a9a952a320b14db2f4fad57))
- **trade:** clean form amounts after wrap/unwrap ([#3095](https://github.com/cowprotocol/cowswap/issues/3095)) ([12d805c](https://github.com/cowprotocol/cowswap/commit/12d805c6d2c396bebf7ed4333a68aedd13d9ef1a))
- **twap:** load TWAP part details ([#3113](https://github.com/cowprotocol/cowswap/issues/3113)) ([cdd3056](https://github.com/cowprotocol/cowswap/commit/cdd305645179fc0c000d26f56fa3edf282e4f191))
- update only current account pending orders ([#3078](https://github.com/cowprotocol/cowswap/issues/3078)) ([5e2fa4c](https://github.com/cowprotocol/cowswap/commit/5e2fa4cf042ff57e0a26ceb079a68ccdf434fbd0))
- update token logo cache after tokens list loading ([#3100](https://github.com/cowprotocol/cowswap/issues/3100)) ([5e2dfd1](https://github.com/cowprotocol/cowswap/commit/5e2dfd12dc693231a41cc1af5dcf44fdfe544cb8))
- **usd-amount:** delete token from queue only if there are no subscribers left ([#3121](https://github.com/cowprotocol/cowswap/issues/3121)) ([bb95c94](https://github.com/cowprotocol/cowswap/commit/bb95c942da8c4d311d668acb5fc515c2e2dde27a))
- **usd-amount:** fallback to native_price API if Coingecko doesn't know the currency ([#3120](https://github.com/cowprotocol/cowswap/issues/3120)) ([1fa5fb2](https://github.com/cowprotocol/cowswap/commit/1fa5fb2185f40c7b1d2b8913ef3f53bca082c79d))

### Miscellaneous Chores

- **release:** 1.47.0-RC.0 ([375cac7](https://github.com/cowprotocol/cowswap/commit/375cac7c0fb9913457f1866497f83dc6753bbc5d))

## [1.46.0](https://github.com/cowprotocol/cowswap/compare/v1.45.1...v1.46.0) (2023-08-29)

### Features

- add badges color functionality ([#3072](https://github.com/cowprotocol/cowswap/issues/3072)) ([8282850](https://github.com/cowprotocol/cowswap/commit/8282850ccb78a61822fde9cda4b006057fb04d3a))
- **trezor**: control for selecting account ([#3048](https://github.com/cowprotocol/cowswap/issues/3048)) ([e391f96](https://github.com/cowprotocol/cowswap/commit/e391f96a626feb1912a0aebfa5710264631110fe))
- **wallets**: trezor wallet support ([#3020](https://github.com/cowprotocol/cowswap/issues/3020)) ([40d1d22](https://github.com/cowprotocol/cowswap/commit/40d1d220ccc81cc98adcbd7ed61fb5eeb10ee347))

### Bug Fixes

- **deployment-script:** fix deployment workflow ([#3084](https://github.com/cowprotocol/cowswap/issues/3084)) ([7b9d07e](https://github.com/cowprotocol/cowswap/commit/7b9d07ef7b5cec51f97e29f948b84e88f3e8fae6))
- **number-inputs:** remove default browser number arrows ([db4e9f4](https://github.com/cowprotocol/cowswap/commit/db4e9f4e46c40432735a22add89e9d371bbd939f))
- **number-inputs:** remove default browser number arrows ([1ccbfac](https://github.com/cowprotocol/cowswap/commit/1ccbfac1378f64e069f85bd5437a139c679d0c3e))
- **sentry:** log error boundary errors to Sentry ([#3077](https://github.com/cowprotocol/cowswap/issues/3077)) ([8c5518b](https://github.com/cowprotocol/cowswap/commit/8c5518b15a69a3049de19972a35b928625170439))
- **snackbars**: fix clickable area for closing ([#3068](https://github.com/cowprotocol/cowswap/issues/3068)) ([8dc8e74](https://github.com/cowprotocol/cowswap/commit/8dc8e7477773b1655e5d2359be93d48cff1ec054))
- **twap**: rename advanced to TWAP ([cb79da9](https://github.com/cowprotocol/cowswap/commit/cb79da9312f32c5f380bea3c3f2ebd6399f60649))
- **wallets**: walletconnect v2 configuration ([#3047](https://github.com/cowprotocol/cowswap/issues/3047)) ([14f2175](https://github.com/cowprotocol/cowswap/commit/14f21753ce6307d76127fb994dd944e68b2fdfe1))

## [1.45.1](https://github.com/cowprotocol/cowswap/compare/v1.45.0...v1.45.1) (2023-08-23)

### Bug Fixes

- handle error in case erc1155 id cannot be converted to BigNumber ([#3073](https://github.com/cowprotocol/cowswap/issues/3073)) ([82a549d](https://github.com/cowprotocol/cowswap/commit/82a549d54b427a5555eb6ddc93135798908c0714))

## [1.45.0](https://github.com/cowprotocol/cowswap/compare/v1.44.7...v1.45.0) (2023-08-21)

### Features

- nx workspaces migration ([#2965](https://github.com/cowprotocol/cowswap/issues/2965)) ([f6f4e4d](https://github.com/cowprotocol/cowswap/commit/f6f4e4d0b143c4ecb056269facf2f26bce638b19))

### Bug Fixes

- **twap:** display "Minimum sell size" banner only when there is a buy amount ([#3064](https://github.com/cowprotocol/cowswap/issues/3064)) ([60c7e36](https://github.com/cowprotocol/cowswap/commit/60c7e36452b923242771f4b28f065625b60b5911))

## [1.44.7](https://github.com/cowprotocol/cowswap/compare/v1.44.6...v1.44.7) (2023-08-16)

### Bug Fixes

- version the storage name for the fallback handler ([#3061](https://github.com/cowprotocol/cowswap/issues/3061)) ([ac63cbf](https://github.com/cowprotocol/cowswap/commit/ac63cbfaf20b2e6d31561ad84f67b936f681d366))

## [1.44.6](https://github.com/cowprotocol/cowswap/compare/v1.44.5...v1.44.6) (2023-08-16)

### Bug Fixes

- fix lint issues ([#3056](https://github.com/cowprotocol/cowswap/issues/3056)) ([9daa175](https://github.com/cowprotocol/cowswap/commit/9daa1756355a297cb2e9090b4a144ae0e862fbab))

## [1.44.5](https://github.com/cowprotocol/cowswap/compare/v1.44.4...v1.44.5) (2023-08-16)

### Bug Fixes

- **twap:** update links to blog ([#3054](https://github.com/cowprotocol/cowswap/issues/3054)) ([f39ee10](https://github.com/cowprotocol/cowswap/commit/f39ee10b9fe1a7c227f149f7ea8a97da3bf70075))

## [1.44.4](https://github.com/cowprotocol/cowswap/compare/v1.44.3...v1.44.4) (2023-08-16)

### Features

- **orders-table:** display order receiver address ([#3042](https://github.com/cowprotocol/cowswap/issues/3042)) ([948c46d](https://github.com/cowprotocol/cowswap/commit/948c46dd6072efb7324b53b4a29a2c9cca268b9f))

### Bug Fixes

- correct version ([4f170ac](https://github.com/cowprotocol/cowswap/commit/4f170ace726efcdb9ea56cf09eac4364ae38b15d))
- disable limit orders state sync between tabs ([#3041](https://github.com/cowprotocol/cowswap/issues/3041)) ([2ac7b1a](https://github.com/cowprotocol/cowswap/commit/2ac7b1abe0104997d3bd914ad4b359f18682a91e))

## [1.44.3](https://github.com/cowprotocol/cowswap/compare/v1.44.2...v1.44.3) (2023-08-11)

### Features

- **twap:** update contract addresses ([#3031](https://github.com/cowprotocol/cowswap/issues/3031)) ([6306bd2](https://github.com/cowprotocol/cowswap/commit/6306bd26ee652be0dde6bb0bf2b9ed1f0ba8ff06))

### Miscellaneous Chores

- **release:** hotfix 1.44.3: Merge pull request [#3039](https://github.com/cowprotocol/cowswap/issues/3039) from cowprotocol/hotfix/1.44.3 ([7334827](https://github.com/cowprotocol/cowswap/commit/733482728a2d84baea42ccdb50ef62c7b943dea5))

## [1.44.2](https://github.com/cowprotocol/cowswap/compare/v1.44.1...v1.44.2) (2023-08-10)

### Features

- enhance input arrows ([69cb56a](https://github.com/cowprotocol/cowswap/commit/69cb56accda4e5a53fd460910b8c3097b31d42e4))
- fix styles custom deadline twap ([#3006](https://github.com/cowprotocol/cowswap/issues/3006)) ([e948bdd](https://github.com/cowprotocol/cowswap/commit/e948bddc57d5481627610f18f7115ca715a09a6b))

### Bug Fixes

- **twap:** don't crash app while swap amount diff calculation ([#3033](https://github.com/cowprotocol/cowswap/issues/3033)) ([950d766](https://github.com/cowprotocol/cowswap/commit/950d7661e2c73df45b7c4c6ee1323928cc0d8d5c))

## [1.44.1](https://github.com/cowprotocol/cowswap/compare/v1.44.0...v1.44.1) (2023-08-10)

### Features

- enhance input arrows ([e1aa378](https://github.com/cowprotocol/cowswap/commit/e1aa3781f2b512b39615b720aca37b4fa83e55b9))
- fix text selection prevention ([6e4e180](https://github.com/cowprotocol/cowswap/commit/6e4e1803415519341c5667d56b1a8c9d6776c25d))
- **number-input-arrows:** re-applying the squashed commit ([#2970](https://github.com/cowprotocol/cowswap/issues/2970)) ([e1aa378](https://github.com/cowprotocol/cowswap/commit/e1aa3781f2b512b39615b720aca37b4fa83e55b9))
- text change ([#3019](https://github.com/cowprotocol/cowswap/issues/3019)) ([3c9c09f](https://github.com/cowprotocol/cowswap/commit/3c9c09f7b1628dbd0c712f50e19c6bee9f30687e))

### Bug Fixes

- **price-impact:** improve price impact loading ([#3014](https://github.com/cowprotocol/cowswap/issues/3014)) ([29763f4](https://github.com/cowprotocol/cowswap/commit/29763f4a5336cc96ef3fe05bcb66d2241216012e))
- **twap:** fix Fulfilled status detection ([#2987](https://github.com/cowprotocol/cowswap/issues/2987)) ([f7631f4](https://github.com/cowprotocol/cowswap/commit/f7631f4b35b32209433a6ea43a6f54188967eee3))
- **twap:** load unknown tokens from blockchain ([#3028](https://github.com/cowprotocol/cowswap/issues/3028)) ([6002ee3](https://github.com/cowprotocol/cowswap/commit/6002ee3be769de4a0963d77be74118a43ae661f1))

## [1.44.0](https://github.com/cowprotocol/cowswap/compare/v1.43.0...v1.44.0) (2023-08-07)

### Features

- disabled to readonly ([#2996](https://github.com/cowprotocol/cowswap/issues/2996)) ([996516e](https://github.com/cowprotocol/cowswap/commit/996516e42679153a700ff75dd3bcac9a2d7ad102))
- revert release version ([57a31e9](https://github.com/cowprotocol/cowswap/commit/57a31e93048ea188a363f24af255c55d225b828f))
- set release version ([15a158c](https://github.com/cowprotocol/cowswap/commit/15a158cfcfb6ad07ba6e5d5019c6d244b87ec0f4))
- **swap:** enhance styles of twap suggestion banner ([#2963](https://github.com/cowprotocol/cowswap/issues/2963)) ([a39550d](https://github.com/cowprotocol/cowswap/commit/a39550d923f9d369bd933b93be303d54a956ca28))
- **swap:** suggest using TWAP ([#2934](https://github.com/cowprotocol/cowswap/issues/2934)) ([c0be792](https://github.com/cowprotocol/cowswap/commit/c0be792ff10f56ea8a0cc6bab41a6692515c8a6a))
- **twap:** display banner with swap amount difference ([#2932](https://github.com/cowprotocol/cowswap/issues/2932)) ([0b081c6](https://github.com/cowprotocol/cowswap/commit/0b081c63ccd6ba003a1d07104eba608c4cd17151))
- **twap:** display Creating... for Scheduled orders when it's supposed to be created already ([#2946](https://github.com/cowprotocol/cowswap/issues/2946)) ([f8fdcc7](https://github.com/cowprotocol/cowswap/commit/f8fdcc75fc8d7ba2a181a724eb959e8d1ad7cc0e))
- **twap:** display order group in history tab ([#2948](https://github.com/cowprotocol/cowswap/issues/2948)) ([3bce96a](https://github.com/cowprotocol/cowswap/commit/3bce96ad79391c4875e66b2b9a6443366db863ad))
- **twap:** fetch first 200 transactions using pagination ([#2994](https://github.com/cowprotocol/cowswap/issues/2994)) ([784ceb1](https://github.com/cowprotocol/cowswap/commit/784ceb175ce0552535bbdbd79ca21ca1bb4ecf3a))
- **verify-quote:** add feature flag ([#2975](https://github.com/cowprotocol/cowswap/issues/2975)) ([8c52641](https://github.com/cowprotocol/cowswap/commit/8c52641780c44158726e9620ed030daa41dbfc2e))

### Bug Fixes

- dont upload app-data in bundle-safe-flow ([#2998](https://github.com/cowprotocol/cowswap/issues/2998)) ([4b88c1d](https://github.com/cowprotocol/cowswap/commit/4b88c1d04fa2f84342f64ebf5c72e587bb59142f))
- fix issue uploading appData in STAGING ([#3012](https://github.com/cowprotocol/cowswap/issues/3012)) ([651cc84](https://github.com/cowprotocol/cowswap/commit/651cc84fb3d35126e3b8a19036f310804601ddf2))
- **menu:** display explorer home link when wallet is not connected ([#2972](https://github.com/cowprotocol/cowswap/issues/2972)) ([4e3f50c](https://github.com/cowprotocol/cowswap/commit/4e3f50ced9baa43391465aba04f77b0559635385))
- pass account address along with other verified quote params ([#3016](https://github.com/cowprotocol/cowswap/issues/3016)) ([7c4d893](https://github.com/cowprotocol/cowswap/commit/7c4d89382cbf86436141a47a7fe314187970016b))
- solve issue in safari being broken ([#2997](https://github.com/cowprotocol/cowswap/issues/2997)) ([7fd99c1](https://github.com/cowprotocol/cowswap/commit/7fd99c1fe44c84ea3f9d5ca6f775e8b544fcc7bd))
- **swap:** change quote amount for price impact calculation on Gnosis chain ([#2980](https://github.com/cowprotocol/cowswap/issues/2980)) ([ca190c4](https://github.com/cowprotocol/cowswap/commit/ca190c4b202f528cc71b44fe6ab22bdcfcdbddbd))
- **swap:** display correct value of slippage in min. price tooltip ([#2982](https://github.com/cowprotocol/cowswap/issues/2982)) ([e519a8f](https://github.com/cowprotocol/cowswap/commit/e519a8f95ebb8f19e0624b6157458e0c9aef5dde))
- **swap:** use symbol instead of address for native tokens ([#2961](https://github.com/cowprotocol/cowswap/issues/2961)) ([0b8caa5](https://github.com/cowprotocol/cowswap/commit/0b8caa59c085bb79eae7f8e0a440404fba3511b5))
- **twap:** always display price diff warning ([#2973](https://github.com/cowprotocol/cowswap/issues/2973)) ([2ed4c5d](https://github.com/cowprotocol/cowswap/commit/2ed4c5df9bdaaed819709ebefcf3aaa711e76834))
- **twap:** display actual value for num of parts and custom deadline ([#2952](https://github.com/cowprotocol/cowswap/issues/2952)) ([4762e6f](https://github.com/cowprotocol/cowswap/commit/4762e6faf29ed93d9e717e98287f3ae800feab63))
- **twap:** don't redirect to swap when feature-flag value is not defined ([#2981](https://github.com/cowprotocol/cowswap/issues/2981)) ([105705b](https://github.com/cowprotocol/cowswap/commit/105705b566c21535b33204679dd3746dfe1dde67))
- upload app-data to the right network ([#2978](https://github.com/cowprotocol/cowswap/issues/2978)) ([42de133](https://github.com/cowprotocol/cowswap/commit/42de1331643779b939229c25449eb7a6efd9281d))
- upload appData to ETH flow ([#2986](https://github.com/cowprotocol/cowswap/issues/2986)) ([7bb7676](https://github.com/cowprotocol/cowswap/commit/7bb76760823d41b66133a07db5b83d42b41edeae))
- use currency decimals for surplus amount calculation ([#3000](https://github.com/cowprotocol/cowswap/issues/3000)) ([1432b6d](https://github.com/cowprotocol/cowswap/commit/1432b6da784bc68f2f07aa8976527c6f83a87470))

## [1.43.0](https://github.com/cowprotocol/cowswap/compare/v1.42.0...v1.43.0) (2023-07-26)

### Features

- **analytics:** add new dimension for market tracking ([#2930](https://github.com/cowprotocol/cowswap/issues/2930)) ([eea4736](https://github.com/cowprotocol/cowswap/commit/eea47364f16bd9af57cf6c915146e3d2a3542f9e))
- split swap/limit/advanced orders tables ([#2901](https://github.com/cowprotocol/cowswap/issues/2901)) ([69e0351](https://github.com/cowprotocol/cowswap/commit/69e03514042a890c1656b4d4de3a5e3d6a172fcc))
- style suspense loader ([#2875](https://github.com/cowprotocol/cowswap/issues/2875)) ([ccd1a77](https://github.com/cowprotocol/cowswap/commit/ccd1a77c66494e5cb7dfd5aaf177fabbcdc69739))
- **trade:** display disabled appearance for currency input panel ([#2921](https://github.com/cowprotocol/cowswap/issues/2921)) ([ae740f9](https://github.com/cowprotocol/cowswap/commit/ae740f9ca5522e68aed826a5813eda0d424c77da))
- **twap:** add missing links ([#2926](https://github.com/cowprotocol/cowswap/issues/2926)) ([30a7b18](https://github.com/cowprotocol/cowswap/commit/30a7b1840c48891df7181b7a79c2e45e9a319b96))
- **twap:** add recipient to summary in cancel modal ([#2904](https://github.com/cowprotocol/cowswap/issues/2904)) ([13d67fe](https://github.com/cowprotocol/cowswap/commit/13d67fe1f119a592a69f821686acc5a75c4b0bf3))
- **twap:** add TWAP learn more link ([91e7b94](https://github.com/cowprotocol/cowswap/commit/91e7b944850badbd28f0c6652e0261bce3182961))
- **twap:** display popup when order is cancelled ([#2914](https://github.com/cowprotocol/cowswap/issues/2914)) ([9dd12ca](https://github.com/cowprotocol/cowswap/commit/9dd12ca6bc2749510b3ea8644c0ff4463a93c287))
- **TWAP:** handle TWAP errors ([#2918](https://github.com/cowprotocol/cowswap/issues/2918)) ([b2f84c5](https://github.com/cowprotocol/cowswap/commit/b2f84c58faa40f4c48dd0e97da2d7cf86cb49fcc))
- **twap:** small price protection warning ([#2920](https://github.com/cowprotocol/cowswap/issues/2920)) ([e91b1e1](https://github.com/cowprotocol/cowswap/commit/e91b1e114ffdead0ddb5929ba52338f28d091c59))
- **TWAP:** update content based on orders type ([#2915](https://github.com/cowprotocol/cowswap/issues/2915)) ([1e1a9bc](https://github.com/cowprotocol/cowswap/commit/1e1a9bcdb3b681632f84540f11f3aa2a82f4eb28))

### Bug Fixes

- **orders-table:** display partially filled status before confirmed states ([#2929](https://github.com/cowprotocol/cowswap/issues/2929)) ([f8478ad](https://github.com/cowprotocol/cowswap/commit/f8478ad2463a9b0a0bbb40d4412ea7e24a82679e))
- **trade:** allow selling all native tokens from any trade widget ([7e566eb](https://github.com/cowprotocol/cowswap/commit/7e566eb661fff87bdc9ed358953f5c0b7f54675e))
- **trade:** allow selling all native tokens from any trade widget ([#2917](https://github.com/cowprotocol/cowswap/issues/2917)) ([c82a963](https://github.com/cowprotocol/cowswap/commit/c82a96398545d64949c87bd41f8854a90b4b97c4))
- **twap:** display a correct link to Safe tx on order creation ([#2919](https://github.com/cowprotocol/cowswap/issues/2919)) ([9e35636](https://github.com/cowprotocol/cowswap/commit/9e3563661288d8489cd7abedbea38ba625c0a3ef))

## [1.42.0](https://github.com/cowprotocol/cowswap/compare/v1.41.0...v1.42.0) (2023-07-18)

### Features

- **form-fields:** misc field forms adjustments ([#2881](https://github.com/cowprotocol/cowswap/issues/2881)) ([c06e24e](https://github.com/cowprotocol/cowswap/commit/c06e24e01d1d95e9cbf1b08bcdd1a0cec1b7e462))
- **twap:** add recipient to advanced orders ([#2877](https://github.com/cowprotocol/cowswap/issues/2877)) ([e4a61e9](https://github.com/cowprotocol/cowswap/commit/e4a61e9fd5bba44bbab8b1b72d19ff0503238245))
- **twap:** display orders grouping ([#2866](https://github.com/cowprotocol/cowswap/issues/2866)) ([0712e86](https://github.com/cowprotocol/cowswap/commit/0712e86eb9bbed20b17eed71d61b2aeb45077a43))
- **twap:** expand/collapse twap order table ([#2884](https://github.com/cowprotocol/cowswap/issues/2884)) ([0e08d12](https://github.com/cowprotocol/cowswap/commit/0e08d127dd4ce2b9fe0e789609fb9fd6c6bf4921))
- **twap:** tooltips try2 ([#2872](https://github.com/cowprotocol/cowswap/issues/2872)) ([b244004](https://github.com/cowprotocol/cowswap/commit/b2440044564cfcff19c5abe6adf80e87fa44b381))

### Bug Fixes

- **trade:** fix UnsupportedToken state displaying conditions ([#2878](https://github.com/cowprotocol/cowswap/issues/2878)) ([1b3107f](https://github.com/cowprotocol/cowswap/commit/1b3107f3d95fabd3d0786d51f808a654fb986b1a))
- **twap:** don't mix twap states between browser tabs ([#2903](https://github.com/cowprotocol/cowswap/issues/2903)) ([f4f2396](https://github.com/cowprotocol/cowswap/commit/f4f23962720ce0a97a2601835f496e212b06301f))
- **twap:** increase max slippage up to 100% ([#2897](https://github.com/cowprotocol/cowswap/issues/2897)) ([8fdc58b](https://github.com/cowprotocol/cowswap/commit/8fdc58ba6de2c2e77113c614b64936d3f7f95cd8))
- **twap:** round time interval value ([7045b2f](https://github.com/cowprotocol/cowswap/commit/7045b2fece1e6872c5af86d28ee43e8dad3aa8a9))
- **twap:** update twap orders state on Prod env ([#2907](https://github.com/cowprotocol/cowswap/issues/2907)) ([be247be](https://github.com/cowprotocol/cowswap/commit/be247be8519a231d7fc5358ca020f028c02a61d7))

## [1.41.0](https://github.com/cowprotocol/cowswap/compare/v1.40.6...v1.41.0) (2023-07-12)

### Features

- change label text ([#2862](https://github.com/cowprotocol/cowswap/issues/2862)) ([f48e892](https://github.com/cowprotocol/cowswap/commit/f48e892778c8bbef47d8f9b29bfa4cdcf3d7fe8b))
- **filled-tooltip:** update filled tooltip ([#2814](https://github.com/cowprotocol/cowswap/issues/2814)) ([704c444](https://github.com/cowprotocol/cowswap/commit/704c44417c6c1e54018e43e70622250d1edc5a92))
- **hackathon-surplus:** add missing link to surplus modal ([#2845](https://github.com/cowprotocol/cowswap/issues/2845)) ([98340d7](https://github.com/cowprotocol/cowswap/commit/98340d73d09ab0b064c65d236885aaf20810579c))
- **hackathon-surplus:** add tooltip for activity modal surplus ([#2831](https://github.com/cowprotocol/cowswap/issues/2831)) ([1dbb1f9](https://github.com/cowprotocol/cowswap/commit/1dbb1f94fdb63f05bb8783da29a7b7cdd2e403c9))
- **hackathon-surplus:** decrease the surplus units amount from 0.1 to 0.01 ([f0a713d](https://github.com/cowprotocol/cowswap/commit/f0a713dafb7efae3bfb04de58c311e6af6c3fa91))
- **hackathon-surplus:** do not show modal when too small amounts ([#2857](https://github.com/cowprotocol/cowswap/issues/2857)) ([6a5fa72](https://github.com/cowprotocol/cowswap/commit/6a5fa725c107bb770ea88110eedb8db2506be487))
- **trade:** generalise wrap/unwrap flow for all trade widgets ([#2861](https://github.com/cowprotocol/cowswap/issues/2861)) ([dcd9f3e](https://github.com/cowprotocol/cowswap/commit/dcd9f3ef6f2d5c82c1c523ade034e0a65e24167b))
- **twap:** review button label on limit ([#2807](https://github.com/cowprotocol/cowswap/issues/2807)) ([5980e64](https://github.com/cowprotocol/cowswap/commit/5980e641dd9f1bf31e18732eac5eff3158724845))
- wrap symbol name surplus modal ([#2842](https://github.com/cowprotocol/cowswap/issues/2842)) ([5a61332](https://github.com/cowprotocol/cowswap/commit/5a6133212b456378491c80457c1deff740ea191a))

### Bug Fixes

- issue with loop in react ([#2860](https://github.com/cowprotocol/cowswap/issues/2860)) ([2bebaa8](https://github.com/cowprotocol/cowswap/commit/2bebaa8deed47a0cb938bce10a88a7875aaf9255))
- **surplus-pending-swap-buy-receipt:** fix receipt for pending buy swap orders ([#2811](https://github.com/cowprotocol/cowswap/issues/2811)) ([8843d73](https://github.com/cowprotocol/cowswap/commit/8843d73d721cba56d14b04b7e98f21e5026c287b))
- **swap:** get rid of infinite updates in useFillSwapDerivedState ([#2858](https://github.com/cowprotocol/cowswap/issues/2858)) ([8a37ec4](https://github.com/cowprotocol/cowswap/commit/8a37ec4d41425742283218b7d1e4a727360716ea))
- **twap:** avoid sending `env` as `undefined` to getOrder query ([#2864](https://github.com/cowprotocol/cowswap/issues/2864)) ([3db9e05](https://github.com/cowprotocol/cowswap/commit/3db9e0575c26a71244a4a7f2f86e8872aa951deb))

## [1.40.6](https://github.com/cowprotocol/cowswap/compare/v1.40.4...v1.40.6) (2023-07-10)

### Features

- **wallet-connect:** add env for specifying the WC v1 bridge ([#2820](https://github.com/cowprotocol/cowswap/issues/2820)) ([045caa3](https://github.com/cowprotocol/cowswap/commit/045caa3785a381cb53dce931c32c712b0844387d))

### Bug Fixes

- **account-page:** cow balance issue ([#2824](https://github.com/cowprotocol/cowswap/issues/2824)) ([863f010](https://github.com/cowprotocol/cowswap/commit/863f0104308969e9dfa8abd34fc00119f6e0d6e0))
- **gas-prices:** update gnosis-chain gas price endpoint link ([#2830](https://github.com/cowprotocol/cowswap/issues/2830)) ([fb7c2c6](https://github.com/cowprotocol/cowswap/commit/fb7c2c6d79ede5078a88b542f6ce211a6285ef3c))
- **utm:** fix issue with utm check ([#2822](https://github.com/cowprotocol/cowswap/issues/2822)) ([9481077](https://github.com/cowprotocol/cowswap/commit/948107794993b23d9529b2f4a7d5f6c4bcfe9cf9))

## [1.40.0](https://github.com/cowprotocol/cowswap/compare/v1.39.0...v1.40.0) (2023-06-07)

### Features

- **limit-orders:** remove beta limit orders label ([#2615](https://github.com/cowprotocol/cowswap/issues/2615)) ([064688f](https://github.com/cowprotocol/cowswap/commit/064688f2b03de78c8c85db741bad9ea97e7f3e6c))
- **safe:** allow to sell all native ([#2610](https://github.com/cowprotocol/cowswap/issues/2610)) ([51931f2](https://github.com/cowprotocol/cowswap/commit/51931f2f9d84370eb8e6e5c9066ebf3dbe5c610c))

### Bug Fixes

- limit wrap/unwrap switch arrow ([#2618](https://github.com/cowprotocol/cowswap/issues/2618)) ([e92fe2c](https://github.com/cowprotocol/cowswap/commit/e92fe2c3e7fef32ea05869192db06bcbf0136a1c))

## [1.39.0](https://github.com/cowprotocol/cowswap/compare/v1.38.1...v1.39.0) (2023-06-06)

### Features

- add rate info ([#2570](https://github.com/cowprotocol/cowswap/issues/2570)) ([52cfa63](https://github.com/cowprotocol/cowswap/commit/52cfa63c50e1fce0fdb476f7b4509b3774c6a185))
- clickable fill+status label for order receipt ([#2559](https://github.com/cowprotocol/cowswap/issues/2559)) ([b56954e](https://github.com/cowprotocol/cowswap/commit/b56954e1b2d46a76ac5dac19f309a82523832bc9))
- **smart-contract-orders:** hide sc presign orders on start ([#2525](https://github.com/cowprotocol/cowswap/issues/2525)) ([96ea696](https://github.com/cowprotocol/cowswap/commit/96ea6960c91c6a0f9aaea2260399a450fcbf4f2b))
- **trade:** move import token and approval modals to TradeWidget ([#2547](https://github.com/cowprotocol/cowswap/issues/2547)) ([3ce3316](https://github.com/cowprotocol/cowswap/commit/3ce3316c46adecc57c92eb4972dc5db68d0a2bd0))
- **twap:** order creation and fallback verification MVP ([#2533](https://github.com/cowprotocol/cowswap/issues/2533)) ([3dea3d4](https://github.com/cowprotocol/cowswap/commit/3dea3d4fb2da7ac97d4f14297c1b5ed8837b668c))

### Bug Fixes

- do not trigger expired NPS for hidden orders ([#2554](https://github.com/cowprotocol/cowswap/issues/2554)) ([e806902](https://github.com/cowprotocol/cowswap/commit/e806902bb78dc094a4f5d2a19383de787d5529db))
- **limit-orders:** fix quoting for buy flow ([#2598](https://github.com/cowprotocol/cowswap/issues/2598)) ([76b927f](https://github.com/cowprotocol/cowswap/commit/76b927f4ac9a1a7a5609947123189a92071415b0))
- make (Trust) wallet icon round on modals ([#2599](https://github.com/cowprotocol/cowswap/issues/2599)) ([dabf88e](https://github.com/cowprotocol/cowswap/commit/dabf88e1af67f872d36846e2e60902dcc7397f61))
- unsupported token error fix ([d05ae0f](https://github.com/cowprotocol/cowswap/commit/d05ae0f5085685aaf07c78d2f42385522c0e051f))

## [1.38.1](https://github.com/cowprotocol/cowswap/compare/v1.38.0...v1.38.1) (2023-05-25)

### Features

- inlineBanner cosmos ([#2494](https://github.com/cowprotocol/cowswap/issues/2494)) ([0e6f6bd](https://github.com/cowprotocol/cowswap/commit/0e6f6bd5d9ed97bc2698f8f42c8b403f8eae0a43))
- **twap:** twap widget UI ([#2426](https://github.com/cowprotocol/cowswap/issues/2426)) ([3417f0e](https://github.com/cowprotocol/cowswap/commit/3417f0e092c9d09ac289ed08f7b365da694cc58f))

### Bug Fixes

- **usdt-approval:** :bug: fix amountToApprove having a non bigint number ([#2549](https://github.com/cowprotocol/cowswap/issues/2549)) ([7609770](https://github.com/cowprotocol/cowswap/commit/76097705bd10241b5f99c28b3d3ab7e770f3d148))

## [1.37.0](https://github.com/cowprotocol/cowswap/compare/v1.36.1...v1.37.0) (2023-05-18)

### Features

- add account address to ga tracking ([#2450](https://github.com/cowprotocol/cowswap/issues/2450)) ([39f67fa](https://github.com/cowprotocol/cowswap/commit/39f67fadae1630971fc8499af4c8e64ef99eeba7))
- **tx-bundling:** update button content ([#2472](https://github.com/cowprotocol/cowswap/issues/2472)) ([ef52f44](https://github.com/cowprotocol/cowswap/commit/ef52f44436dfeaab30c603bec2e9ac8ba4010b1f))
- **tx-bundling:** warning banner ([#2466](https://github.com/cowprotocol/cowswap/issues/2466)) ([9e17a90](https://github.com/cowprotocol/cowswap/commit/9e17a90a0404f12924acaf6ca14d5777e8d6f56a))

### Bug Fixes

- **approval-for-swap-buy-orders:** use actual input amount for calculating approval needed ([#2458](https://github.com/cowprotocol/cowswap/issues/2458)) ([bdc219a](https://github.com/cowprotocol/cowswap/commit/bdc219aca0fe7267dafc9b7a7db74e9cf49d090c))

## [1.36.0](https://github.com/cowprotocol/cowswap/compare/v1.35.0...v1.36.0) (2023-05-10)

### Features

- add tx bundling feature flag ([#2410](https://github.com/cowprotocol/cowswap/issues/2410)) ([8547096](https://github.com/cowprotocol/cowswap/commit/85470967ab6bd52bfc42f054e3831bb339022be2))
- **tokens-search:** autofocus the tokens search input ([#2424](https://github.com/cowprotocol/cowswap/issues/2424)) ([651c43a](https://github.com/cowprotocol/cowswap/commit/651c43a43b96f29d94300c00fae0805484242a4b))
- **twap-orders:** refactor trade states and hooks ([#2411](https://github.com/cowprotocol/cowswap/issues/2411)) ([b072133](https://github.com/cowprotocol/cowswap/commit/b072133c731d5a61b06d0af37a015b9682869896))
- **tx-bundling:** enable bundled approval + presign for Safe App on SWAP ([#2434](https://github.com/cowprotocol/cowswap/issues/2434)) ([f61fb88](https://github.com/cowprotocol/cowswap/commit/f61fb8829726f9970704cd10ed9da59005b2d556))

### Bug Fixes

- **account-modal:** fix cancellation tx link for Gnosis Safe ([#2385](https://github.com/cowprotocol/cowswap/issues/2385)) ([a862b95](https://github.com/cowprotocol/cowswap/commit/a862b9563bca9eedd18db10e44940e1550c130bb))
- **wallets:** fix Metamask detection logic ([#2364](https://github.com/cowprotocol/cowswap/issues/2364)) ([9dea840](https://github.com/cowprotocol/cowswap/commit/9dea840f47c624c6fa9fc6e975c25139762ba43d))

## [1.35.0](https://github.com/cowprotocol/cowswap/compare/v1.34.0...v1.35.0) (2023-05-04)

### Features

- add anniversary hat and confetti ([#2381](https://github.com/cowprotocol/cowswap/issues/2381)) ([73deaef](https://github.com/cowprotocol/cowswap/commit/73deaefbbe428fb5feb6f25396061947ba9dc9fc))
- **approve:** redesign of approving pending modal ("use default") ([#2352](https://github.com/cowprotocol/cowswap/issues/2352)) ([3dcc2b3](https://github.com/cowprotocol/cowswap/commit/3dcc2b364901a37646b2c92f220d2f575a1f788c))
- component TradeWidget to unify layout of all trade widgets ([#2400](https://github.com/cowprotocol/cowswap/issues/2400)) ([4cec19b](https://github.com/cowprotocol/cowswap/commit/4cec19b07888d159cecd5db7d7e8046a5e82a303))
- **confirmation-modal:** ✨ Add confirmation modal with relevant hooks ([#2365](https://github.com/cowprotocol/cowswap/issues/2365)) ([7d40c1b](https://github.com/cowprotocol/cowswap/commit/7d40c1b79dcf156fdc4a109ab3046d29ffe774b0))
- **twap-orders:** integrate TradeWidget in Swap, Limit orders and Advanced orders ([#2401](https://github.com/cowprotocol/cowswap/issues/2401)) ([dcfd5d7](https://github.com/cowprotocol/cowswap/commit/dcfd5d7f111e129167aad15aa22f06118f0cde95))
- **twap-orders:** twap orders page skeleton + feature-flag ([#2399](https://github.com/cowprotocol/cowswap/issues/2399)) ([6d6aa61](https://github.com/cowprotocol/cowswap/commit/6d6aa6173fb2c6987771a1bb51cda8f047b21527))

### Bug Fixes

- :bug: update getAppDataHash to rely on appDataInfoAtom ([#2375](https://github.com/cowprotocol/cowswap/issues/2375)) ([a87116c](https://github.com/cowprotocol/cowswap/commit/a87116cf0c4868f590b9d072e423fe774838ef0d))
- **account-page:** display 0 COW as default balance in Account page ([#2378](https://github.com/cowprotocol/cowswap/issues/2378)) ([ec7d5db](https://github.com/cowprotocol/cowswap/commit/ec7d5db1c70a9e82e2c427ca99764d85ded07bba))
- **cancel-order:** fix order cancellation error message ([#2380](https://github.com/cowprotocol/cowswap/issues/2380)) ([59a5a53](https://github.com/cowprotocol/cowswap/commit/59a5a53ca001574ee7cf814ceb858730eed5e9a7))
- change audits url in approval modal ([#2394](https://github.com/cowprotocol/cowswap/issues/2394)) ([25c247e](https://github.com/cowprotocol/cowswap/commit/25c247e1b042df6ab10812c1e19e88182f2806e3))
- don't display quote errors when wrap/unwrap ([#2384](https://github.com/cowprotocol/cowswap/issues/2384)) ([3c39c93](https://github.com/cowprotocol/cowswap/commit/3c39c9327db9514a71ad8d89217842e9339d1b23))
- fix modal closing by X icon and fix notification banner stack overflow ([#2403](https://github.com/cowprotocol/cowswap/issues/2403)) ([9b2fa81](https://github.com/cowprotocol/cowswap/commit/9b2fa8140c24c73dc88f35ab5161b182e563def7))
- **limit-orders:** don't display trade related warnings when wrap/unwrap ([#2387](https://github.com/cowprotocol/cowswap/issues/2387)) ([1052d05](https://github.com/cowprotocol/cowswap/commit/1052d05cf8250ef7c3a102d4f2339a438f4470cc))
- **limit-orders:** enable orders selection only when off-chain signing is supported ([#2357](https://github.com/cowprotocol/cowswap/issues/2357)) ([339cd74](https://github.com/cowprotocol/cowswap/commit/339cd748cf173d84b8a0632d3776fd58905a1dd2))
- **order-cancellation:** fix detection of isOffChainCancellable flag ([#2395](https://github.com/cowprotocol/cowswap/issues/2395)) ([9efb772](https://github.com/cowprotocol/cowswap/commit/9efb7725e69b5cfbad3ba84b28ad5595a9fdba79))
- remove UMA tokens list because it doesn't work ([#2383](https://github.com/cowprotocol/cowswap/issues/2383)) ([021416d](https://github.com/cowprotocol/cowswap/commit/021416de3dffd03dff53fcd9c7b2bc612b1f0e42))
- rename Gnosis Safe -&gt; Safe ([#2377](https://github.com/cowprotocol/cowswap/issues/2377)) ([c12cc3e](https://github.com/cowprotocol/cowswap/commit/c12cc3e8ad86d4759bf09e61f8750129f83bd89c))
- rename title of TermsAndConditions page ([#2386](https://github.com/cowprotocol/cowswap/issues/2386)) ([eb1b26c](https://github.com/cowprotocol/cowswap/commit/eb1b26c92da4528efc6e12addf7335f4b4cf171e))
- show hang in there until best quote is loaded ([#2379](https://github.com/cowprotocol/cowswap/issues/2379)) ([c442810](https://github.com/cowprotocol/cowswap/commit/c4428106968e34741ed1d6b1c92c802ca84b977d))
