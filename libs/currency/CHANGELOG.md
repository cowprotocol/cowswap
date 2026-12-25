# Changelog

## [2.2.2](https://github.com/cowprotocol/cowswap/compare/currency-v2.2.1...currency-v2.2.2) (2026-12-25)

### Patch Changes

- fix(glamsterdam): update account proxy gas estimation (#8859)

## [2.2.1](https://github.com/cowprotocol/cowswap/compare/currency-v2.2.0...currency-v2.2.1) (2026-12-21)

### Patch Changes

- fix: replace local getOrderByUids with SDK version (#8815)

- fix: sdk upgrade - bungee read only, orderbook api returning always LIMIT (#8831)

## [2.2.0](https://github.com/cowprotocol/cowswap/compare/currency-v2.1.0...currency-v2.2.0) (2026-12-15)

### Minor Changes

- feat: show wait and save amounts in post-trade confirmation (#8756)

## [2.1.0](https://github.com/cowprotocol/cowswap/compare/currency-v2.0.0...currency-v2.1.0) (2026-12-10)

### Minor Changes

- feat: bump sdk to latest (#8787)

## [2.0.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.11.1...currency-v2.0.0) (2026-12-08)

### Major Changes

- feat(chains)!: remove Linea (#8753)

### Minor Changes

- feat(solana): name the quote an on-chain order came from (#8719)

## [1.11.1](https://github.com/cowprotocol/cowswap/compare/currency-v1.11.0...currency-v1.11.1) (2026-12-01)

### Patch Changes

- fix(sdk): bump sdk to latest (#8733)

## [1.11.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.10.0...currency-v1.11.0) (2026-11-18)

### Minor Changes

- feat: update SDK versions with updated near token lists (#8660)

- feat(solana): support custom recipients (#8592)

## [1.10.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.9.2...currency-v1.10.0) (2026-11-10)

### Minor Changes

- feat(solana): pass appData to quote (#8509)

### Patch Changes

- fix(solana): use SDK for quote costs breakdown (#8522)

## [1.9.2](https://github.com/cowprotocol/cowswap/compare/currency-v1.9.1...currency-v1.9.2) (2026-11-05)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8452)

## [1.9.1](https://github.com/cowprotocol/cowswap/compare/currency-v1.9.0...currency-v1.9.1) (2026-10-27)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8474)

## [1.9.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.8.0...currency-v1.9.0) (2026-10-21)

### Minor Changes

- feat(solana): use own RPC node in Reown with fallback (#8373)

## [1.8.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.7.0...currency-v1.8.0) (2026-10-14)

### Minor Changes

- feat: bump sdk + support tokens 2022 (#8315)

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat: solana settlement 0.5 (#8345)

## [1.7.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.6.0...currency-v1.7.0) (2026-10-06)

### Minor Changes

- feat(solana): add sponsored orders (#8200)

- feat(solana): migration to v0.4 (#8188)

- feat(solana): use cow quote API and suggested slippage (#8195)

- feat: bump sdk + rename transaction -> partiallySignedTx (#8267)

### Patch Changes

- fix(solana): add solana native token icon (#8262)

## [1.6.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.5.0...currency-v1.6.0) (2026-09-23)

### Minor Changes

- feat: show twaps in explorer (#8129)

- feat(solana): apply user slippage from settings (#8164)

## [1.5.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.4.0...currency-v1.5.0) (2026-09-09)

### Minor Changes

- feat(solana): fetch quote from Jupiter (#8075)

### Patch Changes

- fix(solana): derive pda address from sdk from program id (#8103)

## [1.4.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.3.0...currency-v1.4.0) (2026-09-03)

### Minor Changes

- feat(sdk): bump to latest sdk packages (#8054)

## [1.3.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.2.2...currency-v1.3.0) (2026-08-05)

### Minor Changes

- feat(balances): track delegations for Solana (#7903)

## [1.2.2](https://github.com/cowprotocol/cowswap/compare/currency-v1.2.1...currency-v1.2.2) (2026-07-28)

### Patch Changes

- fix(bridge): fix bridge fee displaying (#7893)

- fix(bridging): update bungee cctp to cctp-v2 (#7155)

## [1.2.1](https://github.com/cowprotocol/cowswap/compare/currency-v1.2.0...currency-v1.2.1) (2026-06-23)

### Patch Changes

- fix: fix near bridging (#7716)

## [1.2.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.1.0...currency-v1.2.0) (2026-06-23)

### Minor Changes

- feat: adjust dApp configuration for Solana as supported chain id (#7525)

- feat(bridge): enable sell=buy feature (#7633)

### Patch Changes

- fix: BTC bridging (#7532)

- fix: add toJSON for CurrencyAmount to deserialize orders (#7645)

- fix(explorer): solver info displaying (#7667)

## [1.1.0](https://github.com/cowprotocol/cowswap/compare/currency-v1.0.1...currency-v1.1.0) (2026-06-08)

### Minor Changes

- feat: pin all versions and harden build (#7450)

- feat(captcha): integrate turnstile for quote requests (#7030)

## [1.0.1](https://github.com/cowprotocol/cowswap/compare/currency-v1.0.0...currency-v1.0.1) (2026-05-22)

### Patch Changes

- fix: patch estimated gas value to hex-encode (#7524)

## 1.0.0 (2026-03-19)

### ✨ Features

- publish libs tp npm ([#7191](https://github.com/cowprotocol/cowswap/issues/7191)) ([c6177bb](https://github.com/cowprotocol/cowswap/commit/c6177bb9a8c828c7c3f82aceb6fcef00da15cdcf))
