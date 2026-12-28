# @cowprotocol/rwa-frontend

## [1.4.0](https://github.com/cowprotocol/cowswap/compare/rwa-frontend-v1.3.0...rwa-frontend-v1.4.0) (2026-12-25)

### Minor Changes

- feat: show degraded price data warning in portafolio page, avoid ReOwn missing RPCs (#8851)

### Patch Changes

- fix(glamsterdam): update account proxy gas estimation (#8859)

- fix(rwa): show cancelling and scheduled order statuses, drop stale cancellation errors (#8850)

- fix(rwa): keep tab after refresh, show actual orders info (#8856)

- fix(rwa): keep the trade widget visible and block trading off the asset's network (#8764)

- Updated dependencies []:
  - @cowprotocol/analytics@4.1.3
  - @cowprotocol/common-const@4.3.0
  - @cowprotocol/common-hooks@4.2.1
  - @cowprotocol/common-utils@4.2.0
  - @cowprotocol/events@5.1.3
  - @cowprotocol/widget-lib@5.4.0
  - @cowprotocol/widget-react@3.4.0

## [1.3.0](https://github.com/cowprotocol/cowswap/compare/rwa-frontend-v1.2.1...rwa-frontend-v1.3.0) (2026-12-21)

### Minor Changes

- feat: Improve widget error recovery (#8808)

- feat: disable feature tips in RWA (#8832)

### Patch Changes

- fix: replace local getOrderByUids with SDK version (#8815)

- fix(rwa): show tiny amounts better and align reset filters on mobile (#8800)

- fix: sdk upgrade - bungee read only, orderbook api returning always LIMIT (#8831)

- fix(rwa): keep ≈ with its amount and skip tooltips that repeat the value (#8818)

- Updated dependencies []:
  - @cowprotocol/analytics@4.1.2
  - @cowprotocol/common-const@4.2.1
  - @cowprotocol/common-utils@4.1.2
  - @cowprotocol/events@5.1.2
  - @cowprotocol/widget-lib@5.3.0
  - @cowprotocol/widget-react@3.3.13

## [1.2.1](https://github.com/cowprotocol/cowswap/compare/rwa-frontend-v1.2.0...rwa-frontend-v1.2.1) (2026-12-18)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.16.0

## [1.2.0](https://github.com/cowprotocol/cowswap/compare/rwa-frontend-v1.1.0...rwa-frontend-v1.2.0) (2026-12-15)

### Minor Changes

- feat(rwa): align Stocks branding with CoW Swap

- feat(widget): allow rpc urls to be configured in the widget while on dapp mode (#8771)

### Patch Changes

- fix: use the right env when cancelling an order (#8774)

- fix(rwa): more low-prio UI bug-fixes (#8761)

- Updated dependencies []:
  - @cowprotocol/assets@2.15.0
  - @cowprotocol/common-const@4.2.0
  - @cowprotocol/common-utils@4.1.1
  - @cowprotocol/widget-lib@5.2.0
  - @cowprotocol/analytics@4.1.1
  - @cowprotocol/widget-react@3.3.12
  - @cowprotocol/events@5.1.1

## [1.1.0](https://github.com/cowprotocol/cowswap/compare/rwa-frontend-v1.0.0...rwa-frontend-v1.1.0) (2026-12-10)

### Minor Changes

- feat: bump sdk to latest (#8787)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/analytics@4.1.0
  - @cowprotocol/common-const@4.1.0
  - @cowprotocol/common-utils@4.1.0
  - @cowprotocol/events@5.1.0
  - @cowprotocol/widget-lib@5.1.0
  - @cowprotocol/widget-react@3.3.11

## [1.0.0](https://github.com/cowprotocol/cowswap/compare/rwa-frontend-v0.2.2...rwa-frontend-v1.0.0) (2026-12-08)

### Major Changes

- feat(chains)!: remove Linea (#8753)

### Minor Changes

- feat: add tootlip to Most traded card (#8752)

- feat: add Robinhood to RWA chains (#8741)

- feat(solana): name the quote an on-chain order came from (#8719)

- feat: add Anthropic to RWA JSON (#8734)

- feat(rwa): add reset filters option to the portfolio table (#8710)

### Patch Changes

- fix(rwa): link portfolio tokens, open orders on CoW Explorer, fix order menu (#8715)

- fix(rwa): load the widget on the trade network and keep it on the app's wallet connection (#8717)

- fix(rwa): widget unlock screens, open orders counter and navigation, hide widget toasts (#8711)

- fix(rwa): small RWA UI fixes (#8740)

- fix(rwa): keep the trade side and token on refresh; fall back for broken token logos (#8724)

- Updated dependencies []:
  - @cowprotocol/common-const@4.0.0
  - @cowprotocol/common-utils@4.0.0
  - @cowprotocol/widget-lib@5.0.0
  - @cowprotocol/analytics@4.0.0
  - @cowprotocol/events@5.0.0
  - @cowprotocol/widget-react@3.3.10

## [0.2.2](https://github.com/cowprotocol/cowswap/compare/rwa-frontend-v0.2.1...rwa-frontend-v0.2.2) (2026-12-01)

### Patch Changes

- fix(sdk): bump sdk to latest (#8733)

- Updated dependencies []:
  - @cowprotocol/analytics@3.21.2
  - @cowprotocol/common-const@3.26.1
  - @cowprotocol/common-utils@3.24.1
  - @cowprotocol/events@4.19.1
  - @cowprotocol/widget-lib@4.18.1
  - @cowprotocol/widget-react@3.3.9

## [0.2.1](https://github.com/cowprotocol/cowswap/compare/rwa-frontend-v0.2.0...rwa-frontend-v0.2.1) (2026-11-30)

### Patch Changes

- fix(rwa): open the wallet list when CoW Swap left a network this app doesn't offer

- Updated dependencies []:
  - @cowprotocol/common-utils@3.24.0
  - @cowprotocol/widget-lib@4.18.0
  - @cowprotocol/analytics@3.21.1
  - @cowprotocol/widget-react@3.3.8

## [0.2.0](https://github.com/cowprotocol/cowswap/compare/rwa-frontend-v0.1.12...rwa-frontend-v0.2.0) (2026-11-25)

### Minor Changes

- feat: extend cookie consent to CoW Swap, Explorer and RWA (#8555)

- feat(rwa): server-render prices, related asset links and JSON-LD for SEO (#8665)

- feat(rwa): report errors to Sentry (#8662)

### Patch Changes

- fix(rwa): point the widget to the CoW Swap of the current environment (#8674)

- fix(rwa): apply geo restrictions to all RWA tokens via BFF (#8636)

- fix(rwa): do not reset widget on theme change (#8681)

- fix(rwa): medium bugs of the RWA UI backlog (#8661)

- fix(rwa): use the CoW backend of the page's environment (#8688)

- fix(rwa): show market hours in the user's local time zone (#8685)

- fix(rwa): allow trading an asset for another issuer's token (#8682)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.23.2
  - @cowprotocol/analytics@3.21.0
  - @cowprotocol/widget-lib@4.17.0
  - @cowprotocol/assets@2.14.0
  - @cowprotocol/common-const@3.26.0
  - @cowprotocol/widget-react@3.3.7

## 0.1.12

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.25.0
  - @cowprotocol/analytics@3.20.1
  - @cowprotocol/common-utils@3.23.1

## 0.1.11

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/widget-lib@4.16.0
  - @cowprotocol/analytics@3.20.0
  - @cowprotocol/common-const@3.24.0
  - @cowprotocol/common-utils@3.23.0
  - @cowprotocol/events@4.19.0
  - @cowprotocol/widget-react@3.3.6

## 0.1.10

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.23.0
  - @cowprotocol/analytics@3.19.2
  - @cowprotocol/common-utils@3.22.4

## 0.1.9

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.22.0
  - @cowprotocol/analytics@3.19.1
  - @cowprotocol/common-utils@3.22.3

## 0.1.8

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/analytics@3.19.0
  - @cowprotocol/common-const@3.21.0
  - @cowprotocol/common-utils@3.22.2

## 0.1.7

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/analytics@3.18.0
  - @cowprotocol/common-const@3.20.0
  - @cowprotocol/widget-lib@4.15.0
  - @cowprotocol/common-utils@3.22.1
  - @cowprotocol/events@4.18.1
  - @cowprotocol/widget-react@3.3.5

## 0.1.6

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.22.0
  - @cowprotocol/common-const@3.19.0
  - @cowprotocol/events@4.18.0
  - @cowprotocol/widget-lib@4.14.0
  - @cowprotocol/widget-react@3.3.4

## 0.1.5

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/widget-lib@4.13.0
  - @cowprotocol/common-const@3.18.0
  - @cowprotocol/common-utils@3.21.2
  - @cowprotocol/widget-react@3.3.3

## 0.1.4

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.1
  - @cowprotocol/common-utils@3.21.1

## 0.1.3

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.0
  - @cowprotocol/widget-lib@4.12.0
  - @cowprotocol/common-utils@3.21.0
  - @cowprotocol/widget-react@3.3.2

## 0.1.2

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.1
  - @cowprotocol/common-utils@3.20.1
  - @cowprotocol/widget-lib@4.11.1
  - @cowprotocol/widget-react@3.3.1

## 0.1.1

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.0
  - @cowprotocol/common-utils@3.20.0
  - @cowprotocol/widget-lib@4.11.0
  - @cowprotocol/widget-react@3.3.0
