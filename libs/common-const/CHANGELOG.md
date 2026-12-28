# Changelog

## [4.3.0](https://github.com/cowprotocol/cowswap/compare/common-const-v4.2.1...common-const-v4.3.0) (2026-12-25)

### Minor Changes

- feat(solana): charge the widget partner fee on Solana (#8816)

### Patch Changes

- fix(glamsterdam): update account proxy gas estimation (#8859)

- Updated dependencies []:
  - @cowprotocol/currency@2.2.2
  - @cowprotocol/types@5.1.3

## [4.2.1](https://github.com/cowprotocol/cowswap/compare/common-const-v4.2.0...common-const-v4.2.1) (2026-12-21)

### Patch Changes

- fix: replace local getOrderByUids with SDK version (#8815)

- fix: sdk upgrade - bungee read only, orderbook api returning always LIMIT (#8831)

- Updated dependencies []:
  - @cowprotocol/currency@2.2.1
  - @cowprotocol/types@5.1.2

## [4.2.0](https://github.com/cowprotocol/cowswap/compare/common-const-v4.1.0...common-const-v4.2.0) (2026-12-15)

### Minor Changes

- feat(rwa): align Stocks branding with CoW Swap

- feat: extend wait n save valid to by 30 seconds (#8772)

- feat(widget): allow rpc urls to be configured in the widget while on dapp mode (#8771)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/currency@2.2.0
  - @cowprotocol/types@5.1.1

## [4.1.0](https://github.com/cowprotocol/cowswap/compare/common-const-v4.0.0...common-const-v4.1.0) (2026-12-10)

### Minor Changes

- feat: bump sdk to latest (#8787)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/currency@2.1.0
  - @cowprotocol/types@5.1.0

## [4.0.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.26.1...common-const-v4.0.0) (2026-12-08)

### Major Changes

- feat(chains)!: remove Linea (#8753)

### Minor Changes

- feat: make the deadline at least 15 minutes when wait and save is on for eth flow (#8755)

- feat(solana): name the quote an on-chain order came from (#8719)

- feat: Get next canonical batch time from backend API (#8670)

### Patch Changes

- fix(rwa): keep the trade side and token on refresh; fall back for broken token logos (#8724)

- Updated dependencies []:
  - @cowprotocol/currency@2.0.0
  - @cowprotocol/types@5.0.0

## [3.26.1](https://github.com/cowprotocol/cowswap/compare/common-const-v3.26.0...common-const-v3.26.1) (2026-12-01)

### Patch Changes

- fix(sdk): bump sdk to latest (#8733)

- Updated dependencies []:
  - @cowprotocol/currency@1.11.1
  - @cowprotocol/types@4.16.1

## [3.26.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.25.0...common-const-v3.26.0) (2026-11-25)

### Minor Changes

- feat(theme): add Vice sunset theme behind a feature flag (#8678)

### Patch Changes

- fix(rwa): apply geo restrictions to all RWA tokens via BFF (#8636)

## [3.25.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.24.0...common-const-v3.25.0) (2026-11-19)

### Minor Changes

- feat(theme): cherry pick #8678 (vice theme)

## [3.24.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.23.0...common-const-v3.24.0) (2026-11-18)

### Minor Changes

- feat: update SDK versions with updated near token lists (#8660)

- feat(cow-fi): add CoW Protocol on Solana landing page (#8470)

- feat(cow-fi): gate GTM on cookie consent (#8606)

- feat(graffiti): collaborative graffiti wall (consolidated) (#8560)

- feat(solana): support custom recipients (#8592)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/currency@1.11.0
  - @cowprotocol/types@4.16.0

## [3.23.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.22.0...common-const-v3.23.0) (2026-11-16)

### Minor Changes

- feat: show Solana second in the network selector (#8652)

## [3.22.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.21.0...common-const-v3.22.0) (2026-11-13)

### Minor Changes

- feat(graffiti): collaborative graffiti wall (consolidated) (#8560)

## [3.21.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.20.0...common-const-v3.21.0) (2026-11-13)

### Minor Changes

- feat(cow-fi): gate GTM on cookie consent

- feat(cow-fi): add CoW Protocol on Solana landing page (#8470)

## [3.20.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.19.0...common-const-v3.20.0) (2026-11-11)

### Minor Changes

- feat(rwa): google analytics (#8542)

### Patch Changes

- fix(tokens): use Solana volume ranks in the selector (#8523)

- Updated dependencies []:
  - @cowprotocol/types@4.15.1

## [3.19.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.18.0...common-const-v3.19.0) (2026-11-10)

### Minor Changes

- feat(networks): networks update (#8456)

- feat(rwa): standardize header and footer with CoW product links (#8516)

- feat(solana): pass appData to quote (#8509)

- feat(rwa): apply production design (#8503)

### Patch Changes

- fix(solana): use SDK for quote costs breakdown (#8522)

- fix(tokens): use Solana volume ranks in the selector (#8523)

- Updated dependencies []:
  - @cowprotocol/currency@1.10.0
  - @cowprotocol/types@4.15.0

## [3.18.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.17.1...common-const-v3.18.0) (2026-11-05)

### Minor Changes

- feat(solana): integrate appData api (#8467)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8452)

- Updated dependencies []:
  - @cowprotocol/currency@1.9.2
  - @cowprotocol/types@4.14.2

## [3.17.1](https://github.com/cowprotocol/cowswap/compare/common-const-v3.17.0...common-const-v3.17.1) (2026-10-28)

### Patch Changes

- fix(solana): gate appData integration behind isSolanaAppDataEnabled (#8493)

## [3.17.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.16.1...common-const-v3.17.0) (2026-10-28)

### Minor Changes

- feat(solana): integrate appData api (#8467)

- feat(rwa): serve RWA under /rwa in CoW Swap and share wallet connection (#8432)

- feat: wait for cows alpha (#8393)

## [3.16.1](https://github.com/cowprotocol/cowswap/compare/common-const-v3.16.0...common-const-v3.16.1) (2026-10-27)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8474)

- Updated dependencies []:
  - @cowprotocol/currency@1.9.1
  - @cowprotocol/types@4.14.1

## [3.16.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.15.0...common-const-v3.16.0) (2026-10-21)

### Minor Changes

- feat(rwa): display asset quotes (#8281)

- feat(solana): use own RPC node in Reown with fallback (#8373)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/currency@1.9.0
  - @cowprotocol/types@4.14.0

## [3.15.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.14.0...common-const-v3.15.0) (2026-10-14)

### Minor Changes

- feat(solana): use different token list for rwa + renaming sol lists (#8340)

- feat: bump sdk + support tokens 2022 (#8315)

- feat: add trade limits and alpha label (#8331)

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat: solana settlement 0.5 (#8345)

### Patch Changes

- fix(account-proxy): set page title on account proxy pages (#8310)

- Updated dependencies []:
  - @cowprotocol/currency@1.8.0
  - @cowprotocol/types@4.13.0

## [3.14.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.13.0...common-const-v3.14.0) (2026-10-06)

### Minor Changes

- feat(solana): support limit orders (#8208)

- feat(explorer): solana orders history (#8163)

- feat(solana): add sponsored orders (#8200)

- feat(solana): migration to v0.4 (#8188)

- feat(solana): use cow quote API and suggested slippage (#8195)

- feat: bump sdk + rename transaction -> partiallySignedTx (#8267)

### Patch Changes

- fix(solana): add solana native token icon (#8262)

- fix: add USDS as favorite to ethereum (#8214)

- Updated dependencies []:
  - @cowprotocol/currency@1.7.0
  - @cowprotocol/types@4.12.0

## [3.13.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.12.0...common-const-v3.13.0) (2026-09-23)

### Minor Changes

- feat(sol): support sol orders in explorer (#8149)

- feat: show twaps in explorer (#8129)

- feat(solana): apply user slippage from settings (#8164)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/currency@1.6.0
  - @cowprotocol/types@4.11.0

## [3.12.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.11.0...common-const-v3.12.0) (2026-09-15)

### Minor Changes

- feat(solana): bind feature flag from LD (#8117)

## [3.11.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.10.0...common-const-v3.11.0) (2026-09-09)

### Minor Changes

- feat(solana): fetch quote from Jupiter (#8075)

### Patch Changes

- fix(solana): derive pda address from sdk from program id (#8103)

- fix(default-tokens): update Gnosis USDC to USDC.e (#8072)

- Updated dependencies []:
  - @cowprotocol/currency@1.5.0
  - @cowprotocol/types@4.10.0

## [3.10.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.9.0...common-const-v3.10.0) (2026-09-03)

### Minor Changes

- feat(e2e): test selectors and e2e mocks (#8036)

- feat(sdk): bump to latest sdk packages (#8054)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/currency@1.4.0
  - @cowprotocol/types@4.9.0

## [3.9.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.8.0...common-const-v3.9.0) (2026-08-12)

### Minor Changes

- feat: twap for EOAs order history (#7880)

## [3.8.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.7.1...common-const-v3.8.0) (2026-08-05)

### Minor Changes

- feat(balances): track delegations for Solana (#7903)

### Patch Changes

- fix: update EURe and GBPe on Gnosis (#7954)

- fix(internationalization): clear stale translations and add pt-br and fr-fr (#7943)

- Updated dependencies []:
  - @cowprotocol/currency@1.3.0
  - @cowprotocol/types@4.8.0

## [3.7.1](https://github.com/cowprotocol/cowswap/compare/common-const-v3.7.0...common-const-v3.7.1) (2026-07-30)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.7.0

## [3.7.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.6.0...common-const-v3.7.0) (2026-07-28)

### Minor Changes

- feat(solana): switch between EVM/non-EVM chains (#7848)

- feat(solana): load token balances (#7850)

### Patch Changes

- fix(bridge): fix bridge fee displaying (#7893)

- fix(bridging): update bungee cctp to cctp-v2 (#7155)

- Updated dependencies []:
  - @cowprotocol/types@4.6.0
  - @cowprotocol/currency@1.2.2

## [3.6.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.5.1...common-const-v3.6.0) (2026-07-08)

### Minor Changes

- feat(wallet): add Solana to available networks (#7709)

### Patch Changes

- fix: harden frontend security entrypoints (#7601)

## [3.5.1](https://github.com/cowprotocol/cowswap/compare/common-const-v3.5.0...common-const-v3.5.1) (2026-06-23)

### Patch Changes

- fix: fix near bridging (#7716)

- Updated dependencies []:
  - @cowprotocol/currency@1.2.1
  - @cowprotocol/types@4.5.1

## [3.5.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.4.0...common-const-v3.5.0) (2026-06-23)

### Minor Changes

- feat: adjust dApp configuration for Solana as supported chain id (#7525)

- feat(bridge): enable sell=buy feature (#7633)

- feat: add balances-watcher integration [pr 1 - interfaces] (#7610)

- feat: replace blocknative gas price with rpc node (#7646)

### Patch Changes

- fix: BTC bridging (#7532)

- fix(explorer): solver info displaying (#7667)

- Updated dependencies []:
  - @cowprotocol/currency@1.2.0
  - @cowprotocol/types@4.5.0

## [3.4.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.3.1...common-const-v3.4.0) (2026-06-08)

### Minor Changes

- feat: pin all versions and harden build (#7450)

- feat(captcha): integrate turnstile for quote requests (#7030)

- feat(affiliate): trader activity table (#7164)

- feat: evm chains guards (#7552)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/currency@1.1.0
  - @cowprotocol/types@4.4.0

## [3.3.1](https://github.com/cowprotocol/cowswap/compare/common-const-v3.3.0...common-const-v3.3.1) (2026-05-22)

### Patch Changes

- fix: patch estimated gas value to hex-encode (#7524)

- Updated dependencies []:
  - @cowprotocol/currency@1.0.1
  - @cowprotocol/types@4.3.2

## 3.3.0

### Minor Changes

- feat: migrate to staging smart-contracts completely (#7482)

## [3.2.1](https://github.com/cowprotocol/cowswap/compare/common-const-v3.2.0...common-const-v3.2.1) (2026-04-22)

### 🐛 Bug Fixes

- take protocol fee into account ([#7385](https://github.com/cowprotocol/cowswap/issues/7385)) ([53057f8](https://github.com/cowprotocol/cowswap/commit/53057f8becaa6cfe9182e2d726471794d03b5775))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.3.1

## [3.2.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.1.2...common-const-v3.2.0) (2026-04-16)

### ✨ Features

- bring cow.fi back (sdk) ([#7359](https://github.com/cowprotocol/cowswap/issues/7359)) ([7c19aee](https://github.com/cowprotocol/cowswap/commit/7c19aee0e0ec06ce9e2b657d79323975a62f6bd7))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.3.0

## [3.1.2](https://github.com/cowprotocol/cowswap/compare/common-const-v3.1.1...common-const-v3.1.2) (2026-04-15)

### 🐛 Bug Fixes

- revert back to cow.fi ([1043485](https://github.com/cowprotocol/cowswap/commit/10434853e5b29991ccf94eb15989ba76449caec3))
- revert back to cow.fi ([5192a14](https://github.com/cowprotocol/cowswap/commit/5192a14f90bc4f8863327d1afa07c97cec25a2d1))

## [3.1.1](https://github.com/cowprotocol/cowswap/compare/common-const-v3.1.0...common-const-v3.1.1) (2026-04-15)

### 🔧 Miscellaneous

- merge main and resolve conflicts ([ed8f113](https://github.com/cowprotocol/cowswap/commit/ed8f113fc11c20e7e0fb84f9282abefa0693f8ab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.2.1

## [3.1.0](https://github.com/cowprotocol/cowswap/compare/common-const-v3.0.4...common-const-v3.1.0) (2026-04-14)

### ✨ Features

- migrate to cow.finance ([#7330](https://github.com/cowprotocol/cowswap/issues/7330)) ([abedba1](https://github.com/cowprotocol/cowswap/commit/abedba1f1d466fae8858d08a62fff4135b7e4956))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.2.0

## [3.0.4](https://github.com/cowprotocol/cowswap/compare/common-const-v3.0.3...common-const-v3.0.4) (2026-04-08)

### 🔧 Miscellaneous

- merge main into dev 2026 04 07 ([59427c8](https://github.com/cowprotocol/cowswap/commit/59427c8b8153f29370889a48aa64d4300d3261f4))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.1.2

## [3.0.3](https://github.com/cowprotocol/cowswap/compare/common-const-v3.0.2...common-const-v3.0.3) (2026-04-07)

### 🐛 Bug Fixes

- fix bridging for affiliates ([#7263](https://github.com/cowprotocol/cowswap/issues/7263)) ([26f1ea4](https://github.com/cowprotocol/cowswap/commit/26f1ea451aa07f6e2d8bcb9918b95771150fac3b))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.1.1

## [3.0.2](https://github.com/cowprotocol/cowswap/compare/common-const-v3.0.1...common-const-v3.0.2) (2026-03-19)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.1.0

## [3.0.1](https://github.com/cowprotocol/cowswap/compare/common-const-v3.0.0...common-const-v3.0.1) (2026-03-18)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.0.1

## [3.0.0](https://github.com/cowprotocol/cowswap/compare/common-const-v2.4.0...common-const-v3.0.0) (2026-03-11)

### ⚠ BREAKING CHANGES

- Remove support for Lens network ([#7128](https://github.com/cowprotocol/cowswap/issues/7128))

### ✨ Features

- remove support for Lens network ([#7128](https://github.com/cowprotocol/cowswap/issues/7128)) ([ffdd36d](https://github.com/cowprotocol/cowswap/commit/ffdd36db765eb1feb7fc675347de40b1e6df2bdd))

### 🔧 Miscellaneous

- **hotfix:** 2026-03-10 ([8c831f7](https://github.com/cowprotocol/cowswap/commit/8c831f70685c058f460d7a0fabbf2941163b9fba))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.0.0

## [2.4.0](https://github.com/cowprotocol/cowswap/compare/common-const-v2.3.2...common-const-v2.4.0) (2026-03-10)

### ✨ Features

- affiliate program ([#6793](https://github.com/cowprotocol/cowswap/issues/6793)) ([7b93702](https://github.com/cowprotocol/cowswap/commit/7b937020ad4209ece2d3d38972e8aaf722e0dbcf))
- integrate non-evm sdk changes ([#7085](https://github.com/cowprotocol/cowswap/issues/7085)) ([674602e](https://github.com/cowprotocol/cowswap/commit/674602e19bd97197a98733da51cda186d256384e))

### 🐛 Bug Fixes

- use correct amounts to sign instead of afterSlippage ([#7022](https://github.com/cowprotocol/cowswap/issues/7022)) ([b1020c4](https://github.com/cowprotocol/cowswap/commit/b1020c44615b49c5f05f0a6dcf0d21b96b628846))

### 🔧 Miscellaneous

- **release:** 2026-03-04 ([5612b59](https://github.com/cowprotocol/cowswap/commit/5612b59d690f9081e62d9efc5ea80774428f0366))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.4.0

## [2.3.2](https://github.com/cowprotocol/cowswap/compare/common-const-v2.3.1...common-const-v2.3.2) (2026-02-25)

### 🔧 Miscellaneous

- main -&gt; dev ([9c6611e](https://github.com/cowprotocol/cowswap/commit/9c6611e90a4b23e23f6aaadc513de3c6d7f3b562))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.3.2

## [2.3.1](https://github.com/cowprotocol/cowswap/compare/common-const-v2.3.0...common-const-v2.3.1) (2026-02-24)

### 🔧 Miscellaneous

- merge main into dev 23 02 ([#7062](https://github.com/cowprotocol/cowswap/issues/7062)) ([ac48c9c](https://github.com/cowprotocol/cowswap/commit/ac48c9c83284c6228ba71392edc1c1e0483b53ff))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.3.1

## [2.3.0](https://github.com/cowprotocol/cowswap/compare/common-const-v2.2.2...common-const-v2.3.0) (2026-02-20)

### ✨ Features

- **chains:** disable Lens and support deprecating networks ([#7028](https://github.com/cowprotocol/cowswap/issues/7028)) ([c12d6c2](https://github.com/cowprotocol/cowswap/commit/c12d6c21ad69258c587378add9da86d72ff755b2))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.3.0

## [2.2.2](https://github.com/cowprotocol/cowswap/compare/common-const-v2.2.1...common-const-v2.2.2) (2026-02-17)

### 🐛 Bug Fixes

- **ink:** move usdc back to ink favorites ([#7024](https://github.com/cowprotocol/cowswap/issues/7024)) ([cec6c39](https://github.com/cowprotocol/cowswap/commit/cec6c39d85d27d30a7fe4607065ccf60cfde4fa6))

## [2.2.1](https://github.com/cowprotocol/cowswap/compare/common-const-v2.2.0...common-const-v2.2.1) (2026-02-16)

### 🐛 Bug Fixes

- **ink:** add USDC.e to Ink ([#7017](https://github.com/cowprotocol/cowswap/issues/7017)) ([ed2245f](https://github.com/cowprotocol/cowswap/commit/ed2245ff35f36c60dd48cae00bd3ba35aa9cfd57))

## [2.2.0](https://github.com/cowprotocol/cowswap/compare/common-const-v2.1.0...common-const-v2.2.0) (2026-02-13)

### ✨ Features

- replace toLowerCase on getAddressKey ([#6866](https://github.com/cowprotocol/cowswap/issues/6866)) ([a41b23c](https://github.com/cowprotocol/cowswap/commit/a41b23c4384cdbcde9534abcdde37441121381e7))

### 🔧 Miscellaneous

- fix some minor issues in the comments ([#6988](https://github.com/cowprotocol/cowswap/issues/6988)) ([9d547cc](https://github.com/cowprotocol/cowswap/commit/9d547cc16304b4d692b8daf7c5ab4219895fadce))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.2.0

## [2.1.0](https://github.com/cowprotocol/cowswap/compare/common-const-v2.0.1...common-const-v2.1.0) (2026-02-05)

### ✨ Features

- **trade:** upload appData to IPFS before signing ([#6922](https://github.com/cowprotocol/cowswap/issues/6922)) ([cb94104](https://github.com/cowprotocol/cowswap/commit/cb9410470c549bd5453a7933a0a224ba706ec2c2))

### 🔧 Miscellaneous

- update sdk ([a20814b](https://github.com/cowprotocol/cowswap/commit/a20814b7caf16f495cd0292d5f3469bc552e4d97))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.1.0

## [2.0.1](https://github.com/cowprotocol/cowswap/compare/common-const-v2.0.0...common-const-v2.0.1) (2026-02-02)

### Bug Fixes

- **protocol-fee:** support decimals in protocol fee ([#6948](https://github.com/cowprotocol/cowswap/issues/6948)) ([a572bbe](https://github.com/cowprotocol/cowswap/commit/a572bbe2899b0a48b2c0891922442a4420f6c3ef))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.0.1

## [2.0.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.32.0...common-const-v2.0.0) (2026-01-28)

### ⚠ BREAKING CHANGES

- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847))

### Features

- **limit:** load more orders button [#6853](https://github.com/cowprotocol/cowswap/issues/6853) ([b647396](https://github.com/cowprotocol/cowswap/commit/b647396c09f00b878ae06d0b0932c40512c0cba1))
- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847)) ([1c5d115](https://github.com/cowprotocol/cowswap/commit/1c5d11516d0ddb997b0ebbb4eee4adcb491204a4))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.0.0

## [1.32.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.31.0...common-const-v1.32.0) (2026-01-09)

### Features

- **trade:** adjust price impact warnings for bridging ([#6754](https://github.com/cowprotocol/cowswap/issues/6754)) ([9f5f85b](https://github.com/cowprotocol/cowswap/commit/9f5f85be18b07f8ef0078d20c1cf29933fa4d80f))

### Bug Fixes

- **plasma:** minor fixes for plasma chain ([#6795](https://github.com/cowprotocol/cowswap/issues/6795)) ([13b9ffe](https://github.com/cowprotocol/cowswap/commit/13b9ffefe73f27b5a812179840cdcf3f177a0807))

## [1.31.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.30.0...common-const-v1.31.0) (2025-12-16)

### Features

- add locale display names in selector ([#6561](https://github.com/cowprotocol/cowswap/issues/6561)) ([b4f5319](https://github.com/cowprotocol/cowswap/commit/b4f53198397109ca2c7b426b7c104656d604bb54))
- move from gh cdn to aws ([#6591](https://github.com/cowprotocol/cowswap/issues/6591)) ([79a1581](https://github.com/cowprotocol/cowswap/commit/79a158129c7e81a4ed9df2414e6ec835cdab25e9))

### Bug Fixes

- page crash when sell token has 0 decimals ([#6673](https://github.com/cowprotocol/cowswap/issues/6673)) ([d26b4fe](https://github.com/cowprotocol/cowswap/commit/d26b4fec6399490e058963d151a1263278554459))
- validate token structure in useBridgeSupportedTokens and TokenWithLogo ([#6539](https://github.com/cowprotocol/cowswap/issues/6539)) ([d3d14b2](https://github.com/cowprotocol/cowswap/commit/d3d14b2fd5f386d1b87f1b7d011dc16eef0fb7a6))

## [1.30.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.29.0...common-const-v1.30.0) (2025-11-24)

### Features

- **internationalization:** add internationalization to CoW Swap ([#6198](https://github.com/cowprotocol/cowswap/issues/6198)) ([bec1e54](https://github.com/cowprotocol/cowswap/commit/bec1e54643d9b20a8b6517eae188993e364fed90))

### Bug Fixes

- sort chains according to the rest of the UI ([#6517](https://github.com/cowprotocol/cowswap/issues/6517)) ([5982866](https://github.com/cowprotocol/cowswap/commit/598286694f8cda9e5ee45a11f52df982ad7a0da4))

## [1.29.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.28.1...common-const-v1.29.0) (2025-11-10)

### Features

- **new-chains:** add q4 chains ([#6404](https://github.com/cowprotocol/cowswap/issues/6404)) ([ba4edb0](https://github.com/cowprotocol/cowswap/commit/ba4edb0fdc7b4c700dfeae9023da330d74a9faea))

### Bug Fixes

- **linea:** add USDT as a favourite token ([#6498](https://github.com/cowprotocol/cowswap/issues/6498)) ([5741c7f](https://github.com/cowprotocol/cowswap/commit/5741c7fcd0d916b2206c29e83b27fc21e752e374))

## [1.28.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.28.0...common-const-v1.28.1) (2025-10-28)

### Bug Fixes

- **widget:** no custom themes for widget ([#6445](https://github.com/cowprotocol/cowswap/issues/6445)) ([6ae03b1](https://github.com/cowprotocol/cowswap/commit/6ae03b1149b56323fcc6df8bbd2b8d2f52f447b9))

## [1.28.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.27.0...common-const-v1.28.0) (2025-10-23)

### Features

- align seasonal theme priority with feature flags and dark mode ([#6378](https://github.com/cowprotocol/cowswap/issues/6378)) ([94e79c6](https://github.com/cowprotocol/cowswap/commit/94e79c6e697237c5f206f94b17065e93deaa6bb0))

## [1.27.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.26.0...common-const-v1.27.0) (2025-10-14)

### Features

- use suggested slippage from BFF ([#6313](https://github.com/cowprotocol/cowswap/issues/6313)) ([30c5ff6](https://github.com/cowprotocol/cowswap/commit/30c5ff6c118513aad75edf2355282f9097194c1d))

## [1.26.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.25.0...common-const-v1.26.0) (2025-09-25)

### Features

- **bnb:** add BNB favorite tokens ([#6291](https://github.com/cowprotocol/cowswap/issues/6291)) ([db3b963](https://github.com/cowprotocol/cowswap/commit/db3b963e0032a13aa60972845c8502d53e0ef539))

## [1.25.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.24.1...common-const-v1.25.0) (2025-09-12)

### Features

- restore Gnosis Affiliate header ([#6228](https://github.com/cowprotocol/cowswap/issues/6228)) ([22d0894](https://github.com/cowprotocol/cowswap/commit/22d08941a67032712e6d206ea8579786ed78715f))

## [1.24.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.24.0...common-const-v1.24.1) (2025-08-28)

### Bug Fixes

- **lens:** follow up fixes ([#6176](https://github.com/cowprotocol/cowswap/issues/6176)) ([cd8f3c0](https://github.com/cowprotocol/cowswap/commit/cd8f3c0201b8f04fc31a59588b6d2d05d215e112))

## [1.24.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.23.0...common-const-v1.24.0) (2025-08-21)

### Features

- **new-networks:** lens and bnb ([#5992](https://github.com/cowprotocol/cowswap/issues/5992)) ([19ac060](https://github.com/cowprotocol/cowswap/commit/19ac060f94088e7a1f6a2a891ef11d2c1ded4525))

### Bug Fixes

- **lens:** lens fee addresses ([#6167](https://github.com/cowprotocol/cowswap/issues/6167)) ([2027ee1](https://github.com/cowprotocol/cowswap/commit/2027ee18324f89342d45219908e3673a91dec972))

## [1.23.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.22.0...common-const-v1.23.0) (2025-08-12)

### Features

- rename Permit hook dapp id ([#6138](https://github.com/cowprotocol/cowswap/issues/6138)) ([41b0b18](https://github.com/cowprotocol/cowswap/commit/41b0b182d4a673bb1799a699ea83029ee8c6d73b))

## [1.22.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.21.1...common-const-v1.22.0) (2025-08-07)

### Features

- use received label constant for consistency in bridging content ([#6071](https://github.com/cowprotocol/cowswap/issues/6071)) ([709d183](https://github.com/cowprotocol/cowswap/commit/709d183bf7d8e41fc6705dc3dda89214c96e6919))

### Bug Fixes

- **bridge:** use account proxy label for consistent naming ([#6073](https://github.com/cowprotocol/cowswap/issues/6073)) ([d2d4e39](https://github.com/cowprotocol/cowswap/commit/d2d4e392e1c9f05dae2552aba11f07dacee077f0))

## [1.21.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.21.0...common-const-v1.21.1) (2025-07-30)

### Bug Fixes

- **bridge:** use proper naming for eth mainnet ([#5915](https://github.com/cowprotocol/cowswap/issues/5915)) ([b83c32a](https://github.com/cowprotocol/cowswap/commit/b83c32a46dd82267741878e465ac24a612339726))
- **bridging:** enhance account proxy validation ([#5985](https://github.com/cowprotocol/cowswap/issues/5985)) ([4366070](https://github.com/cowprotocol/cowswap/commit/436607005c5c743a4fd96c17b6d1f0b165d5baac))

## [1.21.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.20.1...common-const-v1.21.0) (2025-07-03)

### Features

- use `eip155` chain names adding chain parameter to walllet ([#5916](https://github.com/cowprotocol/cowswap/issues/5916)) ([318c1bc](https://github.com/cowprotocol/cowswap/commit/318c1bcbb7528fdd3abf233068cebfff371dbea9))

## [1.20.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.20.0...common-const-v1.20.1) (2025-06-27)

### Bug Fixes

- **partner-fee:** update fee address ([#5896](https://github.com/cowprotocol/cowswap/issues/5896)) ([fc40661](https://github.com/cowprotocol/cowswap/commit/fc406616261ed1c77c6ee663ab9cc5e2f671232f))

## [1.20.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.19.0...common-const-v1.20.0) (2025-06-20)

### Features

- account shows banner is COW token is unavaillable ([#5833](https://github.com/cowprotocol/cowswap/issues/5833)) ([b553228](https://github.com/cowprotocol/cowswap/commit/b55322899161785076f95ee420a1b796661a1e52))
- **new-newtworks:** fixed sort order for chains ([#5856](https://github.com/cowprotocol/cowswap/issues/5856)) ([65c1b36](https://github.com/cowprotocol/cowswap/commit/65c1b36b84b3a1d3570ce574e8d105da048b8c20))

## [1.19.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.18.0...common-const-v1.19.0) (2025-06-18)

### Features

- consume chain data from sdk ([#5773](https://github.com/cowprotocol/cowswap/issues/5773)) ([895fdf1](https://github.com/cowprotocol/cowswap/commit/895fdf14b058d14fd9c4aa60aea94ef3af55f47c))
- **new-networks:** add support to `Avalanche` and `Polygon` networks ([#5715](https://github.com/cowprotocol/cowswap/issues/5715)) ([e3e8a8d](https://github.com/cowprotocol/cowswap/commit/e3e8a8d6b94569a5dda7a425d1a79f0b4f6d5200))

### Bug Fixes

- make order progress bar UI more stable ([#5834](https://github.com/cowprotocol/cowswap/issues/5834)) ([80cebd1](https://github.com/cowprotocol/cowswap/commit/80cebd1104a0a2e30e12ce8a4b3d62c212559cec))

## [1.18.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.17.2...common-const-v1.18.0) (2025-05-19)

### Features

- **bridge:** use real bridge provider ([#5588](https://github.com/cowprotocol/cowswap/issues/5588)) ([63981ab](https://github.com/cowprotocol/cowswap/commit/63981ab03a92e115d967ec482e9fec04abb9d9f5))

### Bug Fixes

- **dev-deps-update:** bump the dev-deps group with 76 updates ([#5663](https://github.com/cowprotocol/cowswap/issues/5663)) ([552b349](https://github.com/cowprotocol/cowswap/commit/552b349f53762a01ccf008e9a2083248424cbafa))

## [1.17.2](https://github.com/cowprotocol/cowswap/compare/common-const-v1.17.1...common-const-v1.17.2) (2025-04-03)

### Bug Fixes

- issue [#5379](https://github.com/cowprotocol/cowswap/issues/5379): page name not updating ([#5579](https://github.com/cowprotocol/cowswap/issues/5579)) ([a21e054](https://github.com/cowprotocol/cowswap/commit/a21e054f089ab5c367858800a1ee93c4dbed4af0))

## [1.17.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.17.0...common-const-v1.17.1) (2025-03-27)

### Bug Fixes

- **balances:** updated balances on network changes ([#5569](https://github.com/cowprotocol/cowswap/issues/5569)) ([1aaf6b5](https://github.com/cowprotocol/cowswap/commit/1aaf6b58a205be331e6668bdf411f93f6cbb32ca))

## [1.17.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.16.0...common-const-v1.17.0) (2025-03-20)

### Features

- **bridge:** display tokens in selector from bridge provider ([#5489](https://github.com/cowprotocol/cowswap/issues/5489)) ([b5b08ee](https://github.com/cowprotocol/cowswap/commit/b5b08ee8da9c1746bd3b2147444c2090afdf3950))

## [1.16.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.15.1...common-const-v1.16.0) (2025-03-10)

### Features

- **swap:** unificate swap widget with other trade widgets ([#5443](https://github.com/cowprotocol/cowswap/issues/5443)) ([f8d47da](https://github.com/cowprotocol/cowswap/commit/f8d47da493e0e6203fac3d1c6cc5abe2af1de403))

## [1.15.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.15.0...common-const-v1.15.1) (2025-02-07)

### Bug Fixes

- use address for default buy token ([#5410](https://github.com/cowprotocol/cowswap/issues/5410)) ([92c3a96](https://github.com/cowprotocol/cowswap/commit/92c3a96972b92807aa81709f08d84f9101264381))

## [1.15.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.14.0...common-const-v1.15.0) (2025-02-06)

### Features

- use new deterministic ethflow contracts ([#5334](https://github.com/cowprotocol/cowswap/issues/5334)) ([f11fb61](https://github.com/cowprotocol/cowswap/commit/f11fb613b02825aa6c571ffdc3414086557b48e9))

## [1.14.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.13.0...common-const-v1.14.0) (2025-02-05)

### Features

- **limit-orders:** upgrade and redesign ([#5249](https://github.com/cowprotocol/cowswap/issues/5249)) ([5c868bb](https://github.com/cowprotocol/cowswap/commit/5c868bb794d648363afb88371178ddc35deaf7a7))

## [1.13.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.12.2...common-const-v1.13.0) (2024-12-18)

### Features

- add winter theme 🎅 ([#5213](https://github.com/cowprotocol/cowswap/issues/5213)) ([7db4b72](https://github.com/cowprotocol/cowswap/commit/7db4b72d54759394087e4c816dce9eeb6f282588))

## [1.12.2](https://github.com/cowprotocol/cowswap/compare/common-const-v1.12.1...common-const-v1.12.2) (2024-12-12)

### Bug Fixes

- add more stablecoins in fees logic ([#5192](https://github.com/cowprotocol/cowswap/issues/5192)) ([79afa5c](https://github.com/cowprotocol/cowswap/commit/79afa5cb8018cd263b7820bdcb922998a4d80527))

## [1.12.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.12.0...common-const-v1.12.1) (2024-12-12)

### Bug Fixes

- **volume-fee:** control safe app fees for stablecoins with ff ([#5187](https://github.com/cowprotocol/cowswap/issues/5187)) ([e7bc7c5](https://github.com/cowprotocol/cowswap/commit/e7bc7c5df35e233da9af8da950973a4272f10365))

## [1.12.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.11.0...common-const-v1.12.0) (2024-12-11)

### Features

- **cow-fi:** upgrade project structure to /app ([#5167](https://github.com/cowprotocol/cowswap/issues/5167)) ([ed152f7](https://github.com/cowprotocol/cowswap/commit/ed152f7ac0fa62ab2c0b9c93035a551c3b8cb4b6))

## [1.11.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.10.1...common-const-v1.11.0) (2024-12-03)

### Features

- **base:** add base chain support ([#5044](https://github.com/cowprotocol/cowswap/issues/5044)) ([4cf0c91](https://github.com/cowprotocol/cowswap/commit/4cf0c91a300d6fcdc026364e74c45e5b2f729f2b))

## [1.10.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.10.0...common-const-v1.10.1) (2024-11-21)

### Bug Fixes

- **volume-fee:** do not add fee for USDC.e on arb ([#5119](https://github.com/cowprotocol/cowswap/issues/5119)) ([ba11c02](https://github.com/cowprotocol/cowswap/commit/ba11c02ccbd9631d15a1c3c898606a62cc636270))

## [1.10.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.9.0...common-const-v1.10.0) (2024-11-06)

### Features

- **protocol-fees:** arb1 protocol fee ([#5055](https://github.com/cowprotocol/cowswap/issues/5055)) ([ed176c3](https://github.com/cowprotocol/cowswap/commit/ed176c3ab95fe51065a905e05ca184f3abf7e282))
- **yield:** define token category by default for selection ([#5018](https://github.com/cowprotocol/cowswap/issues/5018)) ([7c18b7d](https://github.com/cowprotocol/cowswap/commit/7c18b7d85de6feac9c7e64740a93572f3af3c273))
- **yield:** display cow amm banner conditionally ([#5035](https://github.com/cowprotocol/cowswap/issues/5035)) ([1a517a3](https://github.com/cowprotocol/cowswap/commit/1a517a3f21b94c10b8e59e68bc49a569c1be904b))

## [1.9.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.8.0...common-const-v1.9.0) (2024-10-29)

### Features

- **halloween:** add Halloween mode ([#5036](https://github.com/cowprotocol/cowswap/issues/5036)) ([791796d](https://github.com/cowprotocol/cowswap/commit/791796d139828f3dd0657222cbf98a5ce93ff321))

## [1.8.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.7.0...common-const-v1.8.0) (2024-10-18)

### Features

- **smart-slippage:** update smart slippage text ([#4982](https://github.com/cowprotocol/cowswap/issues/4982)) ([4b89ecb](https://github.com/cowprotocol/cowswap/commit/4b89ecbf661e6c30193586c704e23c78b2bfc22b))
- **widget:** deadline widget param ([#4991](https://github.com/cowprotocol/cowswap/issues/4991)) ([ce3b5b8](https://github.com/cowprotocol/cowswap/commit/ce3b5b8adb5cc95a5ca3097d5cf2d45b249748c2))

## [1.7.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.6.2...common-const-v1.7.0) (2024-07-12)

### Features

- **swap:** use smart slippage ([#4649](https://github.com/cowprotocol/cowswap/issues/4649)) ([ebb22ce](https://github.com/cowprotocol/cowswap/commit/ebb22cec497dfc696d32a2fd75ecc17cfd58eb41))

## [1.6.2](https://github.com/cowprotocol/cowswap/compare/common-const-v1.6.1...common-const-v1.6.2) (2024-07-05)

### Bug Fixes

- **favorite:** replace gchain USDC favorite with USDC.e ([#4664](https://github.com/cowprotocol/cowswap/issues/4664)) ([99e5605](https://github.com/cowprotocol/cowswap/commit/99e56059aeaee28fac69ad425a156ebd08d00f4a))
- **volume-fee:** add USDC.e to stable tokens list for gchain ([#4640](https://github.com/cowprotocol/cowswap/issues/4640)) ([7a0945c](https://github.com/cowprotocol/cowswap/commit/7a0945c6cf5e974ec323a4e8ce490b582d38a7f9))

## [1.6.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.6.0...common-const-v1.6.1) (2024-06-27)

### Bug Fixes

- **ethflow:** prevent ethflow on wrong network ([#4629](https://github.com/cowprotocol/cowswap/issues/4629)) ([2d5f29f](https://github.com/cowprotocol/cowswap/commit/2d5f29f3fe5c456057d19891ad5529d9d5d8d22d))

## [1.6.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.5.0...common-const-v1.6.0) (2024-06-24)

### Features

- **rebranding:** merge 📦 Big Package "Re-branding" 📦 ([#4543](https://github.com/cowprotocol/cowswap/issues/4543)) ([ce9ab43](https://github.com/cowprotocol/cowswap/commit/ce9ab4317f304c86e3e1ec37825379e427099518))

### Bug Fixes

- **rebranding:** polish UI ([#4581](https://github.com/cowprotocol/cowswap/issues/4581)) ([a038458](https://github.com/cowprotocol/cowswap/commit/a038458a23d91fb9b624679950ee6492a966ccba))

## [1.5.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.4.0...common-const-v1.5.0) (2024-06-18)

### Features

- cowswap volume fee ([#4547](https://github.com/cowprotocol/cowswap/issues/4547)) ([85ef997](https://github.com/cowprotocol/cowswap/commit/85ef997771a7ce5e51d6b1f41335d89913b5dfbb))
- reduce ethflow slippage for non mainnet chains ([#4524](https://github.com/cowprotocol/cowswap/issues/4524)) ([8c47780](https://github.com/cowprotocol/cowswap/commit/8c4778022b9d4970c0aa716f66285a04dac4c101))

## [1.4.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.3.1...common-const-v1.4.0) (2024-06-06)

### Features

- use bff proxies ([#4491](https://github.com/cowprotocol/cowswap/issues/4491)) ([cb9586b](https://github.com/cowprotocol/cowswap/commit/cb9586bbb4f78498a39b2b01c6bb1e4255dd0c46))

## [1.3.1](https://github.com/cowprotocol/cowswap/compare/common-const-v1.3.0...common-const-v1.3.1) (2024-06-04)

### Bug Fixes

- **arbitrum:** replace GNO with COW in fav tokens ([#4503](https://github.com/cowprotocol/cowswap/issues/4503)) ([518cf58](https://github.com/cowprotocol/cowswap/commit/518cf583667a53ecf724f1353306a5398edf1034))

## [1.3.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.2.0...common-const-v1.3.0) (2024-05-29)

### Features

- add support for ERC-3770 on recipient addr ([#4418](https://github.com/cowprotocol/cowswap/issues/4418)) ([3e1732d](https://github.com/cowprotocol/cowswap/commit/3e1732dfb11f2cb4fdb815802e68c1d03af29c80))
- **arbitrum:** add arbitrum_one ([#4407](https://github.com/cowprotocol/cowswap/issues/4407)) ([166e33f](https://github.com/cowprotocol/cowswap/commit/166e33f3c494972738b154cf844584dd78e12c7d))

## [1.2.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.1.0...common-const-v1.2.0) (2024-05-22)

### Features

- **wallets:** support eip6963 multi-injected providers ([#4416](https://github.com/cowprotocol/cowswap/issues/4416)) ([85a78bb](https://github.com/cowprotocol/cowswap/commit/85a78bbfe9b0a8fe5428b25aba0b38944b10987d))

## [1.1.0](https://github.com/cowprotocol/cowswap/compare/common-const-v1.0.0...common-const-v1.1.0) (2024-04-11)

### Features

- **gnosis-chain:** update bridge info ([#4169](https://github.com/cowprotocol/cowswap/issues/4169)) ([d30718c](https://github.com/cowprotocol/cowswap/commit/d30718cb2c7c5dd4db249b54d7b90dfda49b901d))

## 1.0.0 (2024-03-29)

### Features

- Introduce partner fee ([#3913](https://github.com/cowprotocol/cowswap/issues/3913)) ([dbae7ed](https://github.com/cowprotocol/cowswap/commit/dbae7ed38b690b538d9fbd50e13d04bb199e3437))
- **networks:** support Sepolia ([#3558](https://github.com/cowprotocol/cowswap/issues/3558)) ([ab8b179](https://github.com/cowprotocol/cowswap/commit/ab8b1794fb60da851f3fccdd861ebef4b18df30e))
- remove goerli ([#3735](https://github.com/cowprotocol/cowswap/issues/3735)) ([2eaae50](https://github.com/cowprotocol/cowswap/commit/2eaae5063f1623d03328e4c2a0fb49c7799ff0a3))

### Bug Fixes

- add small change to make hotfix ([12558b0](https://github.com/cowprotocol/cowswap/commit/12558b02382a996968b98c073142854108173389))
- disable Christmas theme ([#3582](https://github.com/cowprotocol/cowswap/issues/3582)) ([94643fb](https://github.com/cowprotocol/cowswap/commit/94643fb3ca77aea37b772d823cc48665b441eeaa))
- **explorer:** use feature flag to show charts and tokens table ([#4068](https://github.com/cowprotocol/cowswap/issues/4068)) ([9bff945](https://github.com/cowprotocol/cowswap/commit/9bff945c0f891aa5d6527a51c509b9f0802741d5))
- hard code eth-flow contract addresses ([#3587](https://github.com/cowprotocol/cowswap/issues/3587)) ([c719290](https://github.com/cowprotocol/cowswap/commit/c71929057442bade1684423cb01f81fb05c04143))
