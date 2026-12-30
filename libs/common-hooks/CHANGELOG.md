# Changelog

## [4.2.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v4.2.0...common-hooks-v4.2.1) (2026-12-25)

### Patch Changes

- fix(glamsterdam): update account proxy gas estimation (#8859)

- fix(rwa): show cancelling and scheduled order statuses, drop stale cancellation errors (#8850)

- Updated dependencies []:
  - @cowprotocol/common-const@4.3.0
  - @cowprotocol/common-utils@4.2.0
  - @cowprotocol/types@5.1.3

## [4.2.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v4.1.1...common-hooks-v4.2.0) (2026-12-21)

### Minor Changes

- feat: add DCA selector to advanced orders (#8813)

### Patch Changes

- fix: replace local getOrderByUids with SDK version (#8815)

- fix: sdk upgrade - bungee read only, orderbook api returning always LIMIT (#8831)

- Updated dependencies []:
  - @cowprotocol/common-const@4.2.1
  - @cowprotocol/common-utils@4.1.2
  - @cowprotocol/types@5.1.2

## [4.1.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v4.1.0...common-hooks-v4.1.1) (2026-12-15)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@4.2.0
  - @cowprotocol/common-utils@4.1.1
  - @cowprotocol/types@5.1.1

## [4.1.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v4.0.0...common-hooks-v4.1.0) (2026-12-10)

### Minor Changes

- feat: bump sdk to latest (#8787)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@4.1.0
  - @cowprotocol/common-utils@4.1.0
  - @cowprotocol/types@5.1.0

## [4.0.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.23.1...common-hooks-v4.0.0) (2026-12-08)

### Major Changes

- feat(chains)!: remove Linea (#8753)

### Minor Changes

- feat: add Robinhood to RWA chains (#8741)

- feat(widget): add Solana support for standalone (#8680)

- feat(solana): name the quote an on-chain order came from (#8719)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@4.0.0
  - @cowprotocol/common-utils@4.0.0
  - @cowprotocol/types@5.0.0

## [3.23.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.23.0...common-hooks-v3.23.1) (2026-12-01)

### Patch Changes

- fix(sdk): bump sdk to latest (#8733)

- Updated dependencies []:
  - @cowprotocol/common-const@3.26.1
  - @cowprotocol/common-utils@3.24.1
  - @cowprotocol/types@4.16.1

## [3.23.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.22.2...common-hooks-v3.23.0) (2026-11-30)

### Minor Changes

- feat: use milk glass animation/countdown for Wait & Save too (#8667)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.24.0

## [3.22.2](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.22.1...common-hooks-v3.22.2) (2026-11-25)

### Patch Changes

- fix(cow-fi): server-render pages by isolating UTM useSearchParams (#8548)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.23.2
  - @cowprotocol/common-const@3.26.0

## [3.22.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.22.0...common-hooks-v3.22.1) (2026-11-19)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.25.0
  - @cowprotocol/common-utils@3.23.1

## [3.22.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.21.1...common-hooks-v3.22.0) (2026-11-18)

### Minor Changes

- feat: update SDK versions with updated near token lists (#8660)

- feat(graffiti): collaborative graffiti wall (consolidated) (#8560)

- feat(solana): support custom recipients (#8592)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.24.0
  - @cowprotocol/common-utils@3.23.0
  - @cowprotocol/types@4.16.0

## [3.21.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.21.0...common-hooks-v3.21.1) (2026-11-16)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.23.0
  - @cowprotocol/common-utils@3.22.4

## [3.21.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.20.1...common-hooks-v3.21.0) (2026-11-13)

### Minor Changes

- feat(graffiti): collaborative graffiti wall (consolidated) (#8560)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.22.0
  - @cowprotocol/common-utils@3.22.3

## [3.20.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.20.0...common-hooks-v3.20.1) (2026-11-13)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.21.0
  - @cowprotocol/common-utils@3.22.2

## [3.20.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.19.0...common-hooks-v3.20.0) (2026-11-11)

### Minor Changes

- feat(solana): add an isSolanaPublicLaunched flag that lifts the alpha restrictions (#8556)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.20.0
  - @cowprotocol/types@4.15.1
  - @cowprotocol/common-utils@3.22.1

## [3.19.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.18.0...common-hooks-v3.19.0) (2026-11-10)

### Minor Changes

- feat(networks): networks update (#8456)

- feat(solana): pass appData to quote (#8509)

### Patch Changes

- fix(solana): use SDK for quote costs breakdown (#8522)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.22.0
  - @cowprotocol/common-const@3.19.0
  - @cowprotocol/types@4.15.0

## [3.18.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.17.1...common-hooks-v3.18.0) (2026-11-05)

### Minor Changes

- feat: add isAlphaNetworksOptionVisible flag (#8477)

### Patch Changes

- fix(performance): wake countdowns once per displayed second (#8448)

- fix(solana): show quote costs and the price before them (#8452)

- Updated dependencies []:
  - @cowprotocol/common-const@3.18.0
  - @cowprotocol/common-utils@3.21.2
  - @cowprotocol/types@4.14.2

## [3.17.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.17.0...common-hooks-v3.17.1) (2026-10-28)

### Patch Changes

- fix(solana): gate appData integration behind isSolanaAppDataEnabled (#8493)

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.1
  - @cowprotocol/common-utils@3.21.1

## [3.17.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.16.1...common-hooks-v3.17.0) (2026-10-28)

### Minor Changes

- feat: wait for cows alpha (#8393)

- feat: add isAlphaNetworksOptionVisible flag (#8477)

- feat: simple price chart (#8305)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.0
  - @cowprotocol/common-utils@3.21.0

## [3.16.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.16.0...common-hooks-v3.16.1) (2026-10-27)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8474)

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.1
  - @cowprotocol/common-utils@3.20.1
  - @cowprotocol/types@4.14.1

## [3.16.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.15.0...common-hooks-v3.16.0) (2026-10-21)

### Minor Changes

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat(solana): disable Solana in widget (#8372)

- feat: wait for cows + compact approval form changes (#8376)

- feat: add FF to disable ata creation instruction (#8422)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.0
  - @cowprotocol/common-utils@3.20.0
  - @cowprotocol/types@4.14.0

## [3.15.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.14.0...common-hooks-v3.15.0) (2026-10-14)

### Minor Changes

- feat: bump sdk + support tokens 2022 (#8315)

- feat(solana): add setting to toggle alpha chains (#8364)

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat(solana): disable Solana in widget (#8372)

- feat: solana settlement 0.5 (#8345)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.15.0
  - @cowprotocol/common-utils@3.19.0
  - @cowprotocol/types@4.13.0

## [3.14.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.13.0...common-hooks-v3.14.0) (2026-10-06)

### Minor Changes

- feat(solana): add sponsored orders (#8200)

- feat(solana): migration to v0.4 (#8188)

- feat(solana): use cow quote API and suggested slippage (#8195)

- feat: bump sdk + rename transaction -> partiallySignedTx (#8267)

### Patch Changes

- fix(solana): add solana native token icon (#8262)

- Updated dependencies []:
  - @cowprotocol/common-const@3.14.0
  - @cowprotocol/common-utils@3.18.0
  - @cowprotocol/types@4.12.0

## [3.13.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.12.0...common-hooks-v3.13.0) (2026-09-23)

### Minor Changes

- feat(sol): support sol orders in explorer (#8149)

- feat: show twaps in explorer (#8129)

- feat(solana): apply user slippage from settings (#8164)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.17.0
  - @cowprotocol/common-const@3.13.0
  - @cowprotocol/types@4.11.0

## [3.12.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.11.1...common-hooks-v3.12.0) (2026-09-15)

### Minor Changes

- feat(solana): bind feature flag from LD (#8117)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.16.0
  - @cowprotocol/common-const@3.12.0

## [3.11.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.11.0...common-hooks-v3.11.1) (2026-09-11)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.15.1

## [3.11.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.10.0...common-hooks-v3.11.0) (2026-09-09)

### Minor Changes

- feat(solana): fetch quote from Jupiter (#8075)

### Patch Changes

- fix(solana): derive pda address from sdk from program id (#8103)

- Updated dependencies []:
  - @cowprotocol/common-const@3.11.0
  - @cowprotocol/common-utils@3.15.0
  - @cowprotocol/types@4.10.0

## [3.10.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.9.1...common-hooks-v3.10.0) (2026-09-03)

### Minor Changes

- feat: add Dialog and surfaces improvements (#8010)

- feat(e2e): test selectors and e2e mocks (#8036)

- feat(sdk): bump to latest sdk packages (#8054)

- feat: implement remaining Figma designs for multi-step tracker (#7989)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.10.0
  - @cowprotocol/common-utils@3.14.0
  - @cowprotocol/types@4.9.0

## [3.9.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.9.0...common-hooks-v3.9.1) (2026-08-12)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.13.0
  - @cowprotocol/common-const@3.9.0

## [3.9.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.8.0...common-hooks-v3.9.0) (2026-08-05)

### Minor Changes

- feat(balances): track delegations for Solana (#7903)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.8.0
  - @cowprotocol/common-utils@3.12.0
  - @cowprotocol/types@4.8.0

## [3.8.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.7.0...common-hooks-v3.8.0) (2026-07-30)

### Minor Changes

- feat(balances): add hook to make token lists steady to prevent many requests to bw (#7887)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.11.0
  - @cowprotocol/types@4.7.0
  - @cowprotocol/common-const@3.7.1

## [3.7.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.6.1...common-hooks-v3.7.0) (2026-07-28)

### Minor Changes

- feat: add TWAP EOA proxy to Account Proxy page (#7866)

### Patch Changes

- fix(bridge): fix bridge fee displaying (#7893)

- fix(bridging): update bungee cctp to cctp-v2 (#7155)

- Updated dependencies []:
  - @cowprotocol/types@4.6.0
  - @cowprotocol/common-const@3.7.0
  - @cowprotocol/common-utils@3.10.0

## [3.6.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.6.0...common-hooks-v3.6.1) (2026-07-22)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.9.0

## [3.6.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.5.1...common-hooks-v3.6.0) (2026-07-17)

### Minor Changes

- feat(bw): disconnect session when user idle (#7833)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.8.1

## [3.5.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.5.0...common-hooks-v3.5.1) (2026-07-08)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.8.0
  - @cowprotocol/common-const@3.6.0

## [3.5.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.4.1...common-hooks-v3.5.0) (2026-06-25)

### Minor Changes

- feat: Widget Configurator Revamp (#7604)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.7.0

## [3.4.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.4.0...common-hooks-v3.4.1) (2026-06-23)

### Patch Changes

- fix: fix near bridging (#7716)

- Updated dependencies []:
  - @cowprotocol/common-const@3.5.1
  - @cowprotocol/common-utils@3.6.1
  - @cowprotocol/types@4.5.1

## [3.4.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.3.0...common-hooks-v3.4.0) (2026-06-23)

### Minor Changes

- feat: adjust dApp configuration for Solana as supported chain id (#7525)

- feat(bridge): enable sell=buy feature (#7633)

### Patch Changes

- fix: BTC bridging (#7532)

- fix(explorer): solver info displaying (#7667)

- Updated dependencies []:
  - @cowprotocol/common-const@3.5.0
  - @cowprotocol/common-utils@3.6.0
  - @cowprotocol/types@4.5.0

## [3.3.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.2.4...common-hooks-v3.3.0) (2026-06-08)

### Minor Changes

- feat: pin all versions and harden build (#7450)

- feat(captcha): integrate turnstile for quote requests (#7030)

- feat(affiliate): trader activity table (#7164)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.4.0
  - @cowprotocol/common-utils@3.5.0
  - @cowprotocol/types@4.4.0

## [3.2.4](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.2.3...common-hooks-v3.2.4) (2026-05-22)

### Patch Changes

- fix: patch estimated gas value to hex-encode (#7524)

- Updated dependencies []:
  - @cowprotocol/common-const@3.3.1
  - @cowprotocol/common-utils@3.4.1
  - @cowprotocol/types@4.3.2

## 3.2.3

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.3.0
  - @cowprotocol/common-utils@3.4.0

## [3.2.2](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.2.1...common-hooks-v3.2.2) (2026-05-12)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-utils bumped to 3.3.2

## [3.2.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.2.0...common-hooks-v3.2.1) (2026-04-22)

### 🐛 Bug Fixes

- take protocol fee into account ([#7385](https://github.com/cowprotocol/cowswap/issues/7385)) ([53057f8](https://github.com/cowprotocol/cowswap/commit/53057f8becaa6cfe9182e2d726471794d03b5775))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.2.1
    - @cowprotocol/common-utils bumped to 3.3.1
    - @cowprotocol/types bumped to 4.3.1

## [3.2.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.1.2...common-hooks-v3.2.0) (2026-04-16)

### ✨ Features

- bring cow.fi back (sdk) ([#7359](https://github.com/cowprotocol/cowswap/issues/7359)) ([7c19aee](https://github.com/cowprotocol/cowswap/commit/7c19aee0e0ec06ce9e2b657d79323975a62f6bd7))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.2.0
    - @cowprotocol/common-utils bumped to 3.3.0
    - @cowprotocol/types bumped to 4.3.0

## [3.1.2](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.1.1...common-hooks-v3.1.2) (2026-04-15)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.1.2
    - @cowprotocol/common-utils bumped to 3.2.1

## [3.1.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.1.0...common-hooks-v3.1.1) (2026-04-15)

### 🔧 Miscellaneous

- merge main and resolve conflicts ([ed8f113](https://github.com/cowprotocol/cowswap/commit/ed8f113fc11c20e7e0fb84f9282abefa0693f8ab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.1.1
    - @cowprotocol/common-utils bumped to 3.2.0
    - @cowprotocol/types bumped to 4.2.1

## [3.1.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.0.4...common-hooks-v3.1.0) (2026-04-14)

### ✨ Features

- migrate to cow.finance ([#7330](https://github.com/cowprotocol/cowswap/issues/7330)) ([abedba1](https://github.com/cowprotocol/cowswap/commit/abedba1f1d466fae8858d08a62fff4135b7e4956))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.1.0
    - @cowprotocol/common-utils bumped to 3.1.0
    - @cowprotocol/types bumped to 4.2.0

## [3.0.4](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.0.3...common-hooks-v3.0.4) (2026-04-08)

### 🔧 Miscellaneous

- merge main into dev 2026 04 07 ([59427c8](https://github.com/cowprotocol/cowswap/commit/59427c8b8153f29370889a48aa64d4300d3261f4))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.4
    - @cowprotocol/common-utils bumped to 3.0.4
    - @cowprotocol/types bumped to 4.1.2

## [3.0.3](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.0.2...common-hooks-v3.0.3) (2026-04-07)

### 🐛 Bug Fixes

- fix bridging for affiliates ([#7263](https://github.com/cowprotocol/cowswap/issues/7263)) ([26f1ea4](https://github.com/cowprotocol/cowswap/commit/26f1ea451aa07f6e2d8bcb9918b95771150fac3b))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.3
    - @cowprotocol/common-utils bumped to 3.0.3
    - @cowprotocol/types bumped to 4.1.1

## [3.0.2](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.0.1...common-hooks-v3.0.2) (2026-03-19)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.2
    - @cowprotocol/common-utils bumped to 3.0.2
    - @cowprotocol/types bumped to 4.1.0

## [3.0.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v3.0.0...common-hooks-v3.0.1) (2026-03-18)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.1
    - @cowprotocol/common-utils bumped to 3.0.1
    - @cowprotocol/types bumped to 4.0.1

## [3.0.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.4.0...common-hooks-v3.0.0) (2026-03-11)

### ⚠ BREAKING CHANGES

- Remove support for Lens network ([#7128](https://github.com/cowprotocol/cowswap/issues/7128))

### ✨ Features

- remove support for Lens network ([#7128](https://github.com/cowprotocol/cowswap/issues/7128)) ([ffdd36d](https://github.com/cowprotocol/cowswap/commit/ffdd36db765eb1feb7fc675347de40b1e6df2bdd))

### 🔧 Miscellaneous

- **hotfix:** 2026-03-10 ([8c831f7](https://github.com/cowprotocol/cowswap/commit/8c831f70685c058f460d7a0fabbf2941163b9fba))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.0
    - @cowprotocol/common-utils bumped to 3.0.0
    - @cowprotocol/types bumped to 4.0.0

## [2.4.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.3.2...common-hooks-v2.4.0) (2026-03-10)

### ✨ Features

- integrate non-evm sdk changes ([#7085](https://github.com/cowprotocol/cowswap/issues/7085)) ([674602e](https://github.com/cowprotocol/cowswap/commit/674602e19bd97197a98733da51cda186d256384e))

### 🐛 Bug Fixes

- use correct amounts to sign instead of afterSlippage ([#7022](https://github.com/cowprotocol/cowswap/issues/7022)) ([b1020c4](https://github.com/cowprotocol/cowswap/commit/b1020c44615b49c5f05f0a6dcf0d21b96b628846))

### 🔧 Miscellaneous

- **release:** 2026-03-04 ([5612b59](https://github.com/cowprotocol/cowswap/commit/5612b59d690f9081e62d9efc5ea80774428f0366))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.4.0
    - @cowprotocol/common-utils bumped to 2.4.0
    - @cowprotocol/types bumped to 3.4.0

## [2.3.2](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.3.1...common-hooks-v2.3.2) (2026-02-25)

### 🔧 Miscellaneous

- main -&gt; dev ([9c6611e](https://github.com/cowprotocol/cowswap/commit/9c6611e90a4b23e23f6aaadc513de3c6d7f3b562))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.3.2
    - @cowprotocol/common-utils bumped to 2.3.2
    - @cowprotocol/types bumped to 3.3.2

## [2.3.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.3.0...common-hooks-v2.3.1) (2026-02-24)

### 🔧 Miscellaneous

- merge main into dev 23 02 ([#7062](https://github.com/cowprotocol/cowswap/issues/7062)) ([ac48c9c](https://github.com/cowprotocol/cowswap/commit/ac48c9c83284c6228ba71392edc1c1e0483b53ff))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.3.1
    - @cowprotocol/common-utils bumped to 2.3.1
    - @cowprotocol/types bumped to 3.3.1

## [2.3.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.2.2...common-hooks-v2.3.0) (2026-02-20)

### ✨ Features

- **chains:** disable Lens and support deprecating networks ([#7028](https://github.com/cowprotocol/cowswap/issues/7028)) ([c12d6c2](https://github.com/cowprotocol/cowswap/commit/c12d6c21ad69258c587378add9da86d72ff755b2))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.3.0
    - @cowprotocol/common-utils bumped to 2.3.0
    - @cowprotocol/types bumped to 3.3.0

## [2.2.2](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.2.1...common-hooks-v2.2.2) (2026-02-17)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.2.2
    - @cowprotocol/common-utils bumped to 2.2.2

## [2.2.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.2.0...common-hooks-v2.2.1) (2026-02-16)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.2.1
    - @cowprotocol/common-utils bumped to 2.2.1

## [2.2.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.1.0...common-hooks-v2.2.0) (2026-02-13)

### ✨ Features

- add scroll to network selector when needed ([#6962](https://github.com/cowprotocol/cowswap/issues/6962)) ([9688722](https://github.com/cowprotocol/cowswap/commit/968872287030f604fc3ce5b6c11758a98f3334ed))
- replace toLowerCase on getAddressKey ([#6866](https://github.com/cowprotocol/cowswap/issues/6866)) ([a41b23c](https://github.com/cowprotocol/cowswap/commit/a41b23c4384cdbcde9534abcdde37441121381e7))

### 🔧 Miscellaneous

- Refactor incorrect use of components called as functions plus some other code smells ([#6940](https://github.com/cowprotocol/cowswap/issues/6940)) ([553c5f3](https://github.com/cowprotocol/cowswap/commit/553c5f3d557d5eecfeb317b3bdb1899f2b7c1275))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.2.0
    - @cowprotocol/common-utils bumped to 2.2.0
    - @cowprotocol/types bumped to 3.2.0

## [2.1.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.0.1...common-hooks-v2.1.0) (2026-02-05)

### ✨ Features

- **trade:** upload appData to IPFS before signing ([#6922](https://github.com/cowprotocol/cowswap/issues/6922)) ([cb94104](https://github.com/cowprotocol/cowswap/commit/cb9410470c549bd5453a7933a0a224ba706ec2c2))

### 🔧 Miscellaneous

- update sdk ([a20814b](https://github.com/cowprotocol/cowswap/commit/a20814b7caf16f495cd0292d5f3469bc552e4d97))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.1.0
    - @cowprotocol/common-utils bumped to 2.1.0
    - @cowprotocol/types bumped to 3.1.0

## [2.0.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v2.0.0...common-hooks-v2.0.1) (2026-02-02)

### Bug Fixes

- **protocol-fee:** support decimals in protocol fee ([#6948](https://github.com/cowprotocol/cowswap/issues/6948)) ([a572bbe](https://github.com/cowprotocol/cowswap/commit/a572bbe2899b0a48b2c0891922442a4420f6c3ef))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.0.1
    - @cowprotocol/common-utils bumped to 2.0.1
    - @cowprotocol/types bumped to 3.0.1

## [2.0.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.14.0...common-hooks-v2.0.0) (2026-01-28)

### ⚠ BREAKING CHANGES

- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847))

### Features

- **limit:** load more orders button [#6853](https://github.com/cowprotocol/cowswap/issues/6853) ([b647396](https://github.com/cowprotocol/cowswap/commit/b647396c09f00b878ae06d0b0932c40512c0cba1))
- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847)) ([1c5d115](https://github.com/cowprotocol/cowswap/commit/1c5d11516d0ddb997b0ebbb4eee4adcb491204a4))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.0.0
    - @cowprotocol/common-utils bumped to 2.0.0
    - @cowprotocol/types bumped to 3.0.0

## [1.14.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.13.0...common-hooks-v1.14.0) (2026-01-09)

### Features

- default partial approvals setting to true and the form to full-approval ([#6791](https://github.com/cowprotocol/cowswap/issues/6791)) ([db3ce9a](https://github.com/cowprotocol/cowswap/commit/db3ce9a746f690017f3a19943d8fcf39a33b3488))

## [1.13.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.12.0...common-hooks-v1.13.0) (2025-11-24)

### Features

- **internationalization:** add internationalization to CoW Swap ([#6198](https://github.com/cowprotocol/cowswap/issues/6198)) ([bec1e54](https://github.com/cowprotocol/cowswap/commit/bec1e54643d9b20a8b6517eae188993e364fed90))

## [1.12.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.11.1...common-hooks-v1.12.0) (2025-11-10)

### Features

- **new-chains:** add q4 chains ([#6404](https://github.com/cowprotocol/cowswap/issues/6404)) ([ba4edb0](https://github.com/cowprotocol/cowswap/commit/ba4edb0fdc7b4c700dfeae9023da330d74a9faea))

## [1.11.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.11.0...common-hooks-v1.11.1) (2025-11-05)

### Bug Fixes

- **approve:** hide "may block" banner when not partial approve ([#6410](https://github.com/cowprotocol/cowswap/issues/6410)) ([479f61b](https://github.com/cowprotocol/cowswap/commit/479f61b7d21b9656caff38d043d9fa540dd83f93))

## [1.11.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.10.2...common-hooks-v1.11.0) (2025-10-23)

### Features

- add additional step for approval modal + token amount + double click fix ([#6355](https://github.com/cowprotocol/cowswap/issues/6355)) ([7016731](https://github.com/cowprotocol/cowswap/commit/7016731bff3ddac7603803623cdb258563e10ca1))
- add cow speech bubble component for hiring announcement ([#6343](https://github.com/cowprotocol/cowswap/issues/6343)) ([8a1f372](https://github.com/cowprotocol/cowswap/commit/8a1f3723baaaa2a436af9fd4af34278ef3b9a534))
- **notifications:** show trade alerts popover ([#6208](https://github.com/cowprotocol/cowswap/issues/6208)) ([d97c801](https://github.com/cowprotocol/cowswap/commit/d97c801ab43dd6ec208326ba80e145471a53a16d))

## [1.10.2](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.10.1...common-hooks-v1.10.2) (2025-10-14)

### Bug Fixes

- optimize quote API requests ([#6285](https://github.com/cowprotocol/cowswap/issues/6285)) ([04d9448](https://github.com/cowprotocol/cowswap/commit/04d9448b5f4767283d576f84cd095dc7d7ce65b6))

## [1.10.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.10.0...common-hooks-v1.10.1) (2025-10-02)

### Bug Fixes

- remove feature flags ([#6314](https://github.com/cowprotocol/cowswap/issues/6314)) ([5af6323](https://github.com/cowprotocol/cowswap/commit/5af632364742d5d8064d016d019763262d2a9de4))

## [1.10.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.9.1...common-hooks-v1.10.0) (2025-08-21)

### Features

- **account-proxy:** support all versions of proxy ([#6105](https://github.com/cowprotocol/cowswap/issues/6105)) ([5bcae43](https://github.com/cowprotocol/cowswap/commit/5bcae43625a14933abc4e7a4f40e02b568997118))
- **new-networks:** lens and bnb ([#5992](https://github.com/cowprotocol/cowswap/issues/5992)) ([19ac060](https://github.com/cowprotocol/cowswap/commit/19ac060f94088e7a1f6a2a891ef11d2c1ded4525))

## [1.9.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.9.0...common-hooks-v1.9.1) (2025-07-03)

### Bug Fixes

- **bridge:** enable bridging only in Swap ([#5837](https://github.com/cowprotocol/cowswap/issues/5837)) ([6d77019](https://github.com/cowprotocol/cowswap/commit/6d77019043d43a0a3dbde8b4baddfd9b7b5a8a39))

## [1.9.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.8.2...common-hooks-v1.9.0) (2025-06-18)

### Features

- **new-networks:** add support to `Avalanche` and `Polygon` networks ([#5715](https://github.com/cowprotocol/cowswap/issues/5715)) ([e3e8a8d](https://github.com/cowprotocol/cowswap/commit/e3e8a8d6b94569a5dda7a425d1a79f0b4f6d5200))

## [1.8.2](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.8.1...common-hooks-v1.8.2) (2025-05-19)

### Bug Fixes

- **dev-deps-update:** bump the dev-deps group with 76 updates ([#5663](https://github.com/cowprotocol/cowswap/issues/5663)) ([552b349](https://github.com/cowprotocol/cowswap/commit/552b349f53762a01ccf008e9a2083248424cbafa))

## [1.8.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.8.0...common-hooks-v1.8.1) (2025-04-25)

### Bug Fixes

- **deps-update:** bump react-router-dom from 6.24.0 to 7.5.1 ([#5618](https://github.com/cowprotocol/cowswap/issues/5618)) ([2470bfa](https://github.com/cowprotocol/cowswap/commit/2470bfaf7ec0629223ea4dd5b42f090dd58a45df))

## [1.8.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.7.0...common-hooks-v1.8.0) (2025-03-27)

### Features

- **bridge:** disable bridging sc wallets ([#5536](https://github.com/cowprotocol/cowswap/issues/5536)) ([98372ec](https://github.com/cowprotocol/cowswap/commit/98372ec6b5d2fd8b4f97147197154ae3830497d8))
- move inside a popup "copy address" and "view details" ([#5532](https://github.com/cowprotocol/cowswap/issues/5532)) ([c060193](https://github.com/cowprotocol/cowswap/commit/c060193028b716b7ba062d55dbc5cac67a170031))

## [1.7.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.6.1...common-hooks-v1.7.0) (2025-02-25)

### Features

- **analytics:** migrate to GTM-based analytics ([#5360](https://github.com/cowprotocol/cowswap/issues/5360)) ([f404d02](https://github.com/cowprotocol/cowswap/commit/f404d0280d9d1d86cc249d70852a5c0ec9827475))

## [1.6.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.6.0...common-hooks-v1.6.1) (2025-01-09)

### Bug Fixes

- **feature-flags:** remove isBaseEnabled feature flag ([#5234](https://github.com/cowprotocol/cowswap/issues/5234)) ([1626a04](https://github.com/cowprotocol/cowswap/commit/1626a04e2c0b530c2efae842776ba5af6014a1da))

## [1.6.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.5.0...common-hooks-v1.6.0) (2024-12-11)

### Features

- **cow-fi:** upgrade project structure to /app ([#5167](https://github.com/cowprotocol/cowswap/issues/5167)) ([ed152f7](https://github.com/cowprotocol/cowswap/commit/ed152f7ac0fa62ab2c0b9c93035a551c3b8cb4b6))

## [1.5.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.4.0...common-hooks-v1.5.0) (2024-12-03)

### Features

- **base:** add base chain support ([#5044](https://github.com/cowprotocol/cowswap/issues/5044)) ([4cf0c91](https://github.com/cowprotocol/cowswap/commit/4cf0c91a300d6fcdc026364e74c45e5b2f729f2b))

## [1.4.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.3.0...common-hooks-v1.4.0) (2024-09-30)

### Features

- **cow-hooks:** add claim airdrop hook app ([#4897](https://github.com/cowprotocol/cowswap/issues/4897)) ([cab2407](https://github.com/cowprotocol/cowswap/commit/cab240778128dfbdd29f0873062a39b23695d577))

## [1.3.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.2.0...common-hooks-v1.3.0) (2024-06-24)

### Features

- **rebranding:** merge 📦 Big Package "Re-branding" 📦 ([#4543](https://github.com/cowprotocol/cowswap/issues/4543)) ([ce9ab43](https://github.com/cowprotocol/cowswap/commit/ce9ab4317f304c86e3e1ec37825379e427099518))
- theme unification and cleaning ([#4580](https://github.com/cowprotocol/cowswap/issues/4580)) ([c1538b1](https://github.com/cowprotocol/cowswap/commit/c1538b16d9c890c95d73ea92ffb93b2065233d90))

## [1.2.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.1.0...common-hooks-v1.2.0) (2024-06-06)

### Features

- use bff proxies ([#4491](https://github.com/cowprotocol/cowswap/issues/4491)) ([cb9586b](https://github.com/cowprotocol/cowswap/commit/cb9586bbb4f78498a39b2b01c6bb1e4255dd0c46))

## [1.1.0](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.0.1...common-hooks-v1.1.0) (2024-05-29)

### Features

- **arbitrum:** add arbitrum_one ([#4407](https://github.com/cowprotocol/cowswap/issues/4407)) ([166e33f](https://github.com/cowprotocol/cowswap/commit/166e33f3c494972738b154cf844584dd78e12c7d))

## [1.0.1](https://github.com/cowprotocol/cowswap/compare/common-hooks-v1.0.0...common-hooks-v1.0.1) (2024-04-23)

### Bug Fixes

- **swap:** display order button in the widget top ([#4297](https://github.com/cowprotocol/cowswap/issues/4297)) ([16d1def](https://github.com/cowprotocol/cowswap/commit/16d1def3fbb1a3bb803cf2e1978dcd96668f8bc9))

## 1.0.0 (2024-03-29)

### Features

- **trade:** update trade confirm modal design ([#3750](https://github.com/cowprotocol/cowswap/issues/3750)) ([43660e4](https://github.com/cowprotocol/cowswap/commit/43660e4eed07f855562d7250c9d0d359591add59))

### Bug Fixes

- **explorer:** use feature flag to show charts and tokens table ([#4068](https://github.com/cowprotocol/cowswap/issues/4068)) ([9bff945](https://github.com/cowprotocol/cowswap/commit/9bff945c0f891aa5d6527a51c509b9f0802741d5))
