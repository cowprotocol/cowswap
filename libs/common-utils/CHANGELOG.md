# Changelog

## [4.2.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v4.1.2...common-utils-v4.2.0) (2026-12-25)

### Minor Changes

- feat(solana): set the compute budget on self-paid transactions (#8750)

### Patch Changes

- fix(glamsterdam): update account proxy gas estimation (#8859)

- Updated dependencies []:
  - @cowprotocol/common-const@4.3.0
  - @cowprotocol/currency@2.2.2
  - @cowprotocol/types@5.1.3

## [4.1.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v4.1.1...common-utils-v4.1.2) (2026-12-21)

### Patch Changes

- fix: replace local getOrderByUids with SDK version (#8815)

- fix: sdk upgrade - bungee read only, orderbook api returning always LIMIT (#8831)

- Updated dependencies []:
  - @cowprotocol/common-const@4.2.1
  - @cowprotocol/currency@2.2.1
  - @cowprotocol/types@5.1.2

## [4.1.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v4.1.0...common-utils-v4.1.1) (2026-12-15)

### Patch Changes

- fix(i18n): internationalization pt3 - fix more strings (#8776)

- fix(i18n): internationalization pt2 - make more stuff translatable (#8766)

- Updated dependencies []:
  - @cowprotocol/common-const@4.2.0
  - @cowprotocol/currency@2.2.0
  - @cowprotocol/types@5.1.1

## [4.1.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v4.0.0...common-utils-v4.1.0) (2026-12-10)

### Minor Changes

- feat: bump sdk to latest (#8787)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@4.1.0
  - @cowprotocol/currency@2.1.0
  - @cowprotocol/types@5.1.0

## [4.0.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.24.1...common-utils-v4.0.0) (2026-12-08)

### Major Changes

- feat(chains)!: remove Linea (#8753)

### Minor Changes

- feat(widget): add Solana support for standalone (#8680)

- feat(solana): name the quote an on-chain order came from (#8719)

- feat: Get next canonical batch time from backend API (#8670)

- feat: Calculate savings from quote data when possible (#8737)

- feat(captcha): handle captcha/quote rate limiting (#8716)

- feat(captcha): show captcha modal outside of trade form (#8745)

- feat(sentry): tag order errors with orderUid, quoteId and appCode (#8743)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@4.0.0
  - @cowprotocol/currency@2.0.0
  - @cowprotocol/types@5.0.0

## [3.24.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.24.0...common-utils-v3.24.1) (2026-12-01)

### Patch Changes

- fix(sdk): bump sdk to latest (#8733)

- Updated dependencies []:
  - @cowprotocol/common-const@3.26.1
  - @cowprotocol/currency@1.11.1
  - @cowprotocol/types@4.16.1

## [3.24.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.23.2...common-utils-v3.24.0) (2026-11-30)

### Minor Changes

- feat: include captcha into all BFF requests (#8673)

## [3.23.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.23.1...common-utils-v3.23.2) (2026-11-25)

### Patch Changes

- fix(utm): emit utm_source instead of utm\_\_source on cow.fi links (#8543)

- fix(rwa): medium bugs of the RWA UI backlog (#8661)

- Updated dependencies []:
  - @cowprotocol/common-const@3.26.0

## [3.23.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.23.0...common-utils-v3.23.1) (2026-11-19)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.25.0

## [3.23.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.22.4...common-utils-v3.23.0) (2026-11-18)

### Minor Changes

- feat: update SDK versions with updated near token lists (#8660)

- feat(solana): support custom recipients (#8592)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.24.0
  - @cowprotocol/currency@1.11.0
  - @cowprotocol/types@4.16.0

## [3.22.4](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.22.3...common-utils-v3.22.4) (2026-11-16)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.23.0

## [3.22.3](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.22.2...common-utils-v3.22.3) (2026-11-13)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.22.0

## [3.22.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.22.1...common-utils-v3.22.2) (2026-11-13)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.21.0

## [3.22.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.22.0...common-utils-v3.22.1) (2026-11-11)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.20.0
  - @cowprotocol/types@4.15.1

## [3.22.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.21.2...common-utils-v3.22.0) (2026-11-10)

### Minor Changes

- feat(solana): report order submission failures under one sentry scope (#8525)

- feat(networks): networks update (#8456)

- feat(solana): pass appData to quote (#8509)

### Patch Changes

- fix(solana): use SDK for quote costs breakdown (#8522)

- fix(wallet): display custom message for rpc internal error (#8515)

- Updated dependencies []:
  - @cowprotocol/common-const@3.19.0
  - @cowprotocol/currency@1.10.0
  - @cowprotocol/types@4.15.0

## [3.21.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.21.1...common-utils-v3.21.2) (2026-11-05)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8452)

- fix(widget): display widget provider error in the UI (#8462)

- Updated dependencies []:
  - @cowprotocol/common-const@3.18.0
  - @cowprotocol/currency@1.9.2
  - @cowprotocol/types@4.14.2

## [3.21.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.21.0...common-utils-v3.21.1) (2026-10-28)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.1

## [3.21.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.20.1...common-utils-v3.21.0) (2026-10-28)

### Minor Changes

- feat: wait for cows alpha (#8393)

- feat: simple price chart (#8305)

### Patch Changes

- fix(balances): stop sending ipfs token lists to the balances watcher (#8441)

- fix(widget): display widget provider error in the UI

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.0

## [3.20.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.20.0...common-utils-v3.20.1) (2026-10-27)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8474)

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.1
  - @cowprotocol/currency@1.9.1
  - @cowprotocol/types@4.14.1

## [3.20.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.19.0...common-utils-v3.20.0) (2026-10-21)

### Minor Changes

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat(solana): explain token-2022 transfer fee (#8423)

- feat(rwa): skeleton app (#8248)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.0
  - @cowprotocol/currency@1.9.0
  - @cowprotocol/types@4.14.0

## [3.19.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.18.0...common-utils-v3.19.0) (2026-10-14)

### Minor Changes

- feat: bump sdk + support tokens 2022 (#8315)

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat: solana settlement 0.5 (#8345)

### Patch Changes

- fix(solana): support expired order (#8298)

- fix: create fee calculator for sol instructions to predict lack of so… (#8224)

- Updated dependencies []:
  - @cowprotocol/common-const@3.15.0
  - @cowprotocol/currency@1.8.0
  - @cowprotocol/types@4.13.0

## [3.18.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.17.0...common-utils-v3.18.0) (2026-10-06)

### Minor Changes

- feat(solana): add sponsored orders (#8200)

- feat(solana): migration to v0.4 (#8188)

- feat(solana): use cow quote API and suggested slippage (#8195)

- feat: bump sdk + rename transaction -> partiallySignedTx (#8267)

### Patch Changes

- fix(solana): add solana native token icon (#8262)

- Updated dependencies []:
  - @cowprotocol/common-const@3.14.0
  - @cowprotocol/currency@1.7.0
  - @cowprotocol/types@4.12.0

## [3.17.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.16.0...common-utils-v3.17.0) (2026-09-23)

### Minor Changes

- feat: show twaps in explorer (#8129)

- feat(solana): apply user slippage from settings (#8164)

- feat(cow-fi): add Resources section for programmatic CMS content (#7846)

- feat: add TWAP confirmation box (#8120)

### Patch Changes

- fix(common-utils): forward original arguments in debounce (#7920)

- fix: show explorer link on solana notifications popups (#8135)

- Updated dependencies []:
  - @cowprotocol/common-const@3.13.0
  - @cowprotocol/currency@1.6.0
  - @cowprotocol/types@4.11.0

## [3.16.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.15.1...common-utils-v3.16.0) (2026-09-15)

### Minor Changes

- feat(solana): process order fulfillment (#8127)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.12.0

## [3.15.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.15.0...common-utils-v3.15.1) (2026-09-11)

### Patch Changes

- fix: properly prevent solana recipient addresses on evm (#8139)

## [3.15.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.14.0...common-utils-v3.15.0) (2026-09-09)

### Minor Changes

- feat(solana): fetch quote from Jupiter (#8075)

### Patch Changes

- fix(solana): derive pda address from sdk from program id (#8103)

- fix(default-tokens): update Gnosis USDC to USDC.e (#8072)

- fix(tokens): support solana address format (#8099)

- fix: handle widgetCustomTokens parameter (#7999)

- Updated dependencies []:
  - @cowprotocol/common-const@3.11.0
  - @cowprotocol/currency@1.5.0
  - @cowprotocol/types@4.10.0

## [3.14.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.13.0...common-utils-v3.14.0) (2026-09-03)

### Minor Changes

- feat(sdk): bump to latest sdk packages (#8054)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.10.0
  - @cowprotocol/currency@1.4.0
  - @cowprotocol/types@4.9.0

## [3.13.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.12.0...common-utils-v3.13.0) (2026-08-12)

### Minor Changes

- feat: twap for EOAs order history (#7880)

### Patch Changes

- fix(eth-flow): show short friendly message on insufficient ETH for gas (#7977)

- Updated dependencies []:
  - @cowprotocol/common-const@3.9.0

## [3.12.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.11.0...common-utils-v3.12.0) (2026-08-05)

### Minor Changes

- feat(balances): track delegations for Solana (#7903)

- feat(solana): wrap and unwrap flow (#7939)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.8.0
  - @cowprotocol/currency@1.3.0
  - @cowprotocol/types@4.8.0

## [3.11.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.10.0...common-utils-v3.11.0) (2026-07-30)

### Minor Changes

- feat: reserve chain-specific native amount for max sell (#7841)

- feat: introduce separate branches for Safe vs EOA TWAP (#7851)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/types@4.7.0
  - @cowprotocol/common-const@3.7.1

## [3.10.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.9.0...common-utils-v3.10.0) (2026-07-28)

### Minor Changes

- feat: track captcha analytics (#7822)

- feat(solana): switch between EVM/non-EVM chains (#7848)

- feat: use a single getPublicClient util (#7870)

### Patch Changes

- fix(bridge): fix bridge fee displaying (#7893)

- fix(bridging): update bungee cctp to cctp-v2 (#7155)

- Updated dependencies []:
  - @cowprotocol/types@4.6.0
  - @cowprotocol/common-const@3.7.0
  - @cowprotocol/currency@1.2.2

## [3.9.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.8.1...common-utils-v3.9.0) (2026-07-22)

### Minor Changes

- feat: track captcha analytics (#7822)

## [3.8.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.8.0...common-utils-v3.8.1) (2026-07-17)

### Patch Changes

- fix: widget configurator with safe (#7807)

- fix: quote loading for walletconnect (#7742)

- fix(errors): show friendly message when wallet rejects order signing (#7781)

- fix(common-utils): anchor getIntOrFloat regex to full string (#7813)

## [3.8.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.7.0...common-utils-v3.8.0) (2026-07-08)

### Minor Changes

- feat(wallet): add Solana to available networks (#7709)

- feat: handle rate limiting in safe api calls (#7729)

### Patch Changes

- fix(twap): approve prod vault relayer regardless of environment (#7695)

- fix: harden frontend security entrypoints (#7601)

- fix: validate cow-fi CMS inputs and revalidation flows (#7618)

- Updated dependencies []:
  - @cowprotocol/common-const@3.6.0

## [3.7.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.6.1...common-utils-v3.7.0) (2026-06-25)

### Minor Changes

- feat: Widget Configurator Revamp (#7604)

### Patch Changes

- fix: tighten cow-fi content links and remote token parsing (#7619)

## [3.6.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.6.0...common-utils-v3.6.1) (2026-06-23)

### Patch Changes

- fix: fix near bridging (#7716)

- Updated dependencies []:
  - @cowprotocol/common-const@3.5.1
  - @cowprotocol/currency@1.2.1
  - @cowprotocol/types@4.5.1

## [3.6.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.5.0...common-utils-v3.6.0) (2026-06-23)

### Minor Changes

- feat: adjust dApp configuration for Solana as supported chain id (#7525)

- feat(bridge): enable sell=buy feature (#7633)

- feat: add balances-watcher integration [pr 1 - interfaces] (#7610)

### Patch Changes

- fix: BTC bridging (#7532)

- fix(explorer): solver info displaying (#7667)

- Updated dependencies []:
  - @cowprotocol/common-const@3.5.0
  - @cowprotocol/currency@1.2.0
  - @cowprotocol/types@4.5.0

## [3.5.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.4.1...common-utils-v3.5.0) (2026-06-08)

### Minor Changes

- feat: pin all versions and harden build (#7450)

- feat(captcha): integrate turnstile for quote requests (#7030)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.4.0
  - @cowprotocol/currency@1.1.0
  - @cowprotocol/types@4.4.0

## [3.4.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.4.0...common-utils-v3.4.1) (2026-05-22)

### Patch Changes

- fix: patch estimated gas value to hex-encode (#7524)

- fix: detect failed onchain TXs (#7421)

- Updated dependencies []:
  - @cowprotocol/common-const@3.3.1
  - @cowprotocol/currency@1.0.1
  - @cowprotocol/types@4.3.2

## 3.4.0

### Minor Changes

- feat: migrate to staging smart-contracts completely (#7482)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.3.0

## [3.3.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.3.1...common-utils-v3.3.2) (2026-05-12)

### 🐛 Bug Fixes

- **widget:** support cow widget with WidgetEthereumProvider ([#7432](https://github.com/cowprotocol/cowswap/issues/7432)) ([021c3c7](https://github.com/cowprotocol/cowswap/commit/021c3c73695113265999aae0c4a1d4dc55d10a71))

### 🧪 Tests

- fix e2e tests after viem migration ([#7336](https://github.com/cowprotocol/cowswap/issues/7336)) ([49c8237](https://github.com/cowprotocol/cowswap/commit/49c82371859cfc50a590b15fff3906b05a1ed609))

## [3.3.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.3.0...common-utils-v3.3.1) (2026-04-22)

### 🐛 Bug Fixes

- take protocol fee into account ([#7385](https://github.com/cowprotocol/cowswap/issues/7385)) ([53057f8](https://github.com/cowprotocol/cowswap/commit/53057f8becaa6cfe9182e2d726471794d03b5775))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.2.1
    - @cowprotocol/types bumped to 4.3.1

## [3.3.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.2.1...common-utils-v3.3.0) (2026-04-16)

### ✨ Features

- bring cow.fi back (sdk) ([#7359](https://github.com/cowprotocol/cowswap/issues/7359)) ([7c19aee](https://github.com/cowprotocol/cowswap/commit/7c19aee0e0ec06ce9e2b657d79323975a62f6bd7))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.2.0
    - @cowprotocol/types bumped to 4.3.0

## [3.2.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.2.0...common-utils-v3.2.1) (2026-04-15)

### 🐛 Bug Fixes

- revert back to cow.fi ([1043485](https://github.com/cowprotocol/cowswap/commit/10434853e5b29991ccf94eb15989ba76449caec3))
- revert back to cow.fi ([5192a14](https://github.com/cowprotocol/cowswap/commit/5192a14f90bc4f8863327d1afa07c97cec25a2d1))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.1.2

## [3.2.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.1.0...common-utils-v3.2.0) (2026-04-15)

### ✨ Features

- **widget:** refactor/improve window.open / deeplink widget logic ([1502fea](https://github.com/cowprotocol/cowswap/commit/1502feafa878d58d3936b427d66ecdd38de217d7))

### 🐛 Bug Fixes

- fix tests and remove debug logs from tests ([ab1fca8](https://github.com/cowprotocol/cowswap/commit/ab1fca88df4c2b32b7fbc731af44bb89e55bf479))

### 🔧 Miscellaneous

- merge main and resolve conflicts ([ed8f113](https://github.com/cowprotocol/cowswap/commit/ed8f113fc11c20e7e0fb84f9282abefa0693f8ab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.1.1
    - @cowprotocol/types bumped to 4.2.1

## [3.1.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.0.4...common-utils-v3.1.0) (2026-04-14)

### ✨ Features

- migrate to cow.finance ([#7330](https://github.com/cowprotocol/cowswap/issues/7330)) ([abedba1](https://github.com/cowprotocol/cowswap/commit/abedba1f1d466fae8858d08a62fff4135b7e4956))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.1.0
    - @cowprotocol/types bumped to 4.2.0

## [3.0.4](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.0.3...common-utils-v3.0.4) (2026-04-08)

### 🐛 Bug Fixes

- **errors:** fix error normalization to include the error code ([#7279](https://github.com/cowprotocol/cowswap/issues/7279)) ([95103ae](https://github.com/cowprotocol/cowswap/commit/95103aedfeb685d7e1e63a434cef9030bec5e3b8))

### 🔧 Miscellaneous

- merge main into dev 2026 04 07 ([59427c8](https://github.com/cowprotocol/cowswap/commit/59427c8b8153f29370889a48aa64d4300d3261f4))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.4
    - @cowprotocol/types bumped to 4.1.2

## [3.0.3](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.0.2...common-utils-v3.0.3) (2026-04-07)

### 🐛 Bug Fixes

- fix bridging for affiliates ([#7263](https://github.com/cowprotocol/cowswap/issues/7263)) ([26f1ea4](https://github.com/cowprotocol/cowswap/commit/26f1ea451aa07f6e2d8bcb9918b95771150fac3b))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.3
    - @cowprotocol/types bumped to 4.1.1

## [3.0.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.0.1...common-utils-v3.0.2) (2026-03-19)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.2
    - @cowprotocol/types bumped to 4.1.0

## [3.0.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v3.0.0...common-utils-v3.0.1) (2026-03-18)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.1
    - @cowprotocol/types bumped to 4.0.1

## [3.0.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.4.0...common-utils-v3.0.0) (2026-03-11)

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
    - @cowprotocol/types bumped to 4.0.0

## [2.4.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.3.2...common-utils-v2.4.0) (2026-03-10)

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
    - @cowprotocol/common-const bumped to 2.4.0
    - @cowprotocol/types bumped to 3.4.0

## [2.3.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.3.1...common-utils-v2.3.2) (2026-02-25)

### 🔧 Miscellaneous

- main -&gt; dev ([9c6611e](https://github.com/cowprotocol/cowswap/commit/9c6611e90a4b23e23f6aaadc513de3c6d7f3b562))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.3.2
    - @cowprotocol/types bumped to 3.3.2

## [2.3.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.3.0...common-utils-v2.3.1) (2026-02-24)

### 🔧 Miscellaneous

- merge main into dev 23 02 ([#7062](https://github.com/cowprotocol/cowswap/issues/7062)) ([ac48c9c](https://github.com/cowprotocol/cowswap/commit/ac48c9c83284c6228ba71392edc1c1e0483b53ff))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.3.1
    - @cowprotocol/types bumped to 3.3.1

## [2.3.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.2.2...common-utils-v2.3.0) (2026-02-20)

### ✨ Features

- **chains:** disable Lens and support deprecating networks ([#7028](https://github.com/cowprotocol/cowswap/issues/7028)) ([c12d6c2](https://github.com/cowprotocol/cowswap/commit/c12d6c21ad69258c587378add9da86d72ff755b2))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.3.0
    - @cowprotocol/types bumped to 3.3.0

## [2.2.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.2.1...common-utils-v2.2.2) (2026-02-17)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.2.2

## [2.2.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.2.0...common-utils-v2.2.1) (2026-02-16)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.2.1

## [2.2.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.1.0...common-utils-v2.2.0) (2026-02-13)

### ✨ Features

- replace toLowerCase on getAddressKey ([#6866](https://github.com/cowprotocol/cowswap/issues/6866)) ([a41b23c](https://github.com/cowprotocol/cowswap/commit/a41b23c4384cdbcde9534abcdde37441121381e7))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.2.0
    - @cowprotocol/types bumped to 3.2.0

## [2.1.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.0.1...common-utils-v2.1.0) (2026-02-05)

### ✨ Features

- **analytics:** 1 - enhance order lifecycle analytics ([#6402](https://github.com/cowprotocol/cowswap/issues/6402)) ([4e12fbf](https://github.com/cowprotocol/cowswap/commit/4e12fbf3a78a777445fbf5841c79ce5f14afb815))
- **trade:** upload appData to IPFS before signing ([#6922](https://github.com/cowprotocol/cowswap/issues/6922)) ([cb94104](https://github.com/cowprotocol/cowswap/commit/cb9410470c549bd5453a7933a0a224ba706ec2c2))

### 🔧 Miscellaneous

- update sdk ([a20814b](https://github.com/cowprotocol/cowswap/commit/a20814b7caf16f495cd0292d5f3469bc552e4d97))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.1.0
    - @cowprotocol/types bumped to 3.1.0

## [2.0.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v2.0.0...common-utils-v2.0.1) (2026-02-02)

### Bug Fixes

- **protocol-fee:** support decimals in protocol fee ([#6948](https://github.com/cowprotocol/cowswap/issues/6948)) ([a572bbe](https://github.com/cowprotocol/cowswap/commit/a572bbe2899b0a48b2c0891922442a4420f6c3ef))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.0.1
    - @cowprotocol/types bumped to 3.0.1

## [2.0.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.27.0...common-utils-v2.0.0) (2026-01-28)

### ⚠ BREAKING CHANGES

- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847))

### Features

- **limit:** load more orders button [#6853](https://github.com/cowprotocol/cowswap/issues/6853) ([b647396](https://github.com/cowprotocol/cowswap/commit/b647396c09f00b878ae06d0b0932c40512c0cba1))
- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847)) ([1c5d115](https://github.com/cowprotocol/cowswap/commit/1c5d11516d0ddb997b0ebbb4eee4adcb491204a4))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.0.0
    - @cowprotocol/types bumped to 3.0.0

## [1.27.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.26.1...common-utils-v1.27.0) (2026-01-26)

### Features

- new token selector ([#6790](https://github.com/cowprotocol/cowswap/issues/6790)) ([ccac201](https://github.com/cowprotocol/cowswap/commit/ccac201c860c66e1374798f712999a5962d1bdd5))

## [1.26.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.26.0...common-utils-v1.26.1) (2026-01-13)

### Bug Fixes

- **swap:** break quote updating loop ([#6819](https://github.com/cowprotocol/cowswap/issues/6819)) ([64f6d34](https://github.com/cowprotocol/cowswap/commit/64f6d348f87579e4b07ee1f6beb8a5d48f4915ec))

## [1.26.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.25.0...common-utils-v1.26.0) (2026-01-09)

### Features

- **trade:** implement consent logic for restricted tokens list ([#6617](https://github.com/cowprotocol/cowswap/issues/6617)) ([14686d1](https://github.com/cowprotocol/cowswap/commit/14686d1c71bae6ceacc14f86679412f06e7297c5))

## [1.25.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.24.0...common-utils-v1.25.0) (2025-12-24)

### Features

- **bridge:** enable Near bridge provider for smart-contract wallets ([#6618](https://github.com/cowprotocol/cowswap/issues/6618)) ([0da32ab](https://github.com/cowprotocol/cowswap/commit/0da32abcd12183396870055f3cf92bc7b53002a3))

## [1.24.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.23.0...common-utils-v1.24.0) (2025-11-24)

### Features

- **bridge:** add Near provider and provider feature-flags ([#6466](https://github.com/cowprotocol/cowswap/issues/6466)) ([c91b17f](https://github.com/cowprotocol/cowswap/commit/c91b17f9c24fef516eee904e51268264b6adff25))
- **i18n:** finish internationalization setup ([#6526](https://github.com/cowprotocol/cowswap/issues/6526)) ([7b596e4](https://github.com/cowprotocol/cowswap/commit/7b596e49b132179152c6b8c5436dc5dd199f7aa8))
- **internationalization:** add internationalization to CoW Swap ([#6198](https://github.com/cowprotocol/cowswap/issues/6198)) ([bec1e54](https://github.com/cowprotocol/cowswap/commit/bec1e54643d9b20a8b6517eae188993e364fed90))

## [1.23.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.22.2...common-utils-v1.23.0) (2025-11-10)

### Features

- **new-chains:** add q4 chains ([#6404](https://github.com/cowprotocol/cowswap/issues/6404)) ([ba4edb0](https://github.com/cowprotocol/cowswap/commit/ba4edb0fdc7b4c700dfeae9023da330d74a9faea))

## [1.22.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.22.1...common-utils-v1.22.2) (2025-10-29)

### Bug Fixes

- **widget:** revert "fix(widget): consider widget when inside an iframe ([#6447](https://github.com/cowprotocol/cowswap/issues/6447))" ([#6452](https://github.com/cowprotocol/cowswap/issues/6452)) ([aaaec55](https://github.com/cowprotocol/cowswap/commit/aaaec5527cbef9a3a11f6d7a79d9b5b03e5c5f6f))

## [1.22.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.22.0...common-utils-v1.22.1) (2025-10-28)

### Bug Fixes

- **widget:** consider widget when inside an iframe ([#6447](https://github.com/cowprotocol/cowswap/issues/6447)) ([9817a4e](https://github.com/cowprotocol/cowswap/commit/9817a4e4d4d648d09366d8a33e9a8874a62f6473))

## [1.22.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.21.1...common-utils-v1.22.0) (2025-10-23)

### Features

- **approve:** adjust partial approves for buy orders ([#6376](https://github.com/cowprotocol/cowswap/issues/6376)) ([5646eae](https://github.com/cowprotocol/cowswap/commit/5646eae9b913c870e105ee44ee18e7abfb9c06a6))

## [1.21.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.21.0...common-utils-v1.21.1) (2025-09-16)

### Bug Fixes

- explorer environments ([#6271](https://github.com/cowprotocol/cowswap/issues/6271)) ([cffe763](https://github.com/cowprotocol/cowswap/commit/cffe763fd99bb2ee2de50146c6a91ad78f8e71e7))

## [1.21.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.20.0...common-utils-v1.21.0) (2025-08-21)

### Features

- **new-networks:** lens and bnb ([#5992](https://github.com/cowprotocol/cowswap/issues/5992)) ([19ac060](https://github.com/cowprotocol/cowswap/commit/19ac060f94088e7a1f6a2a891ef11d2c1ded4525))

## [1.20.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.19.0...common-utils-v1.20.0) (2025-08-07)

### Features

- respect explorer environment for explorer navigation to Swap's … ([#6060](https://github.com/cowprotocol/cowswap/issues/6060)) ([c1d778a](https://github.com/cowprotocol/cowswap/commit/c1d778a56d1fc5facbc743b649af23f7953ee364))

## [1.19.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.18.1...common-utils-v1.19.0) (2025-08-04)

### Features

- update same tokens warning message, address wrapped tokens bug ([#6028](https://github.com/cowprotocol/cowswap/issues/6028)) ([95b9089](https://github.com/cowprotocol/cowswap/commit/95b9089744cd6fd9445e1c2ebd021a86cf3da29a))

## [1.18.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.18.0...common-utils-v1.18.1) (2025-07-30)

### Bug Fixes

- **bridge:** show correct intermedeate token for surplus ([9182f33](https://github.com/cowprotocol/cowswap/commit/9182f331e0cf74a8045eba53111732b2e0c30aa4))
- **bridge:** show correct intermediate token for surplus ([0a20c43](https://github.com/cowprotocol/cowswap/commit/0a20c43cc8ec63138c8f7b5c1aec74feba227c1b))
- do not multicall allowances globally ([#5984](https://github.com/cowprotocol/cowswap/issues/5984)) ([b142199](https://github.com/cowprotocol/cowswap/commit/b14219963baeb2d2fa4a24ded50c6dd74bc58afe))

## [1.18.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.17.1...common-utils-v1.18.0) (2025-07-10)

### Features

- **trade:** slippage config for integrators ([#5906](https://github.com/cowprotocol/cowswap/issues/5906)) ([cbfa3b1](https://github.com/cowprotocol/cowswap/commit/cbfa3b142571df7bdf55919b8ae6df986017aeab))

## [1.17.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.17.0...common-utils-v1.17.1) (2025-07-03)

### Bug Fixes

- **trade:** updating priority balances ([#5884](https://github.com/cowprotocol/cowswap/issues/5884)) ([272cebc](https://github.com/cowprotocol/cowswap/commit/272cebcdf68a07dcc0066402dbd9d729a98d10e7))

## [1.17.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.16.0...common-utils-v1.17.0) (2025-06-20)

### Features

- **auto-slippage:** apply auto slippage for ETH flow ([#5836](https://github.com/cowprotocol/cowswap/issues/5836)) ([5bd3807](https://github.com/cowprotocol/cowswap/commit/5bd38079e73380ee489727bcaff0614b89e24439))
- **new-newtworks:** fixed sort order for chains ([#5856](https://github.com/cowprotocol/cowswap/issues/5856)) ([65c1b36](https://github.com/cowprotocol/cowswap/commit/65c1b36b84b3a1d3570ce574e8d105da048b8c20))

## [1.16.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.15.0...common-utils-v1.16.0) (2025-06-18)

### Features

- **analytics:** enhance UTM handling and analytics readiness checks ([#5779](https://github.com/cowprotocol/cowswap/issues/5779)) ([3fb616c](https://github.com/cowprotocol/cowswap/commit/3fb616cf8f5b5ad7c1736bd095912d692bbf1fd5))

## [1.15.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.14.0...common-utils-v1.15.0) (2025-05-28)

### Features

- **appzi:** disable appzi for Coinbase Wallet ([#5671](https://github.com/cowprotocol/cowswap/issues/5671)) ([381e4b1](https://github.com/cowprotocol/cowswap/commit/381e4b1e8a7b1eec9b99d9d21841c647d66a7420))

## [1.14.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.13.2...common-utils-v1.14.0) (2025-05-19)

### Features

- **bridge:** use real bridge provider ([#5588](https://github.com/cowprotocol/cowswap/issues/5588)) ([63981ab](https://github.com/cowprotocol/cowswap/commit/63981ab03a92e115d967ec482e9fec04abb9d9f5))

### Bug Fixes

- **dev-deps-update:** bump the dev-deps group with 76 updates ([#5663](https://github.com/cowprotocol/cowswap/issues/5663)) ([552b349](https://github.com/cowprotocol/cowswap/commit/552b349f53762a01ccf008e9a2083248424cbafa))

## [1.13.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.13.1...common-utils-v1.13.2) (2025-05-01)

### Bug Fixes

- **twap:** base dai error v2 ([#5658](https://github.com/cowprotocol/cowswap/issues/5658)) ([368926d](https://github.com/cowprotocol/cowswap/commit/368926d566e58e9558799ed7bebd4ae16f2e6ca3))

## [1.13.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.13.0...common-utils-v1.13.1) (2025-03-27)

### Bug Fixes

- **bridge:** fix getIsNativeToken ([#5565](https://github.com/cowprotocol/cowswap/issues/5565)) ([240134e](https://github.com/cowprotocol/cowswap/commit/240134ecf8ed46bd495bad78547b2c120920e1a1))

## [1.13.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.12.0...common-utils-v1.13.0) (2025-03-20)

### Features

- **bridge:** display tokens in selector from bridge provider ([#5489](https://github.com/cowprotocol/cowswap/issues/5489)) ([b5b08ee](https://github.com/cowprotocol/cowswap/commit/b5b08ee8da9c1746bd3b2147444c2090afdf3950))

### Bug Fixes

- **wallets:** disable coinbase in widget mobile ([#5516](https://github.com/cowprotocol/cowswap/issues/5516)) ([7233573](https://github.com/cowprotocol/cowswap/commit/7233573925c164de35017a3c48fc2af00d6106d2))

## [1.12.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.11.0...common-utils-v1.12.0) (2025-03-10)

### Features

- **swap:** unificate swap widget with other trade widgets ([#5443](https://github.com/cowprotocol/cowswap/issues/5443)) ([f8d47da](https://github.com/cowprotocol/cowswap/commit/f8d47da493e0e6203fac3d1c6cc5abe2af1de403))

## [1.11.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.10.0...common-utils-v1.11.0) (2025-02-25)

### Features

- **analytics:** migrate to GTM-based analytics ([#5360](https://github.com/cowprotocol/cowswap/issues/5360)) ([f404d02](https://github.com/cowprotocol/cowswap/commit/f404d0280d9d1d86cc249d70852a5c0ec9827475))

## [1.10.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.9.1...common-utils-v1.10.0) (2025-02-05)

### Features

- **limit-orders:** upgrade and redesign ([#5249](https://github.com/cowprotocol/cowswap/issues/5249)) ([5c868bb](https://github.com/cowprotocol/cowswap/commit/5c868bb794d648363afb88371178ddc35deaf7a7))

## [1.9.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.9.0...common-utils-v1.9.1) (2025-01-30)

### Bug Fixes

- type guard to make sure provider is a JsonRpcProvider ([#5357](https://github.com/cowprotocol/cowswap/issues/5357)) ([6a2e030](https://github.com/cowprotocol/cowswap/commit/6a2e030aa7f88ef207fad8910750b18dcf719503))

## [1.9.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.8.0...common-utils-v1.9.0) (2025-01-29)

### Features

- make useContract chainId aware and handle errors and loading state ([#5352](https://github.com/cowprotocol/cowswap/issues/5352)) ([d66e8ff](https://github.com/cowprotocol/cowswap/commit/d66e8ffc8668ad7563130228fb9bec28ae1d7e7e))

### Bug Fixes

- use provider.send('eth_chainId',[]) to avoid cached values ([#5354](https://github.com/cowprotocol/cowswap/issues/5354)) ([ad34521](https://github.com/cowprotocol/cowswap/commit/ad3452181287acb151b22d541feb156d208db482))

## [1.8.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.7.2...common-utils-v1.8.0) (2024-12-03)

### Features

- **base:** add base chain support ([#5044](https://github.com/cowprotocol/cowswap/issues/5044)) ([4cf0c91](https://github.com/cowprotocol/cowswap/commit/4cf0c91a300d6fcdc026364e74c45e5b2f729f2b))
- improve custom hook validation messages ([#5123](https://github.com/cowprotocol/cowswap/issues/5123)) ([91bab8d](https://github.com/cowprotocol/cowswap/commit/91bab8dc3b124a32790c3bb1955b01dd3a75ea7b))

## [1.7.2](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.7.1...common-utils-v1.7.2) (2024-09-30)

### Bug Fixes

- **amounts-display:** increase precision for small amounts ([#4793](https://github.com/cowprotocol/cowswap/issues/4793)) ([4195c68](https://github.com/cowprotocol/cowswap/commit/4195c68272eb1e7857458ef3f3b34b3a3864ed6b))

## [1.7.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.7.0...common-utils-v1.7.1) (2024-09-05)

### Bug Fixes

- **twap:** don't crash when slippage is 100 ([#4845](https://github.com/cowprotocol/cowswap/issues/4845)) ([f2f092c](https://github.com/cowprotocol/cowswap/commit/f2f092c66050b7fd9f5e7d56cf71d921c974af12))

## [1.7.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.6.1...common-utils-v1.7.0) (2024-08-27)

### Features

- **dynamic-slippage:** add tooltip and change message ([#4819](https://github.com/cowprotocol/cowswap/issues/4819)) ([75a16ac](https://github.com/cowprotocol/cowswap/commit/75a16aca98541b42583399b6aad3a99f7ced3ab7))

## [1.6.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.6.0...common-utils-v1.6.1) (2024-08-14)

### Bug Fixes

- replace cloudflare-ipfs.com with ipfs.io ([#4786](https://github.com/cowprotocol/cowswap/issues/4786)) ([a10df31](https://github.com/cowprotocol/cowswap/commit/a10df31010c34c90cffdad34b69a320a4167e119))

## [1.6.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.5.0...common-utils-v1.6.0) (2024-07-18)

### Features

- refactor and untangle analytics ([#4718](https://github.com/cowprotocol/cowswap/issues/4718)) ([ee396eb](https://github.com/cowprotocol/cowswap/commit/ee396eb1c4ef9a786810ed20b20020b4cb986460))

## [1.5.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.4.1...common-utils-v1.5.0) (2024-07-12)

### Features

- **hooks:** simulate hook transaction via Tenderly ([#4702](https://github.com/cowprotocol/cowswap/issues/4702)) ([19ee90a](https://github.com/cowprotocol/cowswap/commit/19ee90ab37638df29269bd47572898dcc94be8f4))
- **swap:** use smart slippage ([#4649](https://github.com/cowprotocol/cowswap/issues/4649)) ([ebb22ce](https://github.com/cowprotocol/cowswap/commit/ebb22cec497dfc696d32a2fd75ecc17cfd58eb41))

## [1.4.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.4.0...common-utils-v1.4.1) (2024-06-27)

### Bug Fixes

- **ethflow:** prevent ethflow on wrong network ([#4629](https://github.com/cowprotocol/cowswap/issues/4629)) ([2d5f29f](https://github.com/cowprotocol/cowswap/commit/2d5f29f3fe5c456057d19891ad5529d9d5d8d22d))

## [1.4.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.3.0...common-utils-v1.4.0) (2024-06-24)

### Features

- **explorer:** truncated orderId with CSS ([#4557](https://github.com/cowprotocol/cowswap/issues/4557)) ([88b5c06](https://github.com/cowprotocol/cowswap/commit/88b5c061beefdf7866a39a84a940ea01715e9c0b))
- **rebranding:** merge 📦 Big Package "Re-branding" 📦 ([#4543](https://github.com/cowprotocol/cowswap/issues/4543)) ([ce9ab43](https://github.com/cowprotocol/cowswap/commit/ce9ab4317f304c86e3e1ec37825379e427099518))

## [1.3.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.2.0...common-utils-v1.3.0) (2024-06-18)

### Features

- **trade:** sync trade amounts between widgets ([#4521](https://github.com/cowprotocol/cowswap/issues/4521)) ([538bf04](https://github.com/cowprotocol/cowswap/commit/538bf04cc38744af04a719d5f4261f0951a07203))
- **twap:** add partner fee ([#4496](https://github.com/cowprotocol/cowswap/issues/4496)) ([a882522](https://github.com/cowprotocol/cowswap/commit/a88252272229728663941d291a4a3813d90e97a8))

### Bug Fixes

- disable appzi in widget mode ([#4549](https://github.com/cowprotocol/cowswap/issues/4549)) ([b04daf8](https://github.com/cowprotocol/cowswap/commit/b04daf865ff48946d4642c20a08e9cf3ba100494))

## [1.2.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.1.1...common-utils-v1.2.0) (2024-05-29)

### Features

- add support for ERC-3770 on recipient addr ([#4418](https://github.com/cowprotocol/cowswap/issues/4418)) ([3e1732d](https://github.com/cowprotocol/cowswap/commit/3e1732dfb11f2cb4fdb815802e68c1d03af29c80))
- **arbitrum:** add arbitrum_one ([#4407](https://github.com/cowprotocol/cowswap/issues/4407)) ([166e33f](https://github.com/cowprotocol/cowswap/commit/166e33f3c494972738b154cf844584dd78e12c7d))

## [1.1.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.1.0...common-utils-v1.1.1) (2024-04-18)

### Bug Fixes

- **trade:** take time offset into account for quote and order validTo ([#4236](https://github.com/cowprotocol/cowswap/issues/4236)) ([7184ad4](https://github.com/cowprotocol/cowswap/commit/7184ad4655c3ae74fde084e306426fc49a11a360))

## [1.1.0](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.0.1...common-utils-v1.1.0) (2024-04-11)

### Features

- **widget:** use custom sounds in widget ([#4162](https://github.com/cowprotocol/cowswap/issues/4162)) ([0dfd679](https://github.com/cowprotocol/cowswap/commit/0dfd67946a1ed383a5ffeeadee3044e45bd92eb0))

### Bug Fixes

- fix doesTokenMatchSymbolOrAddress app crash ([#4193](https://github.com/cowprotocol/cowswap/issues/4193)) ([721ff31](https://github.com/cowprotocol/cowswap/commit/721ff31a6b052f72073adcfd04717856d8530b2f))
- **recreate:** fix recreate buy amount for pairs with different decimal precision ([#4129](https://github.com/cowprotocol/cowswap/issues/4129)) ([64ebbd5](https://github.com/cowprotocol/cowswap/commit/64ebbd53d22f4c6da052039789485aedf85c35a8))
- sentry error toLowerCase ([#4191](https://github.com/cowprotocol/cowswap/issues/4191)) ([8fd5f19](https://github.com/cowprotocol/cowswap/commit/8fd5f19f5bbb3509212cd5d876c3a83f4330410b))

## [1.0.1](https://github.com/cowprotocol/cowswap/compare/common-utils-v1.0.0...common-utils-v1.0.1) (2024-04-02)

### Bug Fixes

- **april-fools:** revert april fools ([#4116](https://github.com/cowprotocol/cowswap/issues/4116)) ([c8fb7d1](https://github.com/cowprotocol/cowswap/commit/c8fb7d1cb124f154e1b317c3e6fd503a65a12336))

## 1.0.0 (2024-03-29)

### Features

- **appzi:** add appzi triggers for limit orders ([#3676](https://github.com/cowprotocol/cowswap/issues/3676)) ([c20ee4a](https://github.com/cowprotocol/cowswap/commit/c20ee4a70e53bc2889a37d48d61145e4e5a5ee46))
- **appzi:** new appzi survey for limit orders ([#3918](https://github.com/cowprotocol/cowswap/issues/3918)) ([99e004a](https://github.com/cowprotocol/cowswap/commit/99e004ad410aefacfd2090423ef2e480ed48302e))
- **april-fools:** add `I'm Feeling Lucky` ([#4094](https://github.com/cowprotocol/cowswap/issues/4094)) ([895991b](https://github.com/cowprotocol/cowswap/commit/895991bbdaa6fb496483a8c369b1b0f445828db5))
- disable Appzi NPS in widget mode ([#3893](https://github.com/cowprotocol/cowswap/issues/3893)) ([e96c1d0](https://github.com/cowprotocol/cowswap/commit/e96c1d0e86a9cd92e22de195170b27e9997ea916))
- Introduce partner fee ([#3913](https://github.com/cowprotocol/cowswap/issues/3913)) ([dbae7ed](https://github.com/cowprotocol/cowswap/commit/dbae7ed38b690b538d9fbd50e13d04bb199e3437))
- **networks:** support Sepolia ([#3558](https://github.com/cowprotocol/cowswap/issues/3558)) ([ab8b179](https://github.com/cowprotocol/cowswap/commit/ab8b1794fb60da851f3fccdd861ebef4b18df30e))
- remove goerli ([#3735](https://github.com/cowprotocol/cowswap/issues/3735)) ([2eaae50](https://github.com/cowprotocol/cowswap/commit/2eaae5063f1623d03328e4c2a0fb49c7799ff0a3))

### Bug Fixes

- better detection of transaction rejection ([#3907](https://github.com/cowprotocol/cowswap/issues/3907)) ([559f8af](https://github.com/cowprotocol/cowswap/commit/559f8af7e9f956be278e3550b9363530e8dde642))
- disable Christmas theme ([#3582](https://github.com/cowprotocol/cowswap/issues/3582)) ([94643fb](https://github.com/cowprotocol/cowswap/commit/94643fb3ca77aea37b772d823cc48665b441eeaa))
- don't request network switching when no chainId in URl ([#3785](https://github.com/cowprotocol/cowswap/issues/3785)) ([f3eaf6e](https://github.com/cowprotocol/cowswap/commit/f3eaf6e38594cfc9e53c231618f02b9f801c7d9f))
- **eth-flow:** prevent orders with expired quotes ([#3965](https://github.com/cowprotocol/cowswap/issues/3965)) ([f965020](https://github.com/cowprotocol/cowswap/commit/f965020cec5e0901138130e050939cc912ca4fd8))
- **eth-flow:** prevent orders with expired quotes ([#3965](https://github.com/cowprotocol/cowswap/issues/3965)) ([c49cf28](https://github.com/cowprotocol/cowswap/commit/c49cf28bea9f49fe188823db1217c13f67e87411))
- **permit:** presign ([#3698](https://github.com/cowprotocol/cowswap/issues/3698)) ([d1c8f65](https://github.com/cowprotocol/cowswap/commit/d1c8f652aa5f16d71221d29804fdc1de01472797))
- **permit:** report wrong permit to sentry for limit and swap flows ([#3565](https://github.com/cowprotocol/cowswap/issues/3565)) ([7067919](https://github.com/cowprotocol/cowswap/commit/706791978ca2e3412ceb33b5a1ff1ed878dd7f84))
- show nice approval rejection msg ([#3946](https://github.com/cowprotocol/cowswap/issues/3946)) ([01f25c3](https://github.com/cowprotocol/cowswap/commit/01f25c3f2f96dc4255c88c0995c60df3e9e025e4))
- **trade:** unify recipient displaying on confirm screen ([#3877](https://github.com/cowprotocol/cowswap/issues/3877)) ([5a86527](https://github.com/cowprotocol/cowswap/commit/5a8652776cd8d93500532f8881894d3a0d3a5a53))
- **twap:** allow creating orders with 100% slippage ([#3897](https://github.com/cowprotocol/cowswap/issues/3897)) ([05a604d](https://github.com/cowprotocol/cowswap/commit/05a604d0fd92f0ca0295b1ccef0cf4c7725ab24c))
