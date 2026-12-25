# Changelog

## [5.1.3](https://github.com/cowprotocol/cowswap/compare/events-v5.1.2...events-v5.1.3) (2026-12-25)

### Patch Changes

- fix(glamsterdam): update account proxy gas estimation (#8859)

- fix(rwa): keep tab after refresh, show actual orders info (#8856)

- Updated dependencies []:
  - @cowprotocol/types@5.1.3

## [5.1.2](https://github.com/cowprotocol/cowswap/compare/events-v5.1.1...events-v5.1.2) (2026-12-21)

### Patch Changes

- fix: replace local getOrderByUids with SDK version (#8815)

- fix: sdk upgrade - bungee read only, orderbook api returning always LIMIT (#8831)

- Updated dependencies []:
  - @cowprotocol/types@5.1.2

## [5.1.1](https://github.com/cowprotocol/cowswap/compare/events-v5.1.0...events-v5.1.1) (2026-12-15)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@5.1.1

## [5.1.0](https://github.com/cowprotocol/cowswap/compare/events-v5.0.0...events-v5.1.0) (2026-12-10)

### Minor Changes

- feat: bump sdk to latest (#8787)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@5.1.0

## [5.0.0](https://github.com/cowprotocol/cowswap/compare/events-v4.19.1...events-v5.0.0) (2026-12-08)

### Major Changes

- feat(chains)!: remove Linea (#8753)

### Minor Changes

- feat(solana): name the quote an on-chain order came from (#8719)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@5.0.0

## [4.19.1](https://github.com/cowprotocol/cowswap/compare/events-v4.19.0...events-v4.19.1) (2026-12-01)

### Patch Changes

- fix(sdk): bump sdk to latest (#8733)

- Updated dependencies []:
  - @cowprotocol/types@4.16.1

## [4.19.0](https://github.com/cowprotocol/cowswap/compare/events-v4.18.1...events-v4.19.0) (2026-11-18)

### Minor Changes

- feat: update SDK versions with updated near token lists (#8660)

- feat(solana): support custom recipients (#8592)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.16.0

## [4.18.1](https://github.com/cowprotocol/cowswap/compare/events-v4.18.0...events-v4.18.1) (2026-11-11)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.15.1

## [4.18.0](https://github.com/cowprotocol/cowswap/compare/events-v4.17.2...events-v4.18.0) (2026-11-10)

### Minor Changes

- feat(solana): pass appData to quote (#8509)

### Patch Changes

- fix(solana): use SDK for quote costs breakdown (#8522)

- Updated dependencies []:
  - @cowprotocol/types@4.15.0

## [4.17.2](https://github.com/cowprotocol/cowswap/compare/events-v4.17.1...events-v4.17.2) (2026-11-05)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8452)

- Updated dependencies []:
  - @cowprotocol/types@4.14.2

## [4.17.1](https://github.com/cowprotocol/cowswap/compare/events-v4.17.0...events-v4.17.1) (2026-10-27)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8474)

- Updated dependencies []:
  - @cowprotocol/types@4.14.1

## [4.17.0](https://github.com/cowprotocol/cowswap/compare/events-v4.16.0...events-v4.17.0) (2026-10-21)

### Minor Changes

- feat(solana): use own RPC node in Reown with fallback (#8373)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.14.0

## [4.16.0](https://github.com/cowprotocol/cowswap/compare/events-v4.15.0...events-v4.16.0) (2026-10-14)

### Minor Changes

- feat: bump sdk + support tokens 2022 (#8315)

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat: solana settlement 0.5 (#8345)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.13.0

## [4.15.0](https://github.com/cowprotocol/cowswap/compare/events-v4.14.0...events-v4.15.0) (2026-10-06)

### Minor Changes

- feat(solana): add sponsored orders (#8200)

- feat(solana): migration to v0.4 (#8188)

- feat(solana): use cow quote API and suggested slippage (#8195)

- feat: bump sdk + rename transaction -> partiallySignedTx (#8267)

### Patch Changes

- fix(solana): add solana native token icon (#8262)

- Updated dependencies []:
  - @cowprotocol/types@4.12.0

## [4.14.0](https://github.com/cowprotocol/cowswap/compare/events-v4.13.0...events-v4.14.0) (2026-09-29)

### Minor Changes

- feat: add isEoaTwap to analytics event for order cancellation (#8212)

## [4.13.0](https://github.com/cowprotocol/cowswap/compare/events-v4.12.0...events-v4.13.0) (2026-09-23)

### Minor Changes

- feat: show twaps in explorer (#8129)

- feat(solana): apply user slippage from settings (#8164)

- feat: add new prop for TWAP for EOA analytics (#8201)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.11.0

## [4.12.0](https://github.com/cowprotocol/cowswap/compare/events-v4.11.0...events-v4.12.0) (2026-09-09)

### Minor Changes

- feat(solana): fetch quote from Jupiter (#8075)

### Patch Changes

- fix(solana): derive pda address from sdk from program id (#8103)

- Updated dependencies []:
  - @cowprotocol/types@4.10.0

## [4.11.0](https://github.com/cowprotocol/cowswap/compare/events-v4.10.0...events-v4.11.0) (2026-09-03)

### Minor Changes

- feat(sdk): bump to latest sdk packages (#8054)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.9.0

## [4.10.0](https://github.com/cowprotocol/cowswap/compare/events-v4.9.0...events-v4.10.0) (2026-08-05)

### Minor Changes

- feat(balances): track delegations for Solana (#7903)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.8.0

## [4.9.0](https://github.com/cowprotocol/cowswap/compare/events-v4.8.1...events-v4.9.0) (2026-07-30)

### Minor Changes

- feat: bump sdk with near fix for btc amount calculation (#7904)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.7.0

## [4.8.1](https://github.com/cowprotocol/cowswap/compare/events-v4.8.0...events-v4.8.1) (2026-07-28)

### Patch Changes

- fix(bridge): fix bridge fee displaying (#7893)

- fix(bridging): update bungee cctp to cctp-v2 (#7155)

- Updated dependencies []:
  - @cowprotocol/types@4.6.0

## [4.8.0](https://github.com/cowprotocol/cowswap/compare/events-v4.7.1...events-v4.8.0) (2026-07-17)

### Minor Changes

- feat: add orderType to lifecycle analytics events (#7832)

## [4.7.1](https://github.com/cowprotocol/cowswap/compare/events-v4.7.0...events-v4.7.1) (2026-06-23)

### Patch Changes

- fix: fix near bridging (#7716)

- Updated dependencies []:
  - @cowprotocol/types@4.5.1

## [4.7.0](https://github.com/cowprotocol/cowswap/compare/events-v4.6.0...events-v4.7.0) (2026-06-23)

### Minor Changes

- feat: adjust dApp configuration for Solana as supported chain id (#7525)

- feat(bridge): enable sell=buy feature (#7633)

- feat(trade): enrich widget hook event payload (#7570)

### Patch Changes

- fix: BTC bridging (#7532)

- fix(explorer): solver info displaying (#7667)

- Updated dependencies []:
  - @cowprotocol/types@4.5.0

## [4.6.0](https://github.com/cowprotocol/cowswap/compare/events-v4.5.0...events-v4.6.0) (2026-06-09)

### Minor Changes

- feat(trade): enrich widget hook event payload (#7570)

## [4.5.0](https://github.com/cowprotocol/cowswap/compare/events-v4.4.1...events-v4.5.0) (2026-06-08)

### Minor Changes

- feat(captcha): integrate turnstile for quote requests (#7030)

### Patch Changes

- fix: use query-param format for Safe transaction URLs

- Updated dependencies []:
  - @cowprotocol/types@4.4.0

## [4.4.1](https://github.com/cowprotocol/cowswap/compare/events-v4.4.0...events-v4.4.1) (2026-05-22)

### Patch Changes

- fix: patch estimated gas value to hex-encode (#7524)

- Updated dependencies []:
  - @cowprotocol/types@4.3.2

## 4.4.0

### Minor Changes

- feat: enhance analytics for bridging and cross-chain orders (#7318)

## [4.3.1](https://github.com/cowprotocol/cowswap/compare/events-v4.3.0...events-v4.3.1) (2026-04-22)

### 🐛 Bug Fixes

- take protocol fee into account ([#7385](https://github.com/cowprotocol/cowswap/issues/7385)) ([53057f8](https://github.com/cowprotocol/cowswap/commit/53057f8becaa6cfe9182e2d726471794d03b5775))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.3.1

## [4.3.0](https://github.com/cowprotocol/cowswap/compare/events-v4.2.1...events-v4.3.0) (2026-04-16)

### ✨ Features

- bring cow.fi back (sdk) ([#7359](https://github.com/cowprotocol/cowswap/issues/7359)) ([7c19aee](https://github.com/cowprotocol/cowswap/commit/7c19aee0e0ec06ce9e2b657d79323975a62f6bd7))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.3.0

## [4.2.1](https://github.com/cowprotocol/cowswap/compare/events-v4.2.0...events-v4.2.1) (2026-04-15)

### 🔧 Miscellaneous

- merge main and resolve conflicts ([ed8f113](https://github.com/cowprotocol/cowswap/commit/ed8f113fc11c20e7e0fb84f9282abefa0693f8ab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.2.1

## [4.2.0](https://github.com/cowprotocol/cowswap/compare/events-v4.1.2...events-v4.2.0) (2026-04-14)

### ✨ Features

- migrate to cow.finance ([#7330](https://github.com/cowprotocol/cowswap/issues/7330)) ([abedba1](https://github.com/cowprotocol/cowswap/commit/abedba1f1d466fae8858d08a62fff4135b7e4956))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.2.0

## [4.1.2](https://github.com/cowprotocol/cowswap/compare/events-v4.1.1...events-v4.1.2) (2026-04-08)

### 🔧 Miscellaneous

- merge main into dev 2026 04 07 ([59427c8](https://github.com/cowprotocol/cowswap/commit/59427c8b8153f29370889a48aa64d4300d3261f4))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.1.2

## [4.1.1](https://github.com/cowprotocol/cowswap/compare/events-v4.1.0...events-v4.1.1) (2026-04-07)

### 🐛 Bug Fixes

- fix bridging for affiliates ([#7263](https://github.com/cowprotocol/cowswap/issues/7263)) ([26f1ea4](https://github.com/cowprotocol/cowswap/commit/26f1ea451aa07f6e2d8bcb9918b95771150fac3b))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.1.1

## [4.1.0](https://github.com/cowprotocol/cowswap/compare/events-v4.0.2...events-v4.1.0) (2026-04-02)

### ✨ Features

- **tradeFormValidation:** add loading state for price impact and update validation logic ([681b1d7](https://github.com/cowprotocol/cowswap/commit/681b1d7e77a1fc7bc03063345f71a81169691c53))
- **widget:** hook wallet interactions ([#7228](https://github.com/cowprotocol/cowswap/issues/7228)) ([681b1d7](https://github.com/cowprotocol/cowswap/commit/681b1d7e77a1fc7bc03063345f71a81169691c53))

## [4.0.2](https://github.com/cowprotocol/cowswap/compare/events-v4.0.1...events-v4.0.2) (2026-03-19)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.1.0

## [4.0.1](https://github.com/cowprotocol/cowswap/compare/events-v4.0.0...events-v4.0.1) (2026-03-18)

### 🐛 Bug Fixes

- update libs publising and bundling ([#7173](https://github.com/cowprotocol/cowswap/issues/7173)) ([e3bc5f1](https://github.com/cowprotocol/cowswap/commit/e3bc5f179124c11590a992789db43d912f8ee4a6))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 4.0.1

## [4.0.0](https://github.com/cowprotocol/cowswap/compare/events-v3.4.0...events-v4.0.0) (2026-03-11)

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

## [3.4.0](https://github.com/cowprotocol/cowswap/compare/events-v3.3.2...events-v3.4.0) (2026-03-10)

### ✨ Features

- integrate non-evm sdk changes ([#7085](https://github.com/cowprotocol/cowswap/issues/7085)) ([674602e](https://github.com/cowprotocol/cowswap/commit/674602e19bd97197a98733da51cda186d256384e))

### 🐛 Bug Fixes

- use correct amounts to sign instead of afterSlippage ([#7022](https://github.com/cowprotocol/cowswap/issues/7022)) ([b1020c4](https://github.com/cowprotocol/cowswap/commit/b1020c44615b49c5f05f0a6dcf0d21b96b628846))

### 🔧 Miscellaneous

- **release:** 2026-03-04 ([5612b59](https://github.com/cowprotocol/cowswap/commit/5612b59d690f9081e62d9efc5ea80774428f0366))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.4.0

## [3.3.2](https://github.com/cowprotocol/cowswap/compare/events-v3.3.1...events-v3.3.2) (2026-02-25)

### 🔧 Miscellaneous

- main -&gt; dev ([9c6611e](https://github.com/cowprotocol/cowswap/commit/9c6611e90a4b23e23f6aaadc513de3c6d7f3b562))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.3.2

## [3.3.1](https://github.com/cowprotocol/cowswap/compare/events-v3.3.0...events-v3.3.1) (2026-02-24)

### 🔧 Miscellaneous

- merge main into dev 23 02 ([#7062](https://github.com/cowprotocol/cowswap/issues/7062)) ([ac48c9c](https://github.com/cowprotocol/cowswap/commit/ac48c9c83284c6228ba71392edc1c1e0483b53ff))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.3.1

## [3.3.0](https://github.com/cowprotocol/cowswap/compare/events-v3.2.0...events-v3.3.0) (2026-02-20)

### ✨ Features

- **chains:** disable Lens and support deprecating networks ([#7028](https://github.com/cowprotocol/cowswap/issues/7028)) ([c12d6c2](https://github.com/cowprotocol/cowswap/commit/c12d6c21ad69258c587378add9da86d72ff755b2))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.3.0

## [3.2.0](https://github.com/cowprotocol/cowswap/compare/events-v3.1.0...events-v3.2.0) (2026-02-13)

### ✨ Features

- replace toLowerCase on getAddressKey ([#6866](https://github.com/cowprotocol/cowswap/issues/6866)) ([a41b23c](https://github.com/cowprotocol/cowswap/commit/a41b23c4384cdbcde9534abcdde37441121381e7))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.2.0

## [3.1.0](https://github.com/cowprotocol/cowswap/compare/events-v3.0.1...events-v3.1.0) (2026-02-05)

### ✨ Features

- **analytics:** 1 - enhance order lifecycle analytics ([#6402](https://github.com/cowprotocol/cowswap/issues/6402)) ([4e12fbf](https://github.com/cowprotocol/cowswap/commit/4e12fbf3a78a777445fbf5841c79ce5f14afb815))
- **trade:** upload appData to IPFS before signing ([#6922](https://github.com/cowprotocol/cowswap/issues/6922)) ([cb94104](https://github.com/cowprotocol/cowswap/commit/cb9410470c549bd5453a7933a0a224ba706ec2c2))

### 🔧 Miscellaneous

- update sdk ([a20814b](https://github.com/cowprotocol/cowswap/commit/a20814b7caf16f495cd0292d5f3469bc552e4d97))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.1.0

## [3.0.1](https://github.com/cowprotocol/cowswap/compare/events-v3.0.0...events-v3.0.1) (2026-02-02)

### Bug Fixes

- **protocol-fee:** support decimals in protocol fee ([#6948](https://github.com/cowprotocol/cowswap/issues/6948)) ([a572bbe](https://github.com/cowprotocol/cowswap/commit/a572bbe2899b0a48b2c0891922442a4420f6c3ef))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.0.1

## [3.0.0](https://github.com/cowprotocol/cowswap/compare/events-v2.1.0...events-v3.0.0) (2026-01-28)

### ⚠ BREAKING CHANGES

- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847))

### Features

- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847)) ([1c5d115](https://github.com/cowprotocol/cowswap/commit/1c5d11516d0ddb997b0ebbb4eee4adcb491204a4))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped to 3.0.0

## [2.1.0](https://github.com/cowprotocol/cowswap/compare/events-v2.0.2...events-v2.1.0) (2025-12-24)

### Features

- **bridge:** enable Near bridge provider for smart-contract wallets ([#6618](https://github.com/cowprotocol/cowswap/issues/6618)) ([0da32ab](https://github.com/cowprotocol/cowswap/commit/0da32abcd12183396870055f3cf92bc7b53002a3))

## [2.0.2](https://github.com/cowprotocol/cowswap/compare/events-v2.0.1...events-v2.0.2) (2025-12-16)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped from ^2.1.0 to ^2.1.1

## [2.0.1](https://github.com/cowprotocol/cowswap/compare/events-v2.0.0...events-v2.0.1) (2025-11-24)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/types bumped from ^1.2.0 to ^2.1.0

## [2.0.0](https://github.com/cowprotocol/cowswap/compare/events-v1.7.0...events-v2.0.0) (2025-09-12)

### ⚠ BREAKING CHANGES

- add cow-sdk v7 ([#6165](https://github.com/cowprotocol/cowswap/issues/6165))

### Features

- add cow-sdk v7 ([#6165](https://github.com/cowprotocol/cowswap/issues/6165)) ([46d7afe](https://github.com/cowprotocol/cowswap/commit/46d7afeab94c172dbad975f39b25033abd966498))

## [1.7.0](https://github.com/cowprotocol/cowswap/compare/events-v1.6.1...events-v1.7.0) (2025-07-30)

### Features

- **bridge:** adjust snackbars for bridge orders ([#5977](https://github.com/cowprotocol/cowswap/issues/5977)) ([4d41d5b](https://github.com/cowprotocol/cowswap/commit/4d41d5baac8fd02481173e533110dc309adee8c3))

## [1.6.1](https://github.com/cowprotocol/cowswap/compare/events-v1.6.0...events-v1.6.1) (2025-05-19)

### Bug Fixes

- **dev-deps-update:** bump the dev-deps group with 76 updates ([#5663](https://github.com/cowprotocol/cowswap/issues/5663)) ([552b349](https://github.com/cowprotocol/cowswap/commit/552b349f53762a01ccf008e9a2083248424cbafa))

## [1.6.0](https://github.com/cowprotocol/cowswap/compare/events-v1.5.0...events-v1.6.0) (2025-03-27)

### Features

- enhance event tracking and analytics integration ([#5507](https://github.com/cowprotocol/cowswap/issues/5507)) ([39ea64d](https://github.com/cowprotocol/cowswap/commit/39ea64d7e7c7fe908327590b998bf6efc82c1b07))

## [1.5.0](https://github.com/cowprotocol/cowswap/compare/events-v1.4.1...events-v1.5.0) (2024-09-30)

### Features

- **hooks-store:** support iframe hook-dapps ([#4885](https://github.com/cowprotocol/cowswap/issues/4885)) ([5116f29](https://github.com/cowprotocol/cowswap/commit/5116f296a0e4866d0a51a806b7abe55e809d26e9))

## [1.4.1](https://github.com/cowprotocol/cowswap/compare/events-v1.4.0...events-v1.4.1) (2024-09-17)

### Bug Fixes

- **libs:** fix import error on multiple libs ([#4869](https://github.com/cowprotocol/cowswap/issues/4869)) ([8cfd70b](https://github.com/cowprotocol/cowswap/commit/8cfd70b6000a1a021b76ad1f924829cb42cb2bcd))

## [1.4.0](https://github.com/cowprotocol/cowswap/compare/events-v1.3.0...events-v1.4.0) (2024-07-12)

### Features

- hook store & hook Dapps 🪝 ([#4652](https://github.com/cowprotocol/cowswap/issues/4652)) ([b38321e](https://github.com/cowprotocol/cowswap/commit/b38321e0665e1ad5f0633868f8934128601ad313))

## [1.3.0](https://github.com/cowprotocol/cowswap/compare/events-v1.2.0...events-v1.3.0) (2024-04-15)

### Features

- **events:** fire on-chain transactions events ([#4045](https://github.com/cowprotocol/cowswap/issues/4045)) ([362b937](https://github.com/cowprotocol/cowswap/commit/362b9371e8d0ad09ea5501e5a58608c28eb5cf43))
- **widget:** add events module ([#3812](https://github.com/cowprotocol/cowswap/issues/3812)) ([cc3e5cc](https://github.com/cowprotocol/cowswap/commit/cc3e5ccc4c08e3e8178f4163b94ba9a0b40d349f))
- **widget:** create event emitter and typed events ([#3813](https://github.com/cowprotocol/cowswap/issues/3813)) ([f94ee16](https://github.com/cowprotocol/cowswap/commit/f94ee16167c75958f298021dad2a4e0129807ce5))
- **widget:** emit post order events ([#3819](https://github.com/cowprotocol/cowswap/issues/3819)) ([0df62ec](https://github.com/cowprotocol/cowswap/commit/0df62ec3679da1841e07f85292a5de5faab74cab))
- **widget:** implement all listeners and fix types ([#3817](https://github.com/cowprotocol/cowswap/issues/3817)) ([11a7226](https://github.com/cowprotocol/cowswap/commit/11a7226a5d3811139e784fe668ee2eebf2167a38))
- **widget:** make the event emitter global, kill react context ([#3838](https://github.com/cowprotocol/cowswap/issues/3838)) ([41e1a67](https://github.com/cowprotocol/cowswap/commit/41e1a67a74b8a26b3a02259c3fd4f88cf800d1e1))
- **widget:** misc to address issues and comments ([#3827](https://github.com/cowprotocol/cowswap/issues/3827)) ([ef83a5a](https://github.com/cowprotocol/cowswap/commit/ef83a5ad520d072ebf4f2cccde5fcfd0c1d88cd2))
- **widget:** optimise widget updates ([#3822](https://github.com/cowprotocol/cowswap/issues/3822)) ([d1a1e7d](https://github.com/cowprotocol/cowswap/commit/d1a1e7d05a1fed94dece9afbbc65f43af1a4f748))
- **widget:** post event messages to the iFrame ([#3820](https://github.com/cowprotocol/cowswap/issues/3820)) ([1c6466e](https://github.com/cowprotocol/cowswap/commit/1c6466e1b692f339746107657ec1fcbcc8934f8d))
- **widget:** subscribe to cow events (from iframe) ([#3816](https://github.com/cowprotocol/cowswap/issues/3816)) ([c3b8104](https://github.com/cowprotocol/cowswap/commit/c3b810435a6e64b12d28aac12cf785eef52f6531))

### Bug Fixes

- remove outdated transactions ([#4062](https://github.com/cowprotocol/cowswap/issues/4062)) ([9fc63ed](https://github.com/cowprotocol/cowswap/commit/9fc63ed73b6b79f3df126b2f86ccdef3d2b817df))
- **widget:** send trade params to widget integrator ([#4196](https://github.com/cowprotocol/cowswap/issues/4196)) ([0036a6b](https://github.com/cowprotocol/cowswap/commit/0036a6b3cd8ac8015a4271ea3477232d1a4e180d))

## [1.2.0](https://github.com/cowprotocol/cowswap/compare/events-v1.0.0...events-v1.2.0) (2024-04-11)

### Bug Fixes

- remove outdated transactions ([#4062](https://github.com/cowprotocol/cowswap/issues/4062)) ([9fc63ed](https://github.com/cowprotocol/cowswap/commit/9fc63ed73b6b79f3df126b2f86ccdef3d2b817df))
- **widget:** send trade params to widget integrator ([#4196](https://github.com/cowprotocol/cowswap/issues/4196)) ([0036a6b](https://github.com/cowprotocol/cowswap/commit/0036a6b3cd8ac8015a4271ea3477232d1a4e180d))

## 1.0.0 (2024-03-29)

### Features

- **events:** fire on-chain transactions events ([#4045](https://github.com/cowprotocol/cowswap/issues/4045)) ([362b937](https://github.com/cowprotocol/cowswap/commit/362b9371e8d0ad09ea5501e5a58608c28eb5cf43))
- **widget:** add events module ([#3812](https://github.com/cowprotocol/cowswap/issues/3812)) ([cc3e5cc](https://github.com/cowprotocol/cowswap/commit/cc3e5ccc4c08e3e8178f4163b94ba9a0b40d349f))
- **widget:** create event emitter and typed events ([#3813](https://github.com/cowprotocol/cowswap/issues/3813)) ([f94ee16](https://github.com/cowprotocol/cowswap/commit/f94ee16167c75958f298021dad2a4e0129807ce5))
- **widget:** emit post order events ([#3819](https://github.com/cowprotocol/cowswap/issues/3819)) ([0df62ec](https://github.com/cowprotocol/cowswap/commit/0df62ec3679da1841e07f85292a5de5faab74cab))
- **widget:** implement all listeners and fix types ([#3817](https://github.com/cowprotocol/cowswap/issues/3817)) ([11a7226](https://github.com/cowprotocol/cowswap/commit/11a7226a5d3811139e784fe668ee2eebf2167a38))
- **widget:** make the event emitter global, kill react context ([#3838](https://github.com/cowprotocol/cowswap/issues/3838)) ([41e1a67](https://github.com/cowprotocol/cowswap/commit/41e1a67a74b8a26b3a02259c3fd4f88cf800d1e1))
- **widget:** misc to address issues and comments ([#3827](https://github.com/cowprotocol/cowswap/issues/3827)) ([ef83a5a](https://github.com/cowprotocol/cowswap/commit/ef83a5ad520d072ebf4f2cccde5fcfd0c1d88cd2))
- **widget:** optimise widget updates ([#3822](https://github.com/cowprotocol/cowswap/issues/3822)) ([d1a1e7d](https://github.com/cowprotocol/cowswap/commit/d1a1e7d05a1fed94dece9afbbc65f43af1a4f748))
- **widget:** post event messages to the iFrame ([#3820](https://github.com/cowprotocol/cowswap/issues/3820)) ([1c6466e](https://github.com/cowprotocol/cowswap/commit/1c6466e1b692f339746107657ec1fcbcc8934f8d))
- **widget:** subscribe to cow events (from iframe) ([#3816](https://github.com/cowprotocol/cowswap/issues/3816)) ([c3b8104](https://github.com/cowprotocol/cowswap/commit/c3b810435a6e64b12d28aac12cf785eef52f6531))
