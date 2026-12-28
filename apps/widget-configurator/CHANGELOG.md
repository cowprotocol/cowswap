# Changelog

## [4.4.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v4.4.0...widget-configurator-v4.4.1) (2026-12-28)

### Patch Changes

- fix(widget-configurator): pass the host Solana wallet to the latest SDK (#8875)

## [4.4.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v4.3.0...widget-configurator-v4.4.0) (2026-12-25)

### Minor Changes

- feat(widget): support Solana in dapp mode via a host-provided wallet (#8706)

- feat(solana): charge the widget partner fee on Solana (#8816)

### Patch Changes

- fix(glamsterdam): update account proxy gas estimation (#8859)

- fix(widget-configurator): ignore a rebuilt widget's stale boot reports in dapp mode (#8854)

- Updated dependencies []:
  - @cowprotocol/analytics@4.1.3
  - @cowprotocol/common-const@4.3.0
  - @cowprotocol/common-hooks@4.2.1
  - @cowprotocol/common-utils@4.2.0
  - @cowprotocol/events@5.1.3
  - @cowprotocol/types@5.1.3
  - @cowprotocol/ui@4.3.1
  - @cowprotocol/widget-lib@5.4.0
  - @cowprotocol/widget-react@3.4.0
  - @cowprotocol/reown-utils@3.13.3

## [4.3.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v4.2.1...widget-configurator-v4.3.0) (2026-12-21)

### Minor Changes

- feat: Improve widget error recovery (#8808)

- feat: add a one-time New animation to the TWAP tab (#8777)

### Patch Changes

- fix: replace local getOrderByUids with SDK version (#8815)

- fix: sdk upgrade - bungee read only, orderbook api returning always LIMIT (#8831)

- Updated dependencies []:
  - @cowprotocol/analytics@4.1.2
  - @cowprotocol/common-const@4.2.1
  - @cowprotocol/common-hooks@4.2.0
  - @cowprotocol/common-utils@4.1.2
  - @cowprotocol/events@5.1.2
  - @cowprotocol/types@5.1.2
  - @cowprotocol/ui@4.3.0
  - @cowprotocol/widget-lib@5.3.0
  - @cowprotocol/widget-react@3.3.13

## [4.2.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v4.2.0...widget-configurator-v4.2.1) (2026-12-18)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.16.0
  - @cowprotocol/ui@4.2.1

## [4.2.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v4.1.0...widget-configurator-v4.2.0) (2026-12-15)

### Minor Changes

- feat(widget): allow rpc urls to be configured in the widget while on dapp mode (#8771)

- feat: add a one-time New animation to the TWAP tab (#8777)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.15.0
  - @cowprotocol/common-const@4.2.0
  - @cowprotocol/ui@4.2.0
  - @cowprotocol/common-utils@4.1.1
  - @cowprotocol/widget-lib@5.2.0
  - @cowprotocol/analytics@4.1.1
  - @cowprotocol/common-hooks@4.1.1
  - @cowprotocol/types@5.1.1
  - @cowprotocol/widget-react@3.3.12
  - @cowprotocol/events@5.1.1

## [4.1.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v4.0.0...widget-configurator-v4.1.0) (2026-12-10)

### Minor Changes

- feat: bump sdk to latest (#8787)

### Patch Changes

- fix(widget-configurator): bump widget sdk versions (#8783)

- Updated dependencies []:
  - @cowprotocol/analytics@4.1.0
  - @cowprotocol/common-const@4.1.0
  - @cowprotocol/common-hooks@4.1.0
  - @cowprotocol/common-utils@4.1.0
  - @cowprotocol/events@5.1.0
  - @cowprotocol/types@5.1.0
  - @cowprotocol/ui@4.1.0
  - @cowprotocol/widget-lib@5.1.0
  - @cowprotocol/widget-react@3.3.11

## [4.0.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.24.1...widget-configurator-v4.0.0) (2026-12-08)

### Major Changes

- feat(chains)!: remove Linea (#8753)

### Minor Changes

- feat(widget): add Solana support for standalone (#8680)

- feat(solana): name the quote an on-chain order came from (#8719)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/ui@4.0.0
  - @cowprotocol/common-const@4.0.0
  - @cowprotocol/common-hooks@4.0.0
  - @cowprotocol/common-utils@4.0.0
  - @cowprotocol/widget-lib@5.0.0
  - @cowprotocol/analytics@4.0.0
  - @cowprotocol/events@5.0.0
  - @cowprotocol/types@5.0.0
  - @cowprotocol/widget-react@3.3.10

## [3.24.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.24.0...widget-configurator-v3.24.1) (2026-12-01)

### Patch Changes

- fix(sdk): bump sdk to latest (#8733)

- Updated dependencies []:
  - @cowprotocol/analytics@3.21.2
  - @cowprotocol/common-const@3.26.1
  - @cowprotocol/common-hooks@3.23.1
  - @cowprotocol/common-utils@3.24.1
  - @cowprotocol/events@4.19.1
  - @cowprotocol/types@4.16.1
  - @cowprotocol/ui@3.26.2
  - @cowprotocol/widget-lib@4.18.1
  - @cowprotocol/widget-react@3.3.9

## [3.24.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.23.0...widget-configurator-v3.24.0) (2026-11-30)

### Minor Changes

- feat(widget): add priority tokens setting to the widget (#8687)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.23.0
  - @cowprotocol/common-utils@3.24.0
  - @cowprotocol/widget-lib@4.18.0
  - @cowprotocol/analytics@3.21.1
  - @cowprotocol/ui@3.26.1
  - @cowprotocol/widget-react@3.3.8

## [3.23.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.22.1...widget-configurator-v3.23.0) (2026-11-25)

### Minor Changes

- feat: extend cookie consent to CoW Swap, Explorer and RWA (#8555)

- feat(widget): add priority tokens setting to the widget (#8687)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.23.2
  - @cowprotocol/common-hooks@3.22.2
  - @cowprotocol/analytics@3.21.0
  - @cowprotocol/widget-lib@4.17.0
  - @cowprotocol/assets@2.14.0
  - @cowprotocol/common-const@3.26.0
  - @cowprotocol/ui@3.26.0
  - @cowprotocol/widget-react@3.3.7

## [3.22.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.22.0...widget-configurator-v3.22.1) (2026-11-19)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.13.0
  - @cowprotocol/common-const@3.25.0
  - @cowprotocol/ui@3.25.0
  - @cowprotocol/analytics@3.20.1
  - @cowprotocol/common-hooks@3.22.1
  - @cowprotocol/common-utils@3.23.1

## [3.22.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.21.4...widget-configurator-v3.22.0) (2026-11-18)

### Minor Changes

- feat: update SDK versions with updated near token lists (#8660)

- feat(solana): support custom recipients (#8592)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/widget-lib@4.16.0
  - @cowprotocol/analytics@3.20.0
  - @cowprotocol/common-const@3.24.0
  - @cowprotocol/common-hooks@3.22.0
  - @cowprotocol/common-utils@3.23.0
  - @cowprotocol/events@4.19.0
  - @cowprotocol/types@4.16.0
  - @cowprotocol/ui@3.24.0
  - @cowprotocol/assets@2.12.0
  - @cowprotocol/widget-react@3.3.6

## [3.21.4](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.21.3...widget-configurator-v3.21.4) (2026-11-16)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.23.0
  - @cowprotocol/analytics@3.19.2
  - @cowprotocol/common-hooks@3.21.1
  - @cowprotocol/common-utils@3.22.4
  - @cowprotocol/ui@3.23.2

## [3.21.3](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.21.2...widget-configurator-v3.21.3) (2026-11-13)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/ui@3.23.1

## [3.21.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.21.1...widget-configurator-v3.21.2) (2026-11-13)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.11.0
  - @cowprotocol/common-const@3.22.0
  - @cowprotocol/common-hooks@3.21.0
  - @cowprotocol/ui@3.23.0
  - @cowprotocol/analytics@3.19.1
  - @cowprotocol/common-utils@3.22.3

## [3.21.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.21.0...widget-configurator-v3.21.1) (2026-11-13)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/analytics@3.19.0
  - @cowprotocol/assets@2.10.0
  - @cowprotocol/common-const@3.21.0
  - @cowprotocol/ui@3.22.0
  - @cowprotocol/common-hooks@3.20.1
  - @cowprotocol/common-utils@3.22.2

## [3.21.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.20.0...widget-configurator-v3.21.0) (2026-11-11)

### Minor Changes

- feat: take profit (#8460)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.20.0
  - @cowprotocol/analytics@3.18.0
  - @cowprotocol/common-const@3.20.0
  - @cowprotocol/types@4.15.1
  - @cowprotocol/widget-lib@4.15.0
  - @cowprotocol/ui@3.21.1
  - @cowprotocol/common-utils@3.22.1
  - @cowprotocol/events@4.18.1
  - @cowprotocol/widget-react@3.3.5

## [3.20.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.19.0...widget-configurator-v3.20.0) (2026-11-10)

### Minor Changes

- feat(networks): networks update (#8456)

- feat(solana): pass appData to quote (#8509)

### Patch Changes

- fix(solana): use SDK for quote costs breakdown (#8522)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.22.0
  - @cowprotocol/analytics@3.17.0
  - @cowprotocol/common-const@3.19.0
  - @cowprotocol/common-hooks@3.19.0
  - @cowprotocol/events@4.18.0
  - @cowprotocol/types@4.15.0
  - @cowprotocol/ui@3.21.0
  - @cowprotocol/widget-lib@4.14.0
  - @cowprotocol/assets@2.9.0
  - @cowprotocol/widget-react@3.3.4

## [3.19.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.18.2...widget-configurator-v3.19.0) (2026-11-05)

### Minor Changes

- feat: Wait & save widget toggle (#8473)

- feat(widget): hide eth flow classic banner with hideWrapBanner (#8461)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8452)

- Updated dependencies []:
  - @cowprotocol/assets@2.8.0
  - @cowprotocol/ui@3.20.0
  - @cowprotocol/widget-lib@4.13.0
  - @cowprotocol/common-hooks@3.18.0
  - @cowprotocol/analytics@3.16.4
  - @cowprotocol/common-const@3.18.0
  - @cowprotocol/common-utils@3.21.2
  - @cowprotocol/events@4.17.2
  - @cowprotocol/types@4.14.2
  - @cowprotocol/widget-react@3.3.3

## [3.18.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.18.1...widget-configurator-v3.18.2) (2026-11-02)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/ui@3.19.2

## [3.18.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.18.0...widget-configurator-v3.18.1) (2026-10-28)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.1
  - @cowprotocol/common-hooks@3.17.1
  - @cowprotocol/analytics@3.16.3
  - @cowprotocol/common-utils@3.21.1
  - @cowprotocol/ui@3.19.1

## [3.18.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.17.1...widget-configurator-v3.18.0) (2026-10-28)

### Minor Changes

- feat(widget): hide eth flow classic banner with hideWrapBanner

### Patch Changes

- fix(balances): stop sending ipfs token lists to the balances watcher (#8441)

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.0
  - @cowprotocol/widget-lib@4.12.0
  - @cowprotocol/common-utils@3.21.0
  - @cowprotocol/common-hooks@3.17.0
  - @cowprotocol/ui@3.19.0
  - @cowprotocol/analytics@3.16.2
  - @cowprotocol/widget-react@3.3.2

## [3.17.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.17.0...widget-configurator-v3.17.1) (2026-10-27)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8474)

- Updated dependencies []:
  - @cowprotocol/analytics@3.16.1
  - @cowprotocol/common-const@3.16.1
  - @cowprotocol/common-hooks@3.16.1
  - @cowprotocol/common-utils@3.20.1
  - @cowprotocol/events@4.17.1
  - @cowprotocol/types@4.14.1
  - @cowprotocol/ui@3.18.1
  - @cowprotocol/widget-lib@4.11.1
  - @cowprotocol/widget-react@3.3.1

## [3.17.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.16.0...widget-configurator-v3.17.0) (2026-10-21)

### Minor Changes

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat(solana): disable Solana in widget (#8372)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.0
  - @cowprotocol/analytics@3.16.0
  - @cowprotocol/common-hooks@3.16.0
  - @cowprotocol/common-utils@3.20.0
  - @cowprotocol/events@4.17.0
  - @cowprotocol/types@4.14.0
  - @cowprotocol/ui@3.18.0
  - @cowprotocol/widget-lib@4.11.0
  - @cowprotocol/widget-react@3.3.0

## [3.16.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.15.0...widget-configurator-v3.16.0) (2026-10-14)

### Minor Changes

- feat: bump sdk + support tokens 2022 (#8315)

- feat: use the new dialog/drawer for custom deadline and duration (#8165)

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat(solana): disable Solana in widget (#8372)

- feat: solana settlement 0.5 (#8345)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.15.0
  - @cowprotocol/analytics@3.15.0
  - @cowprotocol/common-hooks@3.15.0
  - @cowprotocol/common-utils@3.19.0
  - @cowprotocol/events@4.16.0
  - @cowprotocol/types@4.13.0
  - @cowprotocol/ui@3.17.0
  - @cowprotocol/widget-lib@4.10.0
  - @cowprotocol/widget-react@3.2.11

## [3.15.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.14.1...widget-configurator-v3.15.0) (2026-10-06)

### Minor Changes

- feat(solana): add sponsored orders (#8200)

- feat(solana): migration to v0.4 (#8188)

- feat(solana): use cow quote API and suggested slippage (#8195)

- feat: bump sdk + rename transaction -> partiallySignedTx (#8267)

### Patch Changes

- fix(solana): add solana native token icon (#8262)

- Updated dependencies []:
  - @cowprotocol/ui@3.16.0
  - @cowprotocol/common-const@3.14.0
  - @cowprotocol/analytics@3.14.0
  - @cowprotocol/common-hooks@3.14.0
  - @cowprotocol/common-utils@3.18.0
  - @cowprotocol/events@4.15.0
  - @cowprotocol/types@4.12.0
  - @cowprotocol/widget-lib@4.9.0
  - @cowprotocol/widget-react@3.2.10

## [3.14.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.14.0...widget-configurator-v3.14.1) (2026-09-29)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/ui@3.15.0
  - @cowprotocol/analytics@3.13.0
  - @cowprotocol/events@4.14.0
  - @cowprotocol/widget-lib@4.8.1
  - @cowprotocol/widget-react@3.2.9

## [3.14.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.13.2...widget-configurator-v3.14.0) (2026-09-23)

### Minor Changes

- feat: show twaps in explorer (#8129)

- feat(solana): apply user slippage from settings (#8164)

### Patch Changes

- fix(widget): remove integrator typeform links (#8170)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.17.0
  - @cowprotocol/ui@3.14.0
  - @cowprotocol/widget-lib@4.8.0
  - @cowprotocol/common-const@3.13.0
  - @cowprotocol/common-hooks@3.13.0
  - @cowprotocol/analytics@3.12.0
  - @cowprotocol/events@4.13.0
  - @cowprotocol/types@4.11.0
  - @cowprotocol/widget-react@3.2.8

## [3.13.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.13.1...widget-configurator-v3.13.2) (2026-09-15)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.16.0
  - @cowprotocol/common-const@3.12.0
  - @cowprotocol/common-hooks@3.12.0
  - @cowprotocol/analytics@3.11.2
  - @cowprotocol/ui@3.13.2

## [3.13.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.13.0...widget-configurator-v3.13.1) (2026-09-11)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.15.1
  - @cowprotocol/analytics@3.11.1
  - @cowprotocol/common-hooks@3.11.1
  - @cowprotocol/ui@3.13.1

## [3.13.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.12.1...widget-configurator-v3.13.0) (2026-09-09)

### Minor Changes

- feat: remove Feixen font from widget configurator (#8049)

- feat(solana): fetch quote from Jupiter (#8075)

### Patch Changes

- fix(solana): derive pda address from sdk from program id (#8103)

- Updated dependencies []:
  - @cowprotocol/assets@2.7.0
  - @cowprotocol/ui@3.13.0
  - @cowprotocol/analytics@3.11.0
  - @cowprotocol/common-const@3.11.0
  - @cowprotocol/common-hooks@3.11.0
  - @cowprotocol/common-utils@3.15.0
  - @cowprotocol/events@4.12.0
  - @cowprotocol/types@4.10.0
  - @cowprotocol/widget-lib@4.7.0
  - @cowprotocol/widget-react@3.2.7

## [3.12.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.12.0...widget-configurator-v3.12.1) (2026-09-07)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/ui@3.12.1

## [3.12.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.11.1...widget-configurator-v3.12.0) (2026-09-03)

### Minor Changes

- feat: CSS reset additions (button, input) (#8001)

- feat(sdk): bump to latest sdk packages (#8054)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.10.0
  - @cowprotocol/ui@3.12.0
  - @cowprotocol/common-const@3.10.0
  - @cowprotocol/analytics@3.10.0
  - @cowprotocol/common-utils@3.14.0
  - @cowprotocol/events@4.11.0
  - @cowprotocol/types@4.9.0
  - @cowprotocol/widget-lib@4.6.0
  - @cowprotocol/widget-react@3.2.6

## [3.11.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.11.0...widget-configurator-v3.11.1) (2026-08-12)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/ui@3.11.0
  - @cowprotocol/common-utils@3.13.0
  - @cowprotocol/assets@2.6.0
  - @cowprotocol/common-const@3.9.0
  - @cowprotocol/analytics@3.9.1
  - @cowprotocol/common-hooks@3.9.1

## [3.11.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.10.0...widget-configurator-v3.11.0) (2026-08-05)

### Minor Changes

- feat(balances): track delegations for Solana (#7903)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.8.0
  - @cowprotocol/analytics@3.9.0
  - @cowprotocol/common-hooks@3.9.0
  - @cowprotocol/common-utils@3.12.0
  - @cowprotocol/events@4.10.0
  - @cowprotocol/types@4.8.0
  - @cowprotocol/ui@3.10.0
  - @cowprotocol/widget-lib@4.5.0
  - @cowprotocol/widget-react@3.2.5

## [3.10.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.9.4...widget-configurator-v3.10.0) (2026-07-30)

### Minor Changes

- feat: measure bundle size changes (#7899)

### Patch Changes

- fix(ipfs): update ipfs flow/env vars to support turnstile (#7913)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.11.0
  - @cowprotocol/events@4.9.0
  - @cowprotocol/types@4.7.0
  - @cowprotocol/common-hooks@3.8.0
  - @cowprotocol/analytics@3.8.1
  - @cowprotocol/ui@3.9.5
  - @cowprotocol/widget-lib@4.4.4
  - @cowprotocol/widget-react@3.2.4
  - @cowprotocol/common-const@3.7.1

## [3.9.4](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.9.3...widget-configurator-v3.9.4) (2026-07-28)

### Patch Changes

- fix(bridge): fix bridge fee displaying (#7893)

- fix(widget-preview): revert widget preview to vercel (#7856)

- fix(bridging): update bungee cctp to cctp-v2 (#7155)

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.7.0
  - @cowprotocol/ui@3.9.4
  - @cowprotocol/types@4.6.0
  - @cowprotocol/analytics@3.8.0
  - @cowprotocol/common-const@3.7.0
  - @cowprotocol/common-utils@3.10.0
  - @cowprotocol/events@4.8.1
  - @cowprotocol/widget-lib@4.4.3
  - @cowprotocol/widget-react@3.2.3

## [3.9.3](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.9.2...widget-configurator-v3.9.3) (2026-07-22)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/analytics@3.7.0
  - @cowprotocol/common-utils@3.9.0
  - @cowprotocol/ui@3.9.3
  - @cowprotocol/common-hooks@3.6.1

## [3.9.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.9.1...widget-configurator-v3.9.2) (2026-07-17)

### Patch Changes

- fix: harden deferred HIGH frontend follow-ups (#7612)

- fix: widget configurator with safe (#7807)

- fix(widget-lib): harden disableWindowOpen sandbox (#7826)

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.6.0
  - @cowprotocol/common-utils@3.8.1
  - @cowprotocol/analytics@3.6.0
  - @cowprotocol/events@4.8.0
  - @cowprotocol/widget-lib@4.4.2
  - @cowprotocol/ui@3.9.2
  - @cowprotocol/widget-react@3.2.2

## [3.9.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.9.0...widget-configurator-v3.9.1) (2026-07-08)

### Patch Changes

- fix(widget): hide widget connector in standalone mode (#7764)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.8.0
  - @cowprotocol/common-const@3.6.0
  - @cowprotocol/widget-lib@4.4.1
  - @cowprotocol/analytics@3.5.3
  - @cowprotocol/common-hooks@3.5.1
  - @cowprotocol/ui@3.9.1
  - @cowprotocol/widget-react@3.2.1

## [3.9.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.8.1...widget-configurator-v3.9.0) (2026-06-25)

### Minor Changes

- feat(widget): control tokens switching (#7717)

- feat: Widget Configurator Revamp (#7604)

### Patch Changes

- fix(widget): fix connect wallet btn missing in dapp mode (#7747)

- fix(widget): add iframe loading retry logic (#7636)

- Updated dependencies []:
  - @cowprotocol/widget-lib@4.4.0
  - @cowprotocol/assets@2.5.0
  - @cowprotocol/common-hooks@3.5.0
  - @cowprotocol/common-utils@3.7.0
  - @cowprotocol/ui@3.9.0
  - @cowprotocol/widget-react@3.2.0
  - @cowprotocol/analytics@3.5.2

## [3.8.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.8.0...widget-configurator-v3.8.1) (2026-06-23)

### Patch Changes

- fix: fix near bridging (#7716)

- Updated dependencies []:
  - @cowprotocol/analytics@3.5.1
  - @cowprotocol/common-const@3.5.1
  - @cowprotocol/common-hooks@3.4.1
  - @cowprotocol/common-utils@3.6.1
  - @cowprotocol/events@4.7.1
  - @cowprotocol/types@4.5.1
  - @cowprotocol/widget-lib@4.3.1
  - @cowprotocol/widget-react@3.1.3

## [3.8.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.7.0...widget-configurator-v3.8.0) (2026-06-23)

### Minor Changes

- feat: adjust dApp configuration for Solana as supported chain id (#7525)

- feat(bridge): enable sell=buy feature (#7633)

- feat(trade): enrich widget hook event payload (#7570)

### Patch Changes

- fix(widget): enforce widget connection in dappMode (#7581)

- fix: BTC bridging (#7532)

- fix(explorer): solver info displaying (#7667)

- fix: add safe connector to widget-cfg explicitly (#7660)

- Updated dependencies []:
  - @cowprotocol/analytics@3.5.0
  - @cowprotocol/common-const@3.5.0
  - @cowprotocol/common-hooks@3.4.0
  - @cowprotocol/common-utils@3.6.0
  - @cowprotocol/events@4.7.0
  - @cowprotocol/types@4.5.0
  - @cowprotocol/widget-lib@4.3.0
  - @cowprotocol/widget-react@3.1.2

## [3.7.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.6.0...widget-configurator-v3.7.0) (2026-06-09)

### Minor Changes

- feat(trade): enrich widget hook event payload (#7570)

### Patch Changes

- fix(widget): enforce widget connection in dappMode (#7581)

- Updated dependencies []:
  - @cowprotocol/widget-lib@4.2.0
  - @cowprotocol/events@4.6.0
  - @cowprotocol/widget-react@3.1.1
  - @cowprotocol/analytics@3.4.1

## [3.6.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.5.1...widget-configurator-v3.6.0) (2026-06-08)

### Minor Changes

- feat: pin all versions and harden build (#7450)

- feat(captcha): integrate turnstile for quote requests (#7030)

- feat(wallet): enable coinbase wallet connection in standalone mode (#7475)

- feat: evm chains guards (#7552)

### Patch Changes

- fix: fix patch file and enforce pinning deps (#7569)

- Updated dependencies []:
  - @cowprotocol/analytics@3.4.0
  - @cowprotocol/assets@2.4.0
  - @cowprotocol/common-const@3.4.0
  - @cowprotocol/common-hooks@3.3.0
  - @cowprotocol/common-utils@3.5.0
  - @cowprotocol/types@4.4.0
  - @cowprotocol/events@4.5.0
  - @cowprotocol/widget-lib@4.1.0
  - @cowprotocol/widget-react@3.1.0

## [3.5.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.5.0...widget-configurator-v3.5.1) (2026-05-22)

### Patch Changes

- fix: patch estimated gas value to hex-encode (#7524)

- Updated dependencies []:
  - @cowprotocol/widget-lib@4.0.5
  - @cowprotocol/analytics@3.3.1
  - @cowprotocol/common-const@3.3.1
  - @cowprotocol/common-hooks@3.2.4
  - @cowprotocol/common-utils@3.4.1
  - @cowprotocol/events@4.4.1
  - @cowprotocol/types@4.3.2
  - @cowprotocol/widget-react@3.0.5

## 3.5.0

### Minor Changes

- feat: migrate from release-please to changesets (#7501)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.3.0
  - @cowprotocol/common-utils@3.4.0
  - @cowprotocol/analytics@3.3.0
  - @cowprotocol/events@4.4.0
  - @cowprotocol/widget-lib@4.0.4
  - @cowprotocol/common-hooks@3.2.3
  - @cowprotocol/widget-react@3.0.4

## [3.4.4](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.4.3...widget-configurator-v3.4.4) (2026-05-13)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 4.0.3
    - @cowprotocol/widget-react bumped to 3.0.3

## [3.4.3](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.4.2...widget-configurator-v3.4.3) (2026-05-12)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.2.2
    - @cowprotocol/assets bumped to 2.3.0
    - @cowprotocol/common-hooks bumped to 3.2.2
    - @cowprotocol/common-utils bumped to 3.3.2

## [3.4.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.4.1...widget-configurator-v3.4.2) (2026-04-30)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 4.0.2
    - @cowprotocol/widget-react bumped to 3.0.2

## [3.4.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.4.0...widget-configurator-v3.4.1) (2026-04-22)

### 🐛 Bug Fixes

- take protocol fee into account ([#7385](https://github.com/cowprotocol/cowswap/issues/7385)) ([53057f8](https://github.com/cowprotocol/cowswap/commit/53057f8becaa6cfe9182e2d726471794d03b5775))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.2.1
    - @cowprotocol/common-const bumped to 3.2.1
    - @cowprotocol/common-hooks bumped to 3.2.1
    - @cowprotocol/common-utils bumped to 3.3.1
    - @cowprotocol/events bumped to 4.3.1
    - @cowprotocol/types bumped to 4.3.1
    - @cowprotocol/widget-lib bumped to 4.0.1
    - @cowprotocol/widget-react bumped to 3.0.1

## [3.4.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.3.3...widget-configurator-v3.4.0) (2026-04-16)

### ✨ Features

- bring cow.fi back (sdk) ([#7359](https://github.com/cowprotocol/cowswap/issues/7359)) ([7c19aee](https://github.com/cowprotocol/cowswap/commit/7c19aee0e0ec06ce9e2b657d79323975a62f6bd7))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.2.0
    - @cowprotocol/common-const bumped to 3.2.0
    - @cowprotocol/common-hooks bumped to 3.2.0
    - @cowprotocol/common-utils bumped to 3.3.0
    - @cowprotocol/events bumped to 4.3.0
    - @cowprotocol/types bumped to 4.3.0
    - @cowprotocol/widget-lib bumped to 4.0.0
    - @cowprotocol/widget-react bumped to 3.0.0

## [3.3.3](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.3.2...widget-configurator-v3.3.3) (2026-04-15)

### 🐛 Bug Fixes

- revert back to cow.fi ([1043485](https://github.com/cowprotocol/cowswap/commit/10434853e5b29991ccf94eb15989ba76449caec3))
- revert back to cow.fi ([5192a14](https://github.com/cowprotocol/cowswap/commit/5192a14f90bc4f8863327d1afa07c97cec25a2d1))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.1.2
    - @cowprotocol/common-const bumped to 3.1.2
    - @cowprotocol/common-hooks bumped to 3.1.2
    - @cowprotocol/common-utils bumped to 3.2.1
    - @cowprotocol/widget-lib bumped to 3.1.1
    - @cowprotocol/widget-react bumped to 2.0.2

## [3.3.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.3.1...widget-configurator-v3.3.2) (2026-04-15)

### 🔧 Miscellaneous

- merge main and resolve conflicts ([ed8f113](https://github.com/cowprotocol/cowswap/commit/ed8f113fc11c20e7e0fb84f9282abefa0693f8ab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.1.1
    - @cowprotocol/common-const bumped to 3.1.1
    - @cowprotocol/common-hooks bumped to 3.1.1
    - @cowprotocol/common-utils bumped to 3.2.0
    - @cowprotocol/events bumped to 4.2.1
    - @cowprotocol/types bumped to 4.2.1
    - @cowprotocol/widget-lib bumped to 3.1.0
    - @cowprotocol/widget-react bumped to 2.0.1

## [3.3.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.3.0...widget-configurator-v3.3.1) (2026-04-15)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 3.0.0
    - @cowprotocol/widget-react bumped to 2.0.0

## [3.3.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.2.5...widget-configurator-v3.3.0) (2026-04-14)

### ✨ Features

- migrate to cow.finance ([#7330](https://github.com/cowprotocol/cowswap/issues/7330)) ([abedba1](https://github.com/cowprotocol/cowswap/commit/abedba1f1d466fae8858d08a62fff4135b7e4956))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.1.0
    - @cowprotocol/common-const bumped to 3.1.0
    - @cowprotocol/common-hooks bumped to 3.1.0
    - @cowprotocol/common-utils bumped to 3.1.0
    - @cowprotocol/events bumped to 4.2.0
    - @cowprotocol/types bumped to 4.2.0
    - @cowprotocol/widget-lib bumped to 2.3.0
    - @cowprotocol/widget-react bumped to 1.3.6

## [3.2.5](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.2.4...widget-configurator-v3.2.5) (2026-04-10)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 2.2.5
    - @cowprotocol/widget-react bumped to 1.3.5

## [3.2.4](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.2.3...widget-configurator-v3.2.4) (2026-04-08)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.5
    - @cowprotocol/assets bumped to 2.2.1
    - @cowprotocol/common-const bumped to 3.0.4
    - @cowprotocol/common-hooks bumped to 3.0.4
    - @cowprotocol/common-utils bumped to 3.0.4
    - @cowprotocol/events bumped to 4.1.2
    - @cowprotocol/types bumped to 4.1.2
    - @cowprotocol/widget-lib bumped to 2.2.4
    - @cowprotocol/widget-react bumped to 1.3.4

## [3.2.3](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.2.2...widget-configurator-v3.2.3) (2026-04-07)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 2.2.3
    - @cowprotocol/widget-react bumped to 1.3.3

## [3.2.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.2.1...widget-configurator-v3.2.2) (2026-04-07)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 2.2.2
    - @cowprotocol/widget-react bumped to 1.3.2

## [3.2.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.2.0...widget-configurator-v3.2.1) (2026-04-07)

### 🐛 Bug Fixes

- fix bridging for affiliates ([#7263](https://github.com/cowprotocol/cowswap/issues/7263)) ([26f1ea4](https://github.com/cowprotocol/cowswap/commit/26f1ea451aa07f6e2d8bcb9918b95771150fac3b))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.4
    - @cowprotocol/common-const bumped to 3.0.3
    - @cowprotocol/common-hooks bumped to 3.0.3
    - @cowprotocol/common-utils bumped to 3.0.3
    - @cowprotocol/events bumped to 4.1.1
    - @cowprotocol/types bumped to 4.1.1
    - @cowprotocol/widget-lib bumped to 2.2.1
    - @cowprotocol/widget-react bumped to 1.3.1

## [3.2.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.1.1...widget-configurator-v3.2.0) (2026-04-06)

### ✨ Features

- **widget:** add onReady callback to widget initialization ([#7255](https://github.com/cowprotocol/cowswap/issues/7255)) ([0279aac](https://github.com/cowprotocol/cowswap/commit/0279aacbbe610bbe0cfe66597bd04ebc89bab55c))
- **widget:** allow hiding post trading tips ([#7256](https://github.com/cowprotocol/cowswap/issues/7256)) ([b484ad1](https://github.com/cowprotocol/cowswap/commit/b484ad162fb0834556dd14fcb99fd0cadbfcfaa3))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 2.2.0
    - @cowprotocol/widget-react bumped to 1.3.0

## [3.1.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.1.0...widget-configurator-v3.1.1) (2026-04-03)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 2.1.1
    - @cowprotocol/widget-react bumped to 1.2.1

## [3.1.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.0.3...widget-configurator-v3.1.0) (2026-04-02)

### ✨ Features

- **tradeFormValidation:** add loading state for price impact and update validation logic ([681b1d7](https://github.com/cowprotocol/cowswap/commit/681b1d7e77a1fc7bc03063345f71a81169691c53))
- **tradeFormValidation:** add loading state for price impact and update validation logic ([3af7bf1](https://github.com/cowprotocol/cowswap/commit/3af7bf125aa404ac4bb30b21950eab3ee5b68067))
- **widget:** add options to disable trade based on price impact ([3af7bf1](https://github.com/cowprotocol/cowswap/commit/3af7bf125aa404ac4bb30b21950eab3ee5b68067))
- **widget:** control available tokens to select to sell or buy ([3af7bf1](https://github.com/cowprotocol/cowswap/commit/3af7bf125aa404ac4bb30b21950eab3ee5b68067))
- **widget:** control available tokens to select to sell or buy ([#7201](https://github.com/cowprotocol/cowswap/issues/7201)) ([7a74e24](https://github.com/cowprotocol/cowswap/commit/7a74e242deee18b47b36aaf5efefa0d4fb108973))
- **widget:** control trading with price impact ([3af7bf1](https://github.com/cowprotocol/cowswap/commit/3af7bf125aa404ac4bb30b21950eab3ee5b68067))
- **widget:** control trading with price impact [#7202](https://github.com/cowprotocol/cowswap/issues/7202) ([#7238](https://github.com/cowprotocol/cowswap/issues/7238)) ([3af7bf1](https://github.com/cowprotocol/cowswap/commit/3af7bf125aa404ac4bb30b21950eab3ee5b68067))
- **widget:** hook wallet interactions ([#7228](https://github.com/cowprotocol/cowswap/issues/7228)) ([681b1d7](https://github.com/cowprotocol/cowswap/commit/681b1d7e77a1fc7bc03063345f71a81169691c53))

### 🔧 Miscellaneous

- fix test ([3af7bf1](https://github.com/cowprotocol/cowswap/commit/3af7bf125aa404ac4bb30b21950eab3ee5b68067))
- run i18n extract ([3af7bf1](https://github.com/cowprotocol/cowswap/commit/3af7bf125aa404ac4bb30b21950eab3ee5b68067))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.3
    - @cowprotocol/events bumped to 4.1.0
    - @cowprotocol/widget-lib bumped to 2.1.0
    - @cowprotocol/widget-react bumped to 1.2.0

## [3.0.3](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.0.2...widget-configurator-v3.0.3) (2026-04-02)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/assets bumped to 2.2.0

## [3.0.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.0.1...widget-configurator-v3.0.2) (2026-03-19)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.2
    - @cowprotocol/common-const bumped to 3.0.2
    - @cowprotocol/common-hooks bumped to 3.0.2
    - @cowprotocol/events bumped to 4.0.2
    - @cowprotocol/types bumped to 4.1.0
    - @cowprotocol/widget-lib bumped to 2.0.2
    - @cowprotocol/widget-react bumped to 1.1.0

## [3.0.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v3.0.0...widget-configurator-v3.0.1) (2026-03-18)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.1
    - @cowprotocol/common-const bumped to 3.0.1
    - @cowprotocol/common-hooks bumped to 3.0.1
    - @cowprotocol/events bumped to 4.0.1
    - @cowprotocol/types bumped to 4.0.1
    - @cowprotocol/widget-lib bumped to 2.0.1
    - @cowprotocol/widget-react bumped to 1.0.11

## [3.0.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.3.0...widget-configurator-v3.0.0) (2026-03-11)

### ⚠ BREAKING CHANGES

- Remove support for Lens network ([#7128](https://github.com/cowprotocol/cowswap/issues/7128))

### ✨ Features

- remove support for Lens network ([#7128](https://github.com/cowprotocol/cowswap/issues/7128)) ([ffdd36d](https://github.com/cowprotocol/cowswap/commit/ffdd36db765eb1feb7fc675347de40b1e6df2bdd))

### 🔧 Miscellaneous

- **hotfix:** 2026-03-10 ([8c831f7](https://github.com/cowprotocol/cowswap/commit/8c831f70685c058f460d7a0fabbf2941163b9fba))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 3.0.0
    - @cowprotocol/common-const bumped to 3.0.0
    - @cowprotocol/common-hooks bumped to 3.0.0
    - @cowprotocol/events bumped to 4.0.0
    - @cowprotocol/types bumped to 4.0.0
    - @cowprotocol/widget-lib bumped to 2.0.0
    - @cowprotocol/widget-react bumped to 1.0.10

## [2.3.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.2.2...widget-configurator-v2.3.0) (2026-03-10)

### ✨ Features

- integrate non-evm sdk changes ([#7085](https://github.com/cowprotocol/cowswap/issues/7085)) ([674602e](https://github.com/cowprotocol/cowswap/commit/674602e19bd97197a98733da51cda186d256384e))

### 🐛 Bug Fixes

- use correct amounts to sign instead of afterSlippage ([#7022](https://github.com/cowprotocol/cowswap/issues/7022)) ([b1020c4](https://github.com/cowprotocol/cowswap/commit/b1020c44615b49c5f05f0a6dcf0d21b96b628846))

### 🔧 Miscellaneous

- **release:** 2026-03-04 ([5612b59](https://github.com/cowprotocol/cowswap/commit/5612b59d690f9081e62d9efc5ea80774428f0366))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.4.0
    - @cowprotocol/assets bumped to 2.1.0
    - @cowprotocol/common-const bumped to 2.4.0
    - @cowprotocol/common-hooks bumped to 2.4.0
    - @cowprotocol/events bumped to 3.4.0
    - @cowprotocol/types bumped to 3.4.0
    - @cowprotocol/widget-lib bumped to 1.3.0
    - @cowprotocol/widget-react bumped to 1.0.9

## [2.2.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.2.1...widget-configurator-v2.2.2) (2026-02-25)

### 🔧 Miscellaneous

- main -&gt; dev ([9c6611e](https://github.com/cowprotocol/cowswap/commit/9c6611e90a4b23e23f6aaadc513de3c6d7f3b562))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.3.2
    - @cowprotocol/common-const bumped to 2.3.2
    - @cowprotocol/common-hooks bumped to 2.3.2
    - @cowprotocol/events bumped to 3.3.2
    - @cowprotocol/types bumped to 3.3.2
    - @cowprotocol/widget-lib bumped to 1.2.2
    - @cowprotocol/widget-react bumped to 1.0.8

## [2.2.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.2.0...widget-configurator-v2.2.1) (2026-02-24)

### 🔧 Miscellaneous

- merge main into dev 23 02 ([#7062](https://github.com/cowprotocol/cowswap/issues/7062)) ([ac48c9c](https://github.com/cowprotocol/cowswap/commit/ac48c9c83284c6228ba71392edc1c1e0483b53ff))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.3.1
    - @cowprotocol/common-const bumped to 2.3.1
    - @cowprotocol/common-hooks bumped to 2.3.1
    - @cowprotocol/events bumped to 3.3.1
    - @cowprotocol/types bumped to 3.3.1
    - @cowprotocol/widget-lib bumped to 1.2.1
    - @cowprotocol/widget-react bumped to 1.0.7

## [2.2.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.1.5...widget-configurator-v2.2.0) (2026-02-20)

### ✨ Features

- **chains:** disable Lens and support deprecating networks ([#7028](https://github.com/cowprotocol/cowswap/issues/7028)) ([c12d6c2](https://github.com/cowprotocol/cowswap/commit/c12d6c21ad69258c587378add9da86d72ff755b2))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.3.0
    - @cowprotocol/common-const bumped to 2.3.0
    - @cowprotocol/common-hooks bumped to 2.3.0
    - @cowprotocol/events bumped to 3.3.0
    - @cowprotocol/types bumped to 3.3.0
    - @cowprotocol/widget-lib bumped to 1.2.0
    - @cowprotocol/widget-react bumped to 1.0.6

## [2.1.5](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.1.4...widget-configurator-v2.1.5) (2026-02-17)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.2.2
    - @cowprotocol/common-const bumped to 2.2.2
    - @cowprotocol/common-hooks bumped to 2.2.2

## [2.1.4](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.1.3...widget-configurator-v2.1.4) (2026-02-16)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.2.1
    - @cowprotocol/common-const bumped to 2.2.1
    - @cowprotocol/common-hooks bumped to 2.2.1

## [2.1.3](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.1.2...widget-configurator-v2.1.3) (2026-02-13)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.2.0
    - @cowprotocol/common-const bumped to 2.2.0
    - @cowprotocol/common-hooks bumped to 2.2.0
    - @cowprotocol/events bumped to 3.2.0
    - @cowprotocol/types bumped to 3.2.0
    - @cowprotocol/widget-lib bumped to 1.1.2
    - @cowprotocol/widget-react bumped to 1.0.5

## [2.1.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.1.1...widget-configurator-v2.1.2) (2026-02-10)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-lib bumped to 1.1.1
    - @cowprotocol/widget-react bumped to 1.0.4

## [2.1.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.1.0...widget-configurator-v2.1.1) (2026-02-09)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/widget-react bumped to 1.0.3

## [2.1.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.0.1...widget-configurator-v2.1.0) (2026-02-05)

### ✨ Features

- **trade:** upload appData to IPFS before signing ([#6922](https://github.com/cowprotocol/cowswap/issues/6922)) ([cb94104](https://github.com/cowprotocol/cowswap/commit/cb9410470c549bd5453a7933a0a224ba706ec2c2))

### 🔧 Miscellaneous

- update sdk ([a20814b](https://github.com/cowprotocol/cowswap/commit/a20814b7caf16f495cd0292d5f3469bc552e4d97))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.1.0
    - @cowprotocol/assets bumped to 2.0.1
    - @cowprotocol/common-const bumped to 2.1.0
    - @cowprotocol/common-hooks bumped to 2.1.0
    - @cowprotocol/events bumped to 3.1.0
    - @cowprotocol/types bumped to 3.1.0
    - @cowprotocol/widget-lib bumped to 1.1.0
    - @cowprotocol/widget-react bumped to 1.0.2

## [2.0.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v2.0.0...widget-configurator-v2.0.1) (2026-02-02)

### Bug Fixes

- **protocol-fee:** support decimals in protocol fee ([#6948](https://github.com/cowprotocol/cowswap/issues/6948)) ([a572bbe](https://github.com/cowprotocol/cowswap/commit/a572bbe2899b0a48b2c0891922442a4420f6c3ef))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.0.1
    - @cowprotocol/common-const bumped to 2.0.1
    - @cowprotocol/common-hooks bumped to 2.0.1
    - @cowprotocol/events bumped to 3.0.1
    - @cowprotocol/types bumped to 3.0.1
    - @cowprotocol/widget-lib bumped to 1.0.1
    - @cowprotocol/widget-react bumped to 1.0.1

## [2.0.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.17.1...widget-configurator-v2.0.0) (2026-01-28)

### ⚠ BREAKING CHANGES

- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847))

### Features

- add repo-wide AGENTS.md with app-specific overlays ([#6865](https://github.com/cowprotocol/cowswap/issues/6865)) ([a2a4239](https://github.com/cowprotocol/cowswap/commit/a2a4239b11691585396f1959475cbbcf535e2853))
- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847)) ([1c5d115](https://github.com/cowprotocol/cowswap/commit/1c5d11516d0ddb997b0ebbb4eee4adcb491204a4))

### Bug Fixes

- optimize bundle size ([#6775](https://github.com/cowprotocol/cowswap/issues/6775)) ([287a94e](https://github.com/cowprotocol/cowswap/commit/287a94e807b3672dbbd291768fb2ad80dbd288e5))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/analytics bumped to 2.0.0
    - @cowprotocol/assets bumped to 2.0.0
    - @cowprotocol/common-const bumped to 2.0.0
    - @cowprotocol/common-hooks bumped to 2.0.0
    - @cowprotocol/events bumped to 3.0.0
    - @cowprotocol/types bumped to 3.0.0
    - @cowprotocol/widget-lib bumped to 1.0.0
    - @cowprotocol/widget-react bumped to 1.0.0

## [1.17.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.17.0...widget-configurator-v1.17.1) (2025-12-19)

### Bug Fixes

- add user context on launch darkly initialization ([#6726](https://github.com/cowprotocol/cowswap/issues/6726)) ([fa02aa4](https://github.com/cowprotocol/cowswap/commit/fa02aa4cf7f951464049cb4f3a92544de457e760))

## [1.17.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.16.1...widget-configurator-v1.17.0) (2025-12-16)

### Features

- move from gh cdn to aws ([#6591](https://github.com/cowprotocol/cowswap/issues/6591)) ([79a1581](https://github.com/cowprotocol/cowswap/commit/79a158129c7e81a4ed9df2414e6ec835cdab25e9))

## [1.16.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.16.0...widget-configurator-v1.16.1) (2025-08-21)

### Bug Fixes

- **lens:** lens fee addresses ([#6167](https://github.com/cowprotocol/cowswap/issues/6167)) ([2027ee1](https://github.com/cowprotocol/cowswap/commit/2027ee18324f89342d45219908e3673a91dec972))

## [1.16.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.15.0...widget-configurator-v1.16.0) (2025-07-30)

### Features

- **bridge:** adjust snackbars for bridge orders ([#5977](https://github.com/cowprotocol/cowswap/issues/5977)) ([4d41d5b](https://github.com/cowprotocol/cowswap/commit/4d41d5baac8fd02481173e533110dc309adee8c3))

## [1.15.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.14.1...widget-configurator-v1.15.0) (2025-07-10)

### Features

- **trade:** slippage config for integrators ([#5906](https://github.com/cowprotocol/cowswap/issues/5906)) ([cbfa3b1](https://github.com/cowprotocol/cowswap/commit/cbfa3b142571df7bdf55919b8ae6df986017aeab))

## [1.14.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.14.0...widget-configurator-v1.14.1) (2025-06-27)

### Bug Fixes

- **partner-fee:** update fee address ([#5896](https://github.com/cowprotocol/cowswap/issues/5896)) ([fc40661](https://github.com/cowprotocol/cowswap/commit/fc406616261ed1c77c6ee663ab9cc5e2f671232f))

## [1.14.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.13.2...widget-configurator-v1.14.0) (2025-06-18)

### Features

- **new-networks:** add support to `Avalanche` and `Polygon` networks ([#5715](https://github.com/cowprotocol/cowswap/issues/5715)) ([e3e8a8d](https://github.com/cowprotocol/cowswap/commit/e3e8a8d6b94569a5dda7a425d1a79f0b4f6d5200))

### Bug Fixes

- make order progress bar UI more stable ([#5834](https://github.com/cowprotocol/cowswap/issues/5834)) ([80cebd1](https://github.com/cowprotocol/cowswap/commit/80cebd1104a0a2e30e12ce8a4b3d62c212559cec))
- **widget:** do not request wallet capabilities for wallet-connect ([#5823](https://github.com/cowprotocol/cowswap/issues/5823)) ([49f22ad](https://github.com/cowprotocol/cowswap/commit/49f22ade0da4ffe95aaa11a6265cd4eeaf339e08))

## [1.13.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.13.1...widget-configurator-v1.13.2) (2025-05-19)

### Bug Fixes

- **dev-deps-update:** bump the dev-deps group with 76 updates ([#5663](https://github.com/cowprotocol/cowswap/issues/5663)) ([552b349](https://github.com/cowprotocol/cowswap/commit/552b349f53762a01ccf008e9a2083248424cbafa))

## [1.13.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.13.0...widget-configurator-v1.13.1) (2025-03-20)

### Bug Fixes

- **wallets:** disable coinbase in widget mobile ([#5516](https://github.com/cowprotocol/cowswap/issues/5516)) ([7233573](https://github.com/cowprotocol/cowswap/commit/7233573925c164de35017a3c48fc2af00d6106d2))

## [1.13.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.12.0...widget-configurator-v1.13.0) (2025-02-25)

### Features

- **analytics:** migrate to GTM-based analytics ([#5360](https://github.com/cowprotocol/cowswap/issues/5360)) ([f404d02](https://github.com/cowprotocol/cowswap/commit/f404d0280d9d1d86cc249d70852a5c0ec9827475))

## [1.12.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.11.0...widget-configurator-v1.12.0) (2025-02-05)

### Features

- remove mock ([#5265](https://github.com/cowprotocol/cowswap/issues/5265)) ([a5ce229](https://github.com/cowprotocol/cowswap/commit/a5ce22972d4704d5d2ed110388eb77f0dfd35ecf))

## [1.11.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.10.1...widget-configurator-v1.11.0) (2025-01-09)

### Features

- **token-lists:** remove outdated token lists ([#5233](https://github.com/cowprotocol/cowswap/issues/5233)) ([6f73dfc](https://github.com/cowprotocol/cowswap/commit/6f73dfc1c604393f4c4a54fe207893b698bba4a8))

## [1.10.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.10.0...widget-configurator-v1.10.1) (2024-12-18)

### Bug Fixes

- remove Kleros token list because it's too big ([#5217](https://github.com/cowprotocol/cowswap/issues/5217)) ([745e17f](https://github.com/cowprotocol/cowswap/commit/745e17f1515024f67c162091a42f3fd2864f894e))

## [1.10.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.9.0...widget-configurator-v1.10.0) (2024-12-03)

### Features

- **base:** add base chain support ([#5044](https://github.com/cowprotocol/cowswap/issues/5044)) ([4cf0c91](https://github.com/cowprotocol/cowswap/commit/4cf0c91a300d6fcdc026364e74c45e5b2f729f2b))
- **widget:** add maxHeight parameter for the widget ([#5127](https://github.com/cowprotocol/cowswap/issues/5127)) ([db8b509](https://github.com/cowprotocol/cowswap/commit/db8b509d2d46d1ef5e52a18347d20bbebe96dbbd))

## [1.9.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.8.0...widget-configurator-v1.9.0) (2024-10-29)

### Features

- setup vampire attack widget ([#4950](https://github.com/cowprotocol/cowswap/issues/4950)) ([99c4c42](https://github.com/cowprotocol/cowswap/commit/99c4c42aec60a734a37926935be5dca6cd4cf11c))

## [1.8.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.7.2...widget-configurator-v1.8.0) (2024-10-18)

### Features

- **widget:** deadline widget param ([#4991](https://github.com/cowprotocol/cowswap/issues/4991)) ([ce3b5b8](https://github.com/cowprotocol/cowswap/commit/ce3b5b8adb5cc95a5ca3097d5cf2d45b249748c2))
- **widget:** hide bridge info ([#4992](https://github.com/cowprotocol/cowswap/issues/4992)) ([9842afd](https://github.com/cowprotocol/cowswap/commit/9842afdb887497d235a01538663488b0b8852bb5))
- **widget:** hide orders table ([#4993](https://github.com/cowprotocol/cowswap/issues/4993)) ([681fb20](https://github.com/cowprotocol/cowswap/commit/681fb20dab0b4155d50ad7f32c7a48cb95e084a3))

## [1.7.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.7.1...widget-configurator-v1.7.2) (2024-10-08)

### Bug Fixes

- **widget-configurator:** update mainnet default partner fee recipient ([#4949](https://github.com/cowprotocol/cowswap/issues/4949)) ([173a0b3](https://github.com/cowprotocol/cowswap/commit/173a0b3c5e40e6e1679eaf052890b2395112b78b))

## [1.7.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.7.0...widget-configurator-v1.7.1) (2024-10-07)

### Bug Fixes

- **widget-configurator:** use different default partner fee address per chain ([#4942](https://github.com/cowprotocol/cowswap/issues/4942)) ([f282b94](https://github.com/cowprotocol/cowswap/commit/f282b948d011022c563e4c6189af8da86f020754))

## [1.7.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.6.0...widget-configurator-v1.7.0) (2024-09-30)

### Features

- **hooks-store:** support iframe hook-dapps ([#4885](https://github.com/cowprotocol/cowswap/issues/4885)) ([5116f29](https://github.com/cowprotocol/cowswap/commit/5116f296a0e4866d0a51a806b7abe55e809d26e9))

## [1.6.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.5.1...widget-configurator-v1.6.0) (2024-08-27)

### Features

- **progress-bar-v2:** replace progress bar with v2 ([#4033](https://github.com/cowprotocol/cowswap/issues/4033)) ([e199bff](https://github.com/cowprotocol/cowswap/commit/e199bff492ad3f91df23be34a829ebe1f246444a))

## [1.5.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.5.0...widget-configurator-v1.5.1) (2024-08-14)

### Bug Fixes

- replace gateway.ipfs.io with ipfs.io ([#4788](https://github.com/cowprotocol/cowswap/issues/4788)) ([df1235b](https://github.com/cowprotocol/cowswap/commit/df1235b20ab9a888e085d1d90a9e5ab73da54d13))

## [1.5.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.4.0...widget-configurator-v1.5.0) (2024-07-18)

### Features

- refactor and untangle analytics ([#4718](https://github.com/cowprotocol/cowswap/issues/4718)) ([ee396eb](https://github.com/cowprotocol/cowswap/commit/ee396eb1c4ef9a786810ed20b20020b4cb986460))

## [1.4.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.3.2...widget-configurator-v1.4.0) (2024-07-12)

### Features

- update favicon icons and manifest ([#4689](https://github.com/cowprotocol/cowswap/issues/4689)) ([549bcc0](https://github.com/cowprotocol/cowswap/commit/549bcc0dea929efdb6adbffa956dac013a73c679))

## [1.3.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.3.1...widget-configurator-v1.3.2) (2024-06-24)

### Bug Fixes

- **widget:** don't crash on dev env ([#4570](https://github.com/cowprotocol/cowswap/issues/4570)) ([8cdd833](https://github.com/cowprotocol/cowswap/commit/8cdd833f020ec9cbe1ff558fd57748260078d402))

## [1.3.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.3.0...widget-configurator-v1.3.1) (2024-06-12)

### Bug Fixes

- deploy widget using release please ([#4544](https://github.com/cowprotocol/cowswap/issues/4544)) ([e3e8372](https://github.com/cowprotocol/cowswap/commit/e3e83726a059eecb4f7d513bbdc34e60406d5558))

## [1.3.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.2.1...widget-configurator-v1.3.0) (2024-05-29)

### Features

- **arbitrum:** add arbitrum_one ([#4407](https://github.com/cowprotocol/cowswap/issues/4407)) ([166e33f](https://github.com/cowprotocol/cowswap/commit/166e33f3c494972738b154cf844584dd78e12c7d))

## [1.2.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.2.0...widget-configurator-v1.2.1) (2024-05-22)

### Bug Fixes

- **widget-cfg:** don't request network switching with standalone mode ([#4463](https://github.com/cowprotocol/cowswap/issues/4463)) ([41ef4cc](https://github.com/cowprotocol/cowswap/commit/41ef4cc83358c17742fb3e5472e1aa8dc19d475d))

## [1.2.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.1.0...widget-configurator-v1.2.0) (2024-05-02)

### Features

- **widget-cfg:** update web3modal ([#4272](https://github.com/cowprotocol/cowswap/issues/4272)) ([badb43b](https://github.com/cowprotocol/cowswap/commit/badb43bda3e4d361c381c55ab3d373c7cced3f2c))

### Bug Fixes

- **widget:** fix modals displaying ([#4308](https://github.com/cowprotocol/cowswap/issues/4308)) ([2750b2f](https://github.com/cowprotocol/cowswap/commit/2750b2fd6c848ced889cef2d3ce16bf59f77afcb))

## [1.1.0](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.0.2...widget-configurator-v1.1.0) (2024-04-11)

### Features

- make widget to use all space ([#4197](https://github.com/cowprotocol/cowswap/issues/4197)) ([3ab6cb9](https://github.com/cowprotocol/cowswap/commit/3ab6cb98f03e571670031248af9419f301bbdaf8))
- **widget:** customize images ([#4159](https://github.com/cowprotocol/cowswap/issues/4159)) ([0b14b2b](https://github.com/cowprotocol/cowswap/commit/0b14b2b19279a1688f75dc4f2954b8c267e57c40))
- **widget:** option to disable sounds ([#4172](https://github.com/cowprotocol/cowswap/issues/4172)) ([a1d330d](https://github.com/cowprotocol/cowswap/commit/a1d330d46620d3724bb97fb03a07e9080966c1e4))
- **widget:** option to hide safe banner ([#4175](https://github.com/cowprotocol/cowswap/issues/4175)) ([84108f4](https://github.com/cowprotocol/cowswap/commit/84108f4362333f8638d8da7c4ad4849d9f5a796c))
- **widget:** use custom sounds in widget ([#4162](https://github.com/cowprotocol/cowswap/issues/4162)) ([0dfd679](https://github.com/cowprotocol/cowswap/commit/0dfd67946a1ed383a5ffeeadee3044e45bd92eb0))
- **widget:** use custom tokens as virtual list ([#4164](https://github.com/cowprotocol/cowswap/issues/4164)) ([8424a33](https://github.com/cowprotocol/cowswap/commit/8424a337f2ea2fd21cc3cb664d2f91facace00fb))
- **widget:** use theme colors from URL ([#4188](https://github.com/cowprotocol/cowswap/issues/4188)) ([1623b37](https://github.com/cowprotocol/cowswap/commit/1623b37a1b50499473cf82a7aa0dd8f73f63a415))

### Bug Fixes

- do not accept negative numbers for fee ([#4218](https://github.com/cowprotocol/cowswap/issues/4218)) ([1c70d13](https://github.com/cowprotocol/cowswap/commit/1c70d1349d4b656127bbae571795dda629f7fdf9))
- **widget-cfg:** hardcode partner fee recipient address ([#4195](https://github.com/cowprotocol/cowswap/issues/4195)) ([d4ad993](https://github.com/cowprotocol/cowswap/commit/d4ad993c39c28e99ec36f326faac56fab6643ad6))
- **widget:** send trade params to widget integrator ([#4196](https://github.com/cowprotocol/cowswap/issues/4196)) ([0036a6b](https://github.com/cowprotocol/cowswap/commit/0036a6b3cd8ac8015a4271ea3477232d1a4e180d))

## [1.0.2](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.0.1...widget-configurator-v1.0.2) (2024-04-03)

### Bug Fixes

- **widget:** update widget code snippets ([#4144](https://github.com/cowprotocol/cowswap/issues/4144)) ([4734af2](https://github.com/cowprotocol/cowswap/commit/4734af27d089112478439604fd66d1968db59021))

## [1.0.1](https://github.com/cowprotocol/cowswap/compare/widget-configurator-v1.0.0...widget-configurator-v1.0.1) (2024-04-02)

### Bug Fixes

- **widget:** update snippets corresponding to the code ([#4136](https://github.com/cowprotocol/cowswap/issues/4136)) ([a7e400e](https://github.com/cowprotocol/cowswap/commit/a7e400e5d9b4fa639854743785eb837b045bfecc))

## 1.0.0 (2024-03-29)

### Features

- add configuration option to disable Toasts ([3177f08](https://github.com/cowprotocol/cowswap/commit/3177f089e162ec5515c1bcebe6c4a4d9d7987cde))
- add dapp mode to widget ([#3912](https://github.com/cowprotocol/cowswap/issues/3912)) ([d963d23](https://github.com/cowprotocol/cowswap/commit/d963d23a9b5f3f10049dfa091f181fddb40707ea))
- add option to define the base URL for the widget ([#3991](https://github.com/cowprotocol/cowswap/issues/3991)) ([6b70572](https://github.com/cowprotocol/cowswap/commit/6b7057239c137b6b80f8277fdda7d8b06a5b2ed0))
- **events:** fire on-chain transactions events ([#4045](https://github.com/cowprotocol/cowswap/issues/4045)) ([362b937](https://github.com/cowprotocol/cowswap/commit/362b9371e8d0ad09ea5501e5a58608c28eb5cf43))
- Introduce partner fee ([#3913](https://github.com/cowprotocol/cowswap/issues/3913)) ([dbae7ed](https://github.com/cowprotocol/cowswap/commit/dbae7ed38b690b538d9fbd50e13d04bb199e3437))
- **partner-fee:** validate, display and sign order with partner fee ([#3941](https://github.com/cowprotocol/cowswap/issues/3941)) ([036f5d7](https://github.com/cowprotocol/cowswap/commit/036f5d7a06eb9d461101b28d917cc8eba3ec4fc2))
- remove goerli ([#3735](https://github.com/cowprotocol/cowswap/issues/3735)) ([2eaae50](https://github.com/cowprotocol/cowswap/commit/2eaae5063f1623d03328e4c2a0fb49c7799ff0a3))
- **token-lists:** limit token lists by 5000 tokens ([#3881](https://github.com/cowprotocol/cowswap/issues/3881)) ([d8a5816](https://github.com/cowprotocol/cowswap/commit/d8a581652fcca40fc8ec2f63e904855b616951c6))
- update docs/learn.cow.fi URLs ([#3611](https://github.com/cowprotocol/cowswap/issues/3611)) ([af0ff6b](https://github.com/cowprotocol/cowswap/commit/af0ff6b71de422e43aab987287f780d26a17ac73))
- **widget:** custom token lists in widget ([#3390](https://github.com/cowprotocol/cowswap/issues/3390)) ([7eabe06](https://github.com/cowprotocol/cowswap/commit/7eabe06d043703718d742809791eda555dff5058))
- **widget:** emit toast for posting orders ([#3837](https://github.com/cowprotocol/cowswap/issues/3837)) ([44749fc](https://github.com/cowprotocol/cowswap/commit/44749fc19a392bba0055c856b6990e354729f31a))
- **widget:** handle toast events in widget ([#4023](https://github.com/cowprotocol/cowswap/issues/4023)) ([4e6cd6e](https://github.com/cowprotocol/cowswap/commit/4e6cd6e76eb735f4e7ea78073cb88c5490c6198e))
- **widget:** implement all listeners and fix types ([#3817](https://github.com/cowprotocol/cowswap/issues/3817)) ([11a7226](https://github.com/cowprotocol/cowswap/commit/11a7226a5d3811139e784fe668ee2eebf2167a38))
- **widget:** let the host app be the one connecting ([#3846](https://github.com/cowprotocol/cowswap/issues/3846)) ([05a3321](https://github.com/cowprotocol/cowswap/commit/05a3321ede220e7c07dc41df2f2f706028fc4afb))
- **widget:** misc to address issues and comments ([#3827](https://github.com/cowprotocol/cowswap/issues/3827)) ([ef83a5a](https://github.com/cowprotocol/cowswap/commit/ef83a5ad520d072ebf4f2cccde5fcfd0c1d88cd2))
- **widget:** optimise widget updates ([#3822](https://github.com/cowprotocol/cowswap/issues/3822)) ([d1a1e7d](https://github.com/cowprotocol/cowswap/commit/d1a1e7d05a1fed94dece9afbbc65f43af1a4f748))

### Bug Fixes

- broken build ([#3844](https://github.com/cowprotocol/cowswap/issues/3844)) ([fe8fe9d](https://github.com/cowprotocol/cowswap/commit/fe8fe9d71e4e74f3388ed4ebec7be180f2961f94))
- don't load a big list by default ([77cf892](https://github.com/cowprotocol/cowswap/commit/77cf892f4a3b2e761f0371cdd498b56abbedf774))
- don't load a big list by default ([#3874](https://github.com/cowprotocol/cowswap/issues/3874)) ([301d476](https://github.com/cowprotocol/cowswap/commit/301d4763582a576c629169db825b73f377a74330))
- fix build ([828d661](https://github.com/cowprotocol/cowswap/commit/828d66166359d264788c48d1745a1a8124f50053))
- **widget:** simplify token lists config ([#3652](https://github.com/cowprotocol/cowswap/issues/3652)) ([08aacdb](https://github.com/cowprotocol/cowswap/commit/08aacdb09602f48408cfe132bb9e5440fd774063))
- **widget:** widget displaying and expanded colors panel ([#3854](https://github.com/cowprotocol/cowswap/issues/3854)) ([025d223](https://github.com/cowprotocol/cowswap/commit/025d2238fd06e14d2bd471f73f02379e86ff94c1))
- **widget:** widget displaying and expanded colors panel ([#3854](https://github.com/cowprotocol/cowswap/issues/3854)) ([eed09c8](https://github.com/cowprotocol/cowswap/commit/eed09c81f941c5d5e11cc9daed92aaf0faa0922e))
