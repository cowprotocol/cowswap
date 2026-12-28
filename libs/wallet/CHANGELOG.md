# Changelog

## [4.3.0](https://github.com/cowprotocol/cowswap/compare/wallet-v4.2.2...wallet-v4.3.0) (2026-12-25)

### Minor Changes

- feat(widget): support Solana in dapp mode via a host-provided wallet (#8706)

### Patch Changes

- fix(glamsterdam): update account proxy gas estimation (#8859)

- fix(wallet): restore a Solana wallet when the url has no chain (#8861)

- Updated dependencies []:
  - @cowprotocol/common-const@4.3.0
  - @cowprotocol/common-hooks@4.2.1
  - @cowprotocol/common-utils@4.2.0
  - @cowprotocol/core@4.1.3
  - @cowprotocol/currency@2.2.2
  - @cowprotocol/ens@4.1.3
  - @cowprotocol/types@5.1.3
  - @cowprotocol/ui@4.3.1
  - @cowprotocol/iframe-transport@2.4.0
  - @cowprotocol/reown-utils@3.13.3

## [4.2.2](https://github.com/cowprotocol/cowswap/compare/wallet-v4.2.1...wallet-v4.2.2) (2026-12-21)

### Patch Changes

- fix: replace local getOrderByUids with SDK version (#8815)

- fix: sdk upgrade - bungee read only, orderbook api returning always LIMIT (#8831)

- Updated dependencies []:
  - @cowprotocol/common-const@4.2.1
  - @cowprotocol/common-hooks@4.2.0
  - @cowprotocol/common-utils@4.1.2
  - @cowprotocol/core@4.1.2
  - @cowprotocol/currency@2.2.1
  - @cowprotocol/ens@4.1.2
  - @cowprotocol/types@5.1.2
  - @cowprotocol/ui@4.3.0
  - @cowprotocol/iframe-transport@2.3.21

## [4.2.1](https://github.com/cowprotocol/cowswap/compare/wallet-v4.2.0...wallet-v4.2.1) (2026-12-18)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.16.0
  - @cowprotocol/ui@4.2.1

## [4.2.0](https://github.com/cowprotocol/cowswap/compare/wallet-v4.1.0...wallet-v4.2.0) (2026-12-15)

### Minor Changes

- feat: enable wait & save for smart wallets (#8796)

- feat(widget): allow rpc urls to be configured in the widget while on dapp mode (#8771)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.15.0
  - @cowprotocol/common-const@4.2.0
  - @cowprotocol/ui@4.2.0
  - @cowprotocol/common-utils@4.1.1
  - @cowprotocol/currency@2.2.0
  - @cowprotocol/common-hooks@4.1.1
  - @cowprotocol/core@4.1.1
  - @cowprotocol/ens@4.1.1
  - @cowprotocol/types@5.1.1
  - @cowprotocol/iframe-transport@2.3.20

## [4.1.0](https://github.com/cowprotocol/cowswap/compare/wallet-v4.0.0...wallet-v4.1.0) (2026-12-10)

### Minor Changes

- feat: bump sdk to latest (#8787)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@4.1.0
  - @cowprotocol/common-hooks@4.1.0
  - @cowprotocol/common-utils@4.1.0
  - @cowprotocol/core@4.1.0
  - @cowprotocol/currency@2.1.0
  - @cowprotocol/ens@4.1.0
  - @cowprotocol/types@5.1.0
  - @cowprotocol/ui@4.1.0
  - @cowprotocol/iframe-transport@2.3.19

## [4.0.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.23.4...wallet-v4.0.0) (2026-12-08)

### Major Changes

- feat(chains)!: remove Linea (#8753)

### Minor Changes

- feat(widget): add Solana support for standalone (#8680)

- feat(wallet): switch between EVM and Solana without reconnecting (#8732)

- feat(solana): name the quote an on-chain order came from (#8719)

### Patch Changes

- fix(rwa): load the widget on the trade network and keep it on the app's wallet connection (#8717)

- fix(sentry): drop wallet/LaunchDarkly/rejection noise and sample SSE transport errors (#8744)

- Updated dependencies []:
  - @cowprotocol/ui@4.0.0
  - @cowprotocol/common-const@4.0.0
  - @cowprotocol/common-hooks@4.0.0
  - @cowprotocol/common-utils@4.0.0
  - @cowprotocol/core@4.0.0
  - @cowprotocol/currency@2.0.0
  - @cowprotocol/ens@4.0.0
  - @cowprotocol/types@5.0.0
  - @cowprotocol/iframe-transport@2.3.18

## [3.23.4](https://github.com/cowprotocol/cowswap/compare/wallet-v3.23.3...wallet-v3.23.4) (2026-12-01)

### Patch Changes

- fix(sdk): bump sdk to latest (#8733)

- Updated dependencies []:
  - @cowprotocol/common-const@3.26.1
  - @cowprotocol/common-hooks@3.23.1
  - @cowprotocol/common-utils@3.24.1
  - @cowprotocol/core@3.16.4
  - @cowprotocol/currency@1.11.1
  - @cowprotocol/ens@3.13.4
  - @cowprotocol/types@4.16.1
  - @cowprotocol/ui@3.26.2
  - @cowprotocol/iframe-transport@2.3.17

## [3.23.3](https://github.com/cowprotocol/cowswap/compare/wallet-v3.23.2...wallet-v3.23.3) (2026-11-30)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.23.0
  - @cowprotocol/common-utils@3.24.0
  - @cowprotocol/ui@3.26.1
  - @cowprotocol/core@3.16.3
  - @cowprotocol/ens@3.13.3

## [3.23.2](https://github.com/cowprotocol/cowswap/compare/wallet-v3.23.1...wallet-v3.23.2) (2026-11-25)

### Patch Changes

- fix(wallet): report solana rpc failures by outcome (#8690)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.23.2
  - @cowprotocol/common-hooks@3.22.2
  - @cowprotocol/assets@2.14.0
  - @cowprotocol/common-const@3.26.0
  - @cowprotocol/ui@3.26.0
  - @cowprotocol/core@3.16.2
  - @cowprotocol/ens@3.13.2

## [3.23.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.23.0...wallet-v3.23.1) (2026-11-19)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.13.0
  - @cowprotocol/common-const@3.25.0
  - @cowprotocol/ui@3.25.0
  - @cowprotocol/common-hooks@3.22.1
  - @cowprotocol/common-utils@3.23.1
  - @cowprotocol/core@3.16.1
  - @cowprotocol/ens@3.13.1

## [3.23.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.22.2...wallet-v3.23.0) (2026-11-18)

### Minor Changes

- feat: update SDK versions with updated near token lists (#8660)

- feat(graffiti): collaborative graffiti wall (consolidated) (#8560)

- feat(solana): support custom recipients (#8592)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.24.0
  - @cowprotocol/common-hooks@3.22.0
  - @cowprotocol/common-utils@3.23.0
  - @cowprotocol/core@3.16.0
  - @cowprotocol/currency@1.11.0
  - @cowprotocol/ens@3.13.0
  - @cowprotocol/types@4.16.0
  - @cowprotocol/ui@3.24.0
  - @cowprotocol/assets@2.12.0
  - @cowprotocol/iframe-transport@2.3.16

## [3.22.2](https://github.com/cowprotocol/cowswap/compare/wallet-v3.22.1...wallet-v3.22.2) (2026-11-16)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.23.0
  - @cowprotocol/common-hooks@3.21.1
  - @cowprotocol/common-utils@3.22.4
  - @cowprotocol/core@3.15.4
  - @cowprotocol/ens@3.12.4
  - @cowprotocol/ui@3.23.2

## [3.22.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.22.0...wallet-v3.22.1) (2026-11-13)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/ui@3.23.1

## [3.22.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.21.2...wallet-v3.22.0) (2026-11-13)

### Minor Changes

- feat(graffiti): collaborative graffiti wall (consolidated) (#8560)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.11.0
  - @cowprotocol/common-const@3.22.0
  - @cowprotocol/common-hooks@3.21.0
  - @cowprotocol/ui@3.23.0
  - @cowprotocol/common-utils@3.22.3
  - @cowprotocol/core@3.15.3
  - @cowprotocol/ens@3.12.3

## [3.21.2](https://github.com/cowprotocol/cowswap/compare/wallet-v3.21.1...wallet-v3.21.2) (2026-11-13)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/assets@2.10.0
  - @cowprotocol/common-const@3.21.0
  - @cowprotocol/ui@3.22.0
  - @cowprotocol/common-hooks@3.20.1
  - @cowprotocol/common-utils@3.22.2
  - @cowprotocol/core@3.15.2
  - @cowprotocol/ens@3.12.2

## [3.21.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.21.0...wallet-v3.21.1) (2026-11-11)

### Patch Changes

- fix(wallet): patch reown solana adapter to use Ledger (#8442)

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.20.0
  - @cowprotocol/common-const@3.20.0
  - @cowprotocol/types@4.15.1
  - @cowprotocol/ui@3.21.1
  - @cowprotocol/common-utils@3.22.1
  - @cowprotocol/core@3.15.1
  - @cowprotocol/ens@3.12.1
  - @cowprotocol/iframe-transport@2.3.15

## [3.21.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.20.0...wallet-v3.21.0) (2026-11-10)

### Minor Changes

- feat(networks): networks update (#8456)

- feat(solana): pass appData to quote (#8509)

### Patch Changes

- fix(trade): place self-paid solana orders for wallets that reject a foreign fee payer

- fix(solana): use SDK for quote costs breakdown (#8522)

- fix(wallet): display custom message for rpc internal error (#8515)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.22.0
  - @cowprotocol/core@3.15.0
  - @cowprotocol/common-const@3.19.0
  - @cowprotocol/common-hooks@3.19.0
  - @cowprotocol/currency@1.10.0
  - @cowprotocol/ens@3.12.0
  - @cowprotocol/types@4.15.0
  - @cowprotocol/ui@3.21.0
  - @cowprotocol/assets@2.9.0
  - @cowprotocol/iframe-transport@2.3.14

## [3.20.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.19.2...wallet-v3.20.0) (2026-11-05)

### Minor Changes

- feat: last-mile check for restricted addresses in orders and transactions (#8451)

### Patch Changes

- fix(performance): wake countdowns once per displayed second (#8448)

- fix(solana): show quote costs and the price before them (#8452)

- Updated dependencies []:
  - @cowprotocol/assets@2.8.0
  - @cowprotocol/ui@3.20.0
  - @cowprotocol/common-hooks@3.18.0
  - @cowprotocol/common-const@3.18.0
  - @cowprotocol/common-utils@3.21.2
  - @cowprotocol/core@3.14.3
  - @cowprotocol/currency@1.9.2
  - @cowprotocol/ens@3.11.4
  - @cowprotocol/types@4.14.2
  - @cowprotocol/iframe-transport@2.3.13

## [3.19.2](https://github.com/cowprotocol/cowswap/compare/wallet-v3.19.1...wallet-v3.19.2) (2026-11-02)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/core@3.14.2
  - @cowprotocol/ui@3.19.2

## [3.19.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.19.0...wallet-v3.19.1) (2026-10-28)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.1
  - @cowprotocol/common-hooks@3.17.1
  - @cowprotocol/common-utils@3.21.1
  - @cowprotocol/core@3.14.1
  - @cowprotocol/ens@3.11.3
  - @cowprotocol/ui@3.19.1

## [3.19.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.18.1...wallet-v3.19.0) (2026-10-28)

### Minor Changes

- feat(rwa): serve RWA under /rwa in CoW Swap and share wallet connection (#8432)

- feat: replace deprecated hooks with atoms for wallet/safe (#8307)

### Patch Changes

- fix: sync reown network while disconnected (#8404)

- Updated dependencies []:
  - @cowprotocol/common-const@3.17.0
  - @cowprotocol/core@3.14.0
  - @cowprotocol/common-utils@3.21.0
  - @cowprotocol/common-hooks@3.17.0
  - @cowprotocol/ui@3.19.0
  - @cowprotocol/ens@3.11.2

## [3.18.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.18.0...wallet-v3.18.1) (2026-10-27)

### Patch Changes

- fix(solana): show quote costs and the price before them (#8474)

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.1
  - @cowprotocol/common-hooks@3.16.1
  - @cowprotocol/common-utils@3.20.1
  - @cowprotocol/core@3.13.1
  - @cowprotocol/currency@1.9.1
  - @cowprotocol/ens@3.11.1
  - @cowprotocol/types@4.14.1
  - @cowprotocol/ui@3.18.1
  - @cowprotocol/iframe-transport@2.3.12

## [3.18.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.17.0...wallet-v3.18.0) (2026-10-21)

### Minor Changes

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat(solana): disable Solana in widget (#8372)

### Patch Changes

- fix(wallet): fix base wallet connection (#8366)

- Updated dependencies []:
  - @cowprotocol/common-const@3.16.0
  - @cowprotocol/common-hooks@3.16.0
  - @cowprotocol/common-utils@3.20.0
  - @cowprotocol/core@3.13.0
  - @cowprotocol/currency@1.9.0
  - @cowprotocol/ens@3.11.0
  - @cowprotocol/types@4.14.0
  - @cowprotocol/ui@3.18.0
  - @cowprotocol/iframe-transport@2.3.11

## [3.17.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.16.0...wallet-v3.17.0) (2026-10-14)

### Minor Changes

- feat: bump sdk + support tokens 2022 (#8315)

- feat(solana): use own RPC node in Reown with fallback (#8373)

- feat(solana): support WalletConnect connections (#8359)

- feat(solana): disable Solana in widget (#8372)

- feat: solana settlement 0.5 (#8345)

- feat(solana): hide solana wallet connection when alpha networks is off (#8367)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-const@3.15.0
  - @cowprotocol/core@3.12.0
  - @cowprotocol/common-hooks@3.15.0
  - @cowprotocol/common-utils@3.19.0
  - @cowprotocol/currency@1.8.0
  - @cowprotocol/ens@3.10.0
  - @cowprotocol/types@4.13.0
  - @cowprotocol/ui@3.17.0
  - @cowprotocol/iframe-transport@2.3.10

## [3.16.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.15.0...wallet-v3.16.0) (2026-10-06)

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
  - @cowprotocol/common-hooks@3.14.0
  - @cowprotocol/common-utils@3.18.0
  - @cowprotocol/core@3.11.0
  - @cowprotocol/currency@1.7.0
  - @cowprotocol/ens@3.9.0
  - @cowprotocol/types@4.12.0
  - @cowprotocol/iframe-transport@2.3.9

## [3.15.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.14.0...wallet-v3.15.0) (2026-09-29)

### Minor Changes

- feat: update TWAP for EOA quoting to include poll funds gas cost (#8216)

### Patch Changes

- fix: disallow twap for safe imported in rabby (#8250)

- Updated dependencies []:
  - @cowprotocol/ui@3.15.0

## [3.14.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.13.2...wallet-v3.14.0) (2026-09-23)

### Minor Changes

- feat: show twaps in explorer (#8129)

- feat(solana): apply user slippage from settings (#8164)

### Patch Changes

- fix(solana): adjust balancesloading state in token selector (#8167)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.17.0
  - @cowprotocol/ui@3.14.0
  - @cowprotocol/common-const@3.13.0
  - @cowprotocol/common-hooks@3.13.0
  - @cowprotocol/core@3.10.0
  - @cowprotocol/currency@1.6.0
  - @cowprotocol/ens@3.8.0
  - @cowprotocol/types@4.11.0
  - @cowprotocol/iframe-transport@2.3.8

## [3.13.2](https://github.com/cowprotocol/cowswap/compare/wallet-v3.13.1...wallet-v3.13.2) (2026-09-15)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.16.0
  - @cowprotocol/common-const@3.12.0
  - @cowprotocol/common-hooks@3.12.0
  - @cowprotocol/core@3.9.2
  - @cowprotocol/ens@3.7.2
  - @cowprotocol/ui@3.13.2

## [3.13.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.13.0...wallet-v3.13.1) (2026-09-11)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.15.1
  - @cowprotocol/common-hooks@3.11.1
  - @cowprotocol/core@3.9.1
  - @cowprotocol/ens@3.7.1
  - @cowprotocol/ui@3.13.1

## [3.13.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.12.1...wallet-v3.13.0) (2026-09-09)

### Minor Changes

- feat: configure batching & change permit logic check (#8014)

- feat(solana): fetch quote from Jupiter (#8075)

### Patch Changes

- fix(account): handle disconnection of injected wallets after a refresh (#7894)

- fix(solana): derive pda address from sdk from program id (#8103)

- fix(wallet): swallow ConnectorAlreadyConnectedError in widget dapp-mode connect race (#8002)

- fix(wallet): show wallet icon for Base Account connections (#8080)

- Updated dependencies []:
  - @cowprotocol/assets@2.7.0
  - @cowprotocol/ui@3.13.0
  - @cowprotocol/common-const@3.11.0
  - @cowprotocol/common-hooks@3.11.0
  - @cowprotocol/common-utils@3.15.0
  - @cowprotocol/core@3.9.0
  - @cowprotocol/currency@1.5.0
  - @cowprotocol/ens@3.7.0
  - @cowprotocol/types@4.10.0
  - @cowprotocol/iframe-transport@2.3.7

## [3.12.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.12.0...wallet-v3.12.1) (2026-09-07)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/ui@3.12.1

## [3.12.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.11.1...wallet-v3.12.0) (2026-09-03)

### Minor Changes

- feat(sdk): bump to latest sdk packages (#8054)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/core@3.8.0
  - @cowprotocol/common-hooks@3.10.0
  - @cowprotocol/ui@3.12.0
  - @cowprotocol/common-const@3.10.0
  - @cowprotocol/common-utils@3.14.0
  - @cowprotocol/currency@1.4.0
  - @cowprotocol/ens@3.6.0
  - @cowprotocol/types@4.9.0
  - @cowprotocol/iframe-transport@2.3.6

## [3.11.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.11.0...wallet-v3.11.1) (2026-08-12)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/ui@3.11.0
  - @cowprotocol/common-utils@3.13.0
  - @cowprotocol/assets@2.6.0
  - @cowprotocol/common-const@3.9.0
  - @cowprotocol/common-hooks@3.9.1
  - @cowprotocol/core@3.7.1
  - @cowprotocol/ens@3.5.1

## [3.11.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.10.0...wallet-v3.11.0) (2026-08-05)

### Minor Changes

- feat(balances): track delegations for Solana (#7903)

- feat(solana): wrap and unwrap flow (#7939)

### Patch Changes

- fix(wallet): wait for late injected provider before eager reconnect on mobile (#7909)

- fix: use viem's default urls for wallets (#7926)

- fix: set a custom default rpc for sepolia and bnb (#7940)

- Updated dependencies []:
  - @cowprotocol/common-const@3.8.0
  - @cowprotocol/common-hooks@3.9.0
  - @cowprotocol/common-utils@3.12.0
  - @cowprotocol/core@3.7.0
  - @cowprotocol/currency@1.3.0
  - @cowprotocol/ens@3.5.0
  - @cowprotocol/types@4.8.0
  - @cowprotocol/ui@3.10.0
  - @cowprotocol/iframe-transport@2.3.5

## [3.10.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.9.0...wallet-v3.10.0) (2026-07-30)

### Minor Changes

- feat: allow EIP7702 wallets to batch transactions (#7844)

### Patch Changes

- fix(wallet): prevent network switching (#7922)

- fix: allow safes imported in other wallets to use twaps (#7915)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.11.0
  - @cowprotocol/types@4.7.0
  - @cowprotocol/common-hooks@3.8.0
  - @cowprotocol/core@3.6.4
  - @cowprotocol/ens@3.4.7
  - @cowprotocol/ui@3.9.5
  - @cowprotocol/common-const@3.7.1
  - @cowprotocol/iframe-transport@2.3.4

## [3.9.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.8.2...wallet-v3.9.0) (2026-07-28)

### Minor Changes

- feat(solana): switch between EVM/non-EVM chains (#7848)

- feat: use a single getPublicClient util (#7870)

- feat(solana): load token balances (#7850)

### Patch Changes

- fix(bridge): fix bridge fee displaying (#7893)

- fix(bridging): update bungee cctp to cctp-v2 (#7155)

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.7.0
  - @cowprotocol/ui@3.9.4
  - @cowprotocol/types@4.6.0
  - @cowprotocol/common-const@3.7.0
  - @cowprotocol/common-utils@3.10.0
  - @cowprotocol/core@3.6.3
  - @cowprotocol/currency@1.2.2
  - @cowprotocol/ens@3.4.6
  - @cowprotocol/iframe-transport@2.3.3

## [3.8.2](https://github.com/cowprotocol/cowswap/compare/wallet-v3.8.1...wallet-v3.8.2) (2026-07-22)

### Patch Changes

- Updated dependencies []:
  - @cowprotocol/common-utils@3.9.0
  - @cowprotocol/ui@3.9.3
  - @cowprotocol/common-hooks@3.6.1
  - @cowprotocol/core@3.6.2
  - @cowprotocol/ens@3.4.5

## [3.8.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.8.0...wallet-v3.8.1) (2026-07-17)

### Patch Changes

- fix: clear safe info after disconnect (#7858)

- fix: increase wallet capabilities timeout from 5s to 30s (#7855)

- fix: remove safe fallback (#7861)

- fix: widget configurator with safe (#7807)

- fix: quote loading for walletconnect (#7742)

- Updated dependencies []:
  - @cowprotocol/common-hooks@3.6.0
  - @cowprotocol/common-utils@3.8.1
  - @cowprotocol/ui@3.9.2
  - @cowprotocol/core@3.6.1
  - @cowprotocol/ens@3.4.4

## [3.8.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.7.2...wallet-v3.8.0) (2026-07-08)

### Minor Changes

- feat(solana): fetch native SOL balance (#7741)

- feat(wallet): add Solana to available networks (#7709)

- feat(wallet): watch Solana block number (#7710)

- feat: handle rate limiting in safe api calls (#7729)

### Patch Changes

- fix(wallet): guard mobile injected provider (#7757)

- fix: handle injected provider connection issues (#7800)

- fix: add Safe preview/test urls to iframe allowlist (#7784)

- fix(wallet): keep injected provider isolated (#7766)

- fix: Fix wallet detection in widget (#7815)

- Updated dependencies []:
  - @cowprotocol/common-utils@3.8.0
  - @cowprotocol/common-const@3.6.0
  - @cowprotocol/core@3.6.0
  - @cowprotocol/common-hooks@3.5.1
  - @cowprotocol/ens@3.4.3
  - @cowprotocol/ui@3.9.1

## [3.7.2](https://github.com/cowprotocol/cowswap/compare/wallet-v3.7.1...wallet-v3.7.2) (2026-06-25)

### Patch Changes

- fix(wallet): auto connect mobile injected wallet (#7746)

- fix: prevent MetaMask mobile quote button hang

- fix: revert pr 7726 (#7752)

- fix: unblock cowswap production build

- Updated dependencies []:
  - @cowprotocol/assets@2.5.0
  - @cowprotocol/common-hooks@3.5.0
  - @cowprotocol/common-utils@3.7.0
  - @cowprotocol/ui@3.9.0
  - @cowprotocol/ens@3.4.2

## [3.7.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.7.0...wallet-v3.7.1) (2026-06-23)

### Patch Changes

- fix: fix near bridging (#7716)

- Updated dependencies []:
  - @cowprotocol/common-const@3.5.1
  - @cowprotocol/common-hooks@3.4.1
  - @cowprotocol/common-utils@3.6.1
  - @cowprotocol/core@3.5.1
  - @cowprotocol/currency@1.2.1
  - @cowprotocol/ens@3.4.1
  - @cowprotocol/types@4.5.1
  - @cowprotocol/ui@3.8.1
  - @cowprotocol/iframe-transport@2.3.2

## [3.7.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.6.0...wallet-v3.7.0) (2026-06-23)

### Minor Changes

- feat: add basic solana integration (#7587)

- feat: adjust dApp configuration for Solana as supported chain id (#7525)

- feat(bridge): enable sell=buy feature (#7633)

### Patch Changes

- fix(wallet): do not allow other wallets in Safe App (#7678)

- fix(widget): enforce widget connection in dappMode (#7581)

- fix: detect atomic batch support (#7584)

- fix: BTC bridging (#7532)

- fix(explorer): solver info displaying (#7667)

- fix: add safe connector to widget-cfg explicitly (#7660)

- Updated dependencies []:
  - @cowprotocol/common-const@3.5.0
  - @cowprotocol/common-hooks@3.4.0
  - @cowprotocol/common-utils@3.6.0
  - @cowprotocol/core@3.5.0
  - @cowprotocol/currency@1.2.0
  - @cowprotocol/ens@3.4.0
  - @cowprotocol/types@4.5.0
  - @cowprotocol/ui@3.8.0
  - @cowprotocol/iframe-transport@2.3.1

## [3.6.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.5.1...wallet-v3.6.0) (2026-06-16)

### Minor Changes

- feat(wallet): use reown for wallets management (#7639)

## [3.5.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.5.0...wallet-v3.5.1) (2026-06-09)

### Patch Changes

- fix(widget): enforce widget connection in dappMode (#7581)

- Updated dependencies []:
  - @cowprotocol/ui@3.7.1

## [3.5.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.4.1...wallet-v3.5.0) (2026-06-08)

### Minor Changes

- feat: pin all versions and harden build (#7450)

- feat(captcha): integrate turnstile for quote requests (#7030)

- feat(affiliate): trader activity table (#7164)

- feat: evm chains guards (#7552)

### Patch Changes

- fix: fix approve+swap flow in Safe wallet (#7590)

- fix: update dependencies (#7575)

- Updated dependencies []:
  - @cowprotocol/assets@2.4.0
  - @cowprotocol/common-const@3.4.0
  - @cowprotocol/common-hooks@3.3.0
  - @cowprotocol/common-utils@3.5.0
  - @cowprotocol/core@3.4.0
  - @cowprotocol/currency@1.1.0
  - @cowprotocol/ens@3.3.0
  - @cowprotocol/iframe-transport@2.3.0
  - @cowprotocol/types@4.4.0
  - @cowprotocol/ui@3.7.0
  - @cowprotocol/wallet-provider@2.2.0

## 3.4.1

### Patch Changes

- fix: fix brave wallet specific crash (#7603)

## [3.4.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.3.2...wallet-v3.4.0) (2026-05-22)

### Minor Changes

- feat: improve safe wallet detection (#7544)

- feat(wallet): add ConnectWalletButton and isConnectionRestoring state (#7468)

### Patch Changes

- fix: patch estimated gas value to hex-encode (#7524)

- fix(wallet): use Eip6963 info from viem (#7538)

- Updated dependencies []:
  - @cowprotocol/ui@3.6.0
  - @cowprotocol/common-const@3.3.1
  - @cowprotocol/common-hooks@3.2.4
  - @cowprotocol/common-utils@3.4.1
  - @cowprotocol/core@3.3.0
  - @cowprotocol/currency@1.0.1
  - @cowprotocol/ens@3.2.4
  - @cowprotocol/types@4.3.2
  - @cowprotocol/iframe-transport@2.2.6

## 3.3.2

### Patch Changes

- fix: reduce load on RPC nodes (#7523)

- Updated dependencies []:
  - @cowprotocol/iframe-transport@2.2.5
  - @cowprotocol/ui@3.5.0
  - @cowprotocol/common-const@3.3.0
  - @cowprotocol/common-utils@3.4.0
  - @cowprotocol/core@3.2.3
  - @cowprotocol/common-hooks@3.2.3
  - @cowprotocol/ens@3.2.3

## [3.3.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.3.0...wallet-v3.3.1) (2026-05-13)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/iframe-transport bumped to 2.2.4

## [3.3.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.2.1...wallet-v3.3.0) (2026-05-12)

### ✨ Features

- allow smart accounts to use gasless off-chain signing ([#7451](https://github.com/cowprotocol/cowswap/issues/7451)) ([c7a65bc](https://github.com/cowprotocol/cowswap/commit/c7a65bc29269c6837b1fa90b8c3583c23454dd39))

### 🐛 Bug Fixes

- adjusting the wallet capabilities, so it doesn't mess up with metamask smart wallet ([#7455](https://github.com/cowprotocol/cowswap/issues/7455)) ([fcd9bbf](https://github.com/cowprotocol/cowswap/commit/fcd9bbf78e457f0a7a397805e1f744592fee8fcb))
- auto-connect wallet in MetaMask iOS in-app browser on first visit ([d9e4bdd](https://github.com/cowprotocol/cowswap/commit/d9e4bddaa96dc2052dec4e7b5e0b5eb2f216ec83))
- Coinbase Sign In preferences (connect with coinbase wallet) ([#7443](https://github.com/cowprotocol/cowswap/issues/7443)) ([0e40b35](https://github.com/cowprotocol/cowswap/commit/0e40b3503cf3030cd24b105e3ce67a72a8c798e6))
- do not call eth_requestAccounts via connect() to avoid AppKit state-sync disconnect ([d9e4bdd](https://github.com/cowprotocol/cowswap/commit/d9e4bddaa96dc2052dec4e7b5e0b5eb2f216ec83))
- fixing imToken wallet in app browser; ([d9e4bdd](https://github.com/cowprotocol/cowswap/commit/d9e4bddaa96dc2052dec4e7b5e0b5eb2f216ec83))
- **widget:** support cow widget with WidgetEthereumProvider ([#7432](https://github.com/cowprotocol/cowswap/issues/7432)) ([021c3c7](https://github.com/cowprotocol/cowswap/commit/021c3c73695113265999aae0c4a1d4dc55d10a71))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/assets bumped to 2.3.0
    - @cowprotocol/common-utils bumped to 3.3.2
    - @cowprotocol/common-hooks bumped to 3.2.2
    - @cowprotocol/core bumped to 3.2.2
    - @cowprotocol/ens bumped to 3.2.2
    - @cowprotocol/ui bumped to 3.4.0

## [3.2.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.2.0...wallet-v3.2.1) (2026-04-22)

### 🐛 Bug Fixes

- take protocol fee into account ([#7385](https://github.com/cowprotocol/cowswap/issues/7385)) ([53057f8](https://github.com/cowprotocol/cowswap/commit/53057f8becaa6cfe9182e2d726471794d03b5775))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.2.1
    - @cowprotocol/common-utils bumped to 3.3.1
    - @cowprotocol/core bumped to 3.2.1
    - @cowprotocol/ens bumped to 3.2.1
    - @cowprotocol/iframe-transport bumped to 2.2.3
    - @cowprotocol/types bumped to 4.3.1
    - @cowprotocol/ui bumped to 3.3.1
    - @cowprotocol/wallet-provider bumped to 2.1.17

## [3.2.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.1.2...wallet-v3.2.0) (2026-04-16)

### ✨ Features

- bring cow.fi back (sdk) ([#7359](https://github.com/cowprotocol/cowswap/issues/7359)) ([7c19aee](https://github.com/cowprotocol/cowswap/commit/7c19aee0e0ec06ce9e2b657d79323975a62f6bd7))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.2.0
    - @cowprotocol/common-utils bumped to 3.3.0
    - @cowprotocol/core bumped to 3.2.0
    - @cowprotocol/ens bumped to 3.2.0
    - @cowprotocol/iframe-transport bumped to 2.2.2
    - @cowprotocol/types bumped to 4.3.0
    - @cowprotocol/ui bumped to 3.3.0
    - @cowprotocol/wallet-provider bumped to 2.1.16

## [3.1.2](https://github.com/cowprotocol/cowswap/compare/wallet-v3.1.1...wallet-v3.1.2) (2026-04-15)

### 🐛 Bug Fixes

- revert back to cow.fi ([1043485](https://github.com/cowprotocol/cowswap/commit/10434853e5b29991ccf94eb15989ba76449caec3))
- revert back to cow.fi ([5192a14](https://github.com/cowprotocol/cowswap/commit/5192a14f90bc4f8863327d1afa07c97cec25a2d1))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.1.2
    - @cowprotocol/common-utils bumped to 3.2.1
    - @cowprotocol/core bumped to 3.1.2
    - @cowprotocol/ens bumped to 3.1.2
    - @cowprotocol/iframe-transport bumped to 2.2.1
    - @cowprotocol/ui bumped to 3.2.2
    - @cowprotocol/wallet-provider bumped to 2.1.15

## [3.1.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.1.0...wallet-v3.1.1) (2026-04-15)

### 🔧 Miscellaneous

- merge main and resolve conflicts ([ed8f113](https://github.com/cowprotocol/cowswap/commit/ed8f113fc11c20e7e0fb84f9282abefa0693f8ab))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.1.1
    - @cowprotocol/common-utils bumped to 3.2.0
    - @cowprotocol/core bumped to 3.1.1
    - @cowprotocol/ens bumped to 3.1.1
    - @cowprotocol/iframe-transport bumped to 2.2.0
    - @cowprotocol/types bumped to 4.2.1
    - @cowprotocol/ui bumped to 3.2.1
    - @cowprotocol/wallet-provider bumped to 2.1.14

## [3.1.0](https://github.com/cowprotocol/cowswap/compare/wallet-v3.0.7...wallet-v3.1.0) (2026-04-14)

### ✨ Features

- migrate to cow.finance ([#7330](https://github.com/cowprotocol/cowswap/issues/7330)) ([abedba1](https://github.com/cowprotocol/cowswap/commit/abedba1f1d466fae8858d08a62fff4135b7e4956))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.1.0
    - @cowprotocol/common-utils bumped to 3.1.0
    - @cowprotocol/core bumped to 3.1.0
    - @cowprotocol/ens bumped to 3.1.0
    - @cowprotocol/iframe-transport bumped to 2.1.0
    - @cowprotocol/types bumped to 4.2.0
    - @cowprotocol/ui bumped to 3.2.0
    - @cowprotocol/wallet-provider bumped to 2.1.13

## [3.0.7](https://github.com/cowprotocol/cowswap/compare/wallet-v3.0.6...wallet-v3.0.7) (2026-04-10)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/iframe-transport bumped to 2.0.13

## [3.0.6](https://github.com/cowprotocol/cowswap/compare/wallet-v3.0.5...wallet-v3.0.6) (2026-04-08)

### 🔧 Miscellaneous

- merge main into dev 2026 04 07 ([59427c8](https://github.com/cowprotocol/cowswap/commit/59427c8b8153f29370889a48aa64d4300d3261f4))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/assets bumped to 2.2.1
    - @cowprotocol/common-const bumped to 3.0.4
    - @cowprotocol/common-utils bumped to 3.0.4
    - @cowprotocol/core bumped to 3.0.4
    - @cowprotocol/ens bumped to 3.0.4
    - @cowprotocol/iframe-transport bumped to 2.0.12
    - @cowprotocol/types bumped to 4.1.2
    - @cowprotocol/ui bumped to 3.1.3
    - @cowprotocol/wallet-provider bumped to 2.1.12

## [3.0.5](https://github.com/cowprotocol/cowswap/compare/wallet-v3.0.4...wallet-v3.0.5) (2026-04-07)

### 🐛 Bug Fixes

- fix bridging for affiliates ([#7263](https://github.com/cowprotocol/cowswap/issues/7263)) ([26f1ea4](https://github.com/cowprotocol/cowswap/commit/26f1ea451aa07f6e2d8bcb9918b95771150fac3b))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.3
    - @cowprotocol/common-utils bumped to 3.0.3
    - @cowprotocol/core bumped to 3.0.3
    - @cowprotocol/ens bumped to 3.0.3
    - @cowprotocol/iframe-transport bumped to 2.0.11
    - @cowprotocol/types bumped to 4.1.1
    - @cowprotocol/ui bumped to 3.1.2
    - @cowprotocol/wallet-provider bumped to 2.1.11

## [3.0.4](https://github.com/cowprotocol/cowswap/compare/wallet-v3.0.3...wallet-v3.0.4) (2026-04-02)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/ui bumped to 3.1.1

## [3.0.3](https://github.com/cowprotocol/cowswap/compare/wallet-v3.0.2...wallet-v3.0.3) (2026-04-02)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/assets bumped to 2.2.0
    - @cowprotocol/ui bumped to 3.1.0

## [3.0.2](https://github.com/cowprotocol/cowswap/compare/wallet-v3.0.1...wallet-v3.0.2) (2026-03-19)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.2
    - @cowprotocol/common-utils bumped to 3.0.2
    - @cowprotocol/core bumped to 3.0.2
    - @cowprotocol/ens bumped to 3.0.2
    - @cowprotocol/iframe-transport bumped to 2.0.10
    - @cowprotocol/types bumped to 4.1.0
    - @cowprotocol/ui bumped to 3.0.2
    - @cowprotocol/wallet-provider bumped to 2.1.10

## [3.0.1](https://github.com/cowprotocol/cowswap/compare/wallet-v3.0.0...wallet-v3.0.1) (2026-03-18)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 3.0.1
    - @cowprotocol/common-utils bumped to 3.0.1
    - @cowprotocol/core bumped to 3.0.1
    - @cowprotocol/ens bumped to 3.0.1
    - @cowprotocol/iframe-transport bumped to 2.0.9
    - @cowprotocol/types bumped to 4.0.1
    - @cowprotocol/ui bumped to 3.0.1
    - @cowprotocol/wallet-provider bumped to 2.1.9

## [3.0.0](https://github.com/cowprotocol/cowswap/compare/wallet-v2.4.0...wallet-v3.0.0) (2026-03-11)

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
    - @cowprotocol/core bumped to 3.0.0
    - @cowprotocol/ens bumped to 3.0.0
    - @cowprotocol/iframe-transport bumped to 2.0.8
    - @cowprotocol/types bumped to 4.0.0
    - @cowprotocol/ui bumped to 3.0.0
    - @cowprotocol/wallet-provider bumped to 2.1.8

## [2.4.0](https://github.com/cowprotocol/cowswap/compare/wallet-v2.3.2...wallet-v2.4.0) (2026-03-10)

### ✨ Features

- integrate non-evm sdk changes ([#7085](https://github.com/cowprotocol/cowswap/issues/7085)) ([674602e](https://github.com/cowprotocol/cowswap/commit/674602e19bd97197a98733da51cda186d256384e))

### 🐛 Bug Fixes

- use correct amounts to sign instead of afterSlippage ([#7022](https://github.com/cowprotocol/cowswap/issues/7022)) ([b1020c4](https://github.com/cowprotocol/cowswap/commit/b1020c44615b49c5f05f0a6dcf0d21b96b628846))

### 🔧 Miscellaneous

- **release:** 2026-03-04 ([5612b59](https://github.com/cowprotocol/cowswap/commit/5612b59d690f9081e62d9efc5ea80774428f0366))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/assets bumped to 2.1.0
    - @cowprotocol/common-const bumped to 2.4.0
    - @cowprotocol/common-utils bumped to 2.4.0
    - @cowprotocol/core bumped to 2.5.0
    - @cowprotocol/ens bumped to 2.4.0
    - @cowprotocol/iframe-transport bumped to 2.0.7
    - @cowprotocol/types bumped to 3.4.0
    - @cowprotocol/ui bumped to 2.4.0
    - @cowprotocol/wallet-provider bumped to 2.1.7

## [2.3.2](https://github.com/cowprotocol/cowswap/compare/wallet-v2.3.1...wallet-v2.3.2) (2026-02-25)

### 🔧 Miscellaneous

- main -&gt; dev ([9c6611e](https://github.com/cowprotocol/cowswap/commit/9c6611e90a4b23e23f6aaadc513de3c6d7f3b562))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.3.2
    - @cowprotocol/common-utils bumped to 2.3.2
    - @cowprotocol/core bumped to 2.4.0
    - @cowprotocol/ens bumped to 2.3.2
    - @cowprotocol/iframe-transport bumped to 2.0.6
    - @cowprotocol/types bumped to 3.3.2
    - @cowprotocol/ui bumped to 2.3.2
    - @cowprotocol/wallet-provider bumped to 2.1.6

## [2.3.1](https://github.com/cowprotocol/cowswap/compare/wallet-v2.3.0...wallet-v2.3.1) (2026-02-24)

### 🔧 Miscellaneous

- merge main into dev 23 02 ([#7062](https://github.com/cowprotocol/cowswap/issues/7062)) ([ac48c9c](https://github.com/cowprotocol/cowswap/commit/ac48c9c83284c6228ba71392edc1c1e0483b53ff))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.3.1
    - @cowprotocol/common-utils bumped to 2.3.1
    - @cowprotocol/core bumped to 2.3.1
    - @cowprotocol/ens bumped to 2.3.1
    - @cowprotocol/iframe-transport bumped to 2.0.5
    - @cowprotocol/types bumped to 3.3.1
    - @cowprotocol/ui bumped to 2.3.1
    - @cowprotocol/wallet-provider bumped to 2.1.5

## [2.3.0](https://github.com/cowprotocol/cowswap/compare/wallet-v2.2.2...wallet-v2.3.0) (2026-02-20)

### ✨ Features

- **chains:** disable Lens and support deprecating networks ([#7028](https://github.com/cowprotocol/cowswap/issues/7028)) ([c12d6c2](https://github.com/cowprotocol/cowswap/commit/c12d6c21ad69258c587378add9da86d72ff755b2))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.3.0
    - @cowprotocol/common-utils bumped to 2.3.0
    - @cowprotocol/core bumped to 2.3.0
    - @cowprotocol/ens bumped to 2.3.0
    - @cowprotocol/iframe-transport bumped to 2.0.4
    - @cowprotocol/types bumped to 3.3.0
    - @cowprotocol/ui bumped to 2.3.0
    - @cowprotocol/wallet-provider bumped to 2.1.4

## [2.2.2](https://github.com/cowprotocol/cowswap/compare/wallet-v2.2.1...wallet-v2.2.2) (2026-02-17)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.2.2
    - @cowprotocol/common-utils bumped to 2.2.2
    - @cowprotocol/core bumped to 2.2.2
    - @cowprotocol/ens bumped to 2.2.2
    - @cowprotocol/ui bumped to 2.2.2
    - @cowprotocol/wallet-provider bumped to 2.1.3

## [2.2.1](https://github.com/cowprotocol/cowswap/compare/wallet-v2.2.0...wallet-v2.2.1) (2026-02-16)

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.2.1
    - @cowprotocol/common-utils bumped to 2.2.1
    - @cowprotocol/core bumped to 2.2.1
    - @cowprotocol/ens bumped to 2.2.1
    - @cowprotocol/ui bumped to 2.2.1
    - @cowprotocol/wallet-provider bumped to 2.1.2

## [2.2.0](https://github.com/cowprotocol/cowswap/compare/wallet-v2.1.0...wallet-v2.2.0) (2026-02-13)

### ✨ Features

- replace toLowerCase on getAddressKey ([#6866](https://github.com/cowprotocol/cowswap/issues/6866)) ([a41b23c](https://github.com/cowprotocol/cowswap/commit/a41b23c4384cdbcde9534abcdde37441121381e7))

### 🐛 Bug Fixes

- **wallet:** update coinbase connector ([#6998](https://github.com/cowprotocol/cowswap/issues/6998)) ([8b0a2ea](https://github.com/cowprotocol/cowswap/commit/8b0a2eae20acad06f504ebc5edfbbb27b1f811aa))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.2.0
    - @cowprotocol/common-utils bumped to 2.2.0
    - @cowprotocol/core bumped to 2.2.0
    - @cowprotocol/ens bumped to 2.2.0
    - @cowprotocol/iframe-transport bumped to 2.0.3
    - @cowprotocol/types bumped to 3.2.0
    - @cowprotocol/ui bumped to 2.2.0
    - @cowprotocol/wallet-provider bumped to 2.1.1

## [2.1.0](https://github.com/cowprotocol/cowswap/compare/wallet-v2.0.1...wallet-v2.1.0) (2026-02-05)

### ✨ Features

- **analytics:** 1 - enhance order lifecycle analytics ([#6402](https://github.com/cowprotocol/cowswap/issues/6402)) ([4e12fbf](https://github.com/cowprotocol/cowswap/commit/4e12fbf3a78a777445fbf5841c79ce5f14afb815))
- **trade:** upload appData to IPFS before signing ([#6922](https://github.com/cowprotocol/cowswap/issues/6922)) ([cb94104](https://github.com/cowprotocol/cowswap/commit/cb9410470c549bd5453a7933a0a224ba706ec2c2))

### 🔧 Miscellaneous

- update sdk ([a20814b](https://github.com/cowprotocol/cowswap/commit/a20814b7caf16f495cd0292d5f3469bc552e4d97))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/assets bumped to 2.0.1
    - @cowprotocol/common-const bumped to 2.1.0
    - @cowprotocol/common-utils bumped to 2.1.0
    - @cowprotocol/core bumped to 2.1.0
    - @cowprotocol/ens bumped to 2.1.0
    - @cowprotocol/iframe-transport bumped to 2.0.2
    - @cowprotocol/types bumped to 3.1.0
    - @cowprotocol/ui bumped to 2.1.0
    - @cowprotocol/wallet-provider bumped to 2.1.0

## [2.0.1](https://github.com/cowprotocol/cowswap/compare/wallet-v2.0.0...wallet-v2.0.1) (2026-02-02)

### Bug Fixes

- **protocol-fee:** support decimals in protocol fee ([#6948](https://github.com/cowprotocol/cowswap/issues/6948)) ([a572bbe](https://github.com/cowprotocol/cowswap/commit/a572bbe2899b0a48b2c0891922442a4420f6c3ef))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/common-const bumped to 2.0.1
    - @cowprotocol/common-utils bumped to 2.0.1
    - @cowprotocol/core bumped to 2.0.1
    - @cowprotocol/ens bumped to 2.0.1
    - @cowprotocol/iframe-transport bumped to 2.0.1
    - @cowprotocol/types bumped to 3.0.1
    - @cowprotocol/ui bumped to 2.0.1

## [2.0.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.17.0...wallet-v2.0.0) (2026-01-28)

### ⚠ BREAKING CHANGES

- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847))

### Features

- **limit:** load more orders button [#6853](https://github.com/cowprotocol/cowswap/issues/6853) ([b647396](https://github.com/cowprotocol/cowswap/commit/b647396c09f00b878ae06d0b0932c40512c0cba1))
- migrate from yarn to pnpm ([#6847](https://github.com/cowprotocol/cowswap/issues/6847)) ([1c5d115](https://github.com/cowprotocol/cowswap/commit/1c5d11516d0ddb997b0ebbb4eee4adcb491204a4))

### Bug Fixes

- optimize bundle size ([#6775](https://github.com/cowprotocol/cowswap/issues/6775)) ([287a94e](https://github.com/cowprotocol/cowswap/commit/287a94e807b3672dbbd291768fb2ad80dbd288e5))

### Dependencies

- The following workspace dependencies were updated
  - dependencies
    - @cowprotocol/assets bumped to 2.0.0
    - @cowprotocol/common-const bumped to 2.0.0
    - @cowprotocol/common-utils bumped to 2.0.0
    - @cowprotocol/core bumped to 2.0.0
    - @cowprotocol/ens bumped to 2.0.0
    - @cowprotocol/iframe-transport bumped to 2.0.0
    - @cowprotocol/types bumped to 3.0.0
    - @cowprotocol/ui bumped to 2.0.0
    - @cowprotocol/wallet-provider bumped to 2.0.0

## [1.17.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.16.2...wallet-v1.17.0) (2026-01-26)

### Features

- reconnect to safe wallet on window focus ([#6830](https://github.com/cowprotocol/cowswap/issues/6830)) ([8c114bd](https://github.com/cowprotocol/cowswap/commit/8c114bd61a66f2b06c262e151f7779a1d5c7a1fa))
- show loading wallet capabilities state ([#6852](https://github.com/cowprotocol/cowswap/issues/6852)) ([474e784](https://github.com/cowprotocol/cowswap/commit/474e78476489d677fc59490b564e4ef7b000f33d))

### Bug Fixes

- bring safeApp to wallets who support TxBundling ([#6872](https://github.com/cowprotocol/cowswap/issues/6872)) ([25f8836](https://github.com/cowprotocol/cowswap/commit/25f8836fbfcbfe741b32dcdd9f1ee0fe11894bdb))
- wallet connect v2 reconnection ([#6840](https://github.com/cowprotocol/cowswap/issues/6840)) ([74303b5](https://github.com/cowprotocol/cowswap/commit/74303b5867bccce4447cdda63e85f4b29e9b1901))

## [1.16.2](https://github.com/cowprotocol/cowswap/compare/wallet-v1.16.1...wallet-v1.16.2) (2026-01-09)

### Bug Fixes

- batch breaks on safe wallets after network change ([#6763](https://github.com/cowprotocol/cowswap/issues/6763)) ([fdcbea7](https://github.com/cowprotocol/cowswap/commit/fdcbea78c6681edfa981ac7316bafbb6437f6887))

## [1.16.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.16.0...wallet-v1.16.1) (2025-12-24)

### Bug Fixes

- brave mobile browser and wallet connection ([#6619](https://github.com/cowprotocol/cowswap/issues/6619)) ([a0bbe9e](https://github.com/cowprotocol/cowswap/commit/a0bbe9e682fff2c86af4e1a66d1c59111c61dd75))

## [1.16.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.15.2...wallet-v1.16.0) (2025-11-10)

### Features

- **new-chains:** add q4 chains ([#6404](https://github.com/cowprotocol/cowswap/issues/6404)) ([ba4edb0](https://github.com/cowprotocol/cowswap/commit/ba4edb0fdc7b4c700dfeae9023da330d74a9faea))

## [1.15.2](https://github.com/cowprotocol/cowswap/compare/wallet-v1.15.1...wallet-v1.15.2) (2025-09-22)

### Bug Fixes

- **bridge:** disable bridging for EIP7702EOA accounts ([#6249](https://github.com/cowprotocol/cowswap/issues/6249)) ([9eb219f](https://github.com/cowprotocol/cowswap/commit/9eb219f000fc92cb2f76d0ace2a9aaea4cf7110d))
- **twap:** mark twap as cancelled when tx is mined ([#6262](https://github.com/cowprotocol/cowswap/issues/6262)) ([52d7b66](https://github.com/cowprotocol/cowswap/commit/52d7b6699bef391db7e2045f400e8480b23960ca))

## [1.15.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.15.0...wallet-v1.15.1) (2025-09-12)

### Bug Fixes

- **swap:** improve lock screen logic in SwapWidget to prevent flash ([#6195](https://github.com/cowprotocol/cowswap/issues/6195)) ([159b199](https://github.com/cowprotocol/cowswap/commit/159b199e5e63d13feabe7832c0c8cd877024717a))

## [1.15.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.14.0...wallet-v1.15.0) (2025-08-21)

### Features

- **account-proxy:** support all versions of proxy ([#6105](https://github.com/cowprotocol/cowswap/issues/6105)) ([5bcae43](https://github.com/cowprotocol/cowswap/commit/5bcae43625a14933abc4e7a4f40e02b568997118))
- **new-networks:** lens and bnb ([#5992](https://github.com/cowprotocol/cowswap/issues/5992)) ([19ac060](https://github.com/cowprotocol/cowswap/commit/19ac060f94088e7a1f6a2a891ef11d2c1ded4525))

## [1.14.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.13.1...wallet-v1.14.0) (2025-08-07)

### Features

- don't use mm sdk if injected provider exists or mobile device is used ([#6094](https://github.com/cowprotocol/cowswap/issues/6094)) ([f77de45](https://github.com/cowprotocol/cowswap/commit/f77de45ccf0b1423e85e0dbee5742e3b8dc6ca17))

## [1.13.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.13.0...wallet-v1.13.1) (2025-07-31)

### Bug Fixes

- **safe:** check provider chainId for multicall provider ([#6057](https://github.com/cowprotocol/cowswap/issues/6057)) ([490436a](https://github.com/cowprotocol/cowswap/commit/490436a6b482f75876e471ba45ff1f7e02017ca0))

## [1.13.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.12.4...wallet-v1.13.0) (2025-07-03)

### Features

- use `eip155` chain names adding chain parameter to walllet ([#5916](https://github.com/cowprotocol/cowswap/issues/5916)) ([318c1bc](https://github.com/cowprotocol/cowswap/commit/318c1bcbb7528fdd3abf233068cebfff371dbea9))

## [1.12.4](https://github.com/cowprotocol/cowswap/compare/wallet-v1.12.3...wallet-v1.12.4) (2025-06-18)

### Bug Fixes

- make order progress bar UI more stable ([#5834](https://github.com/cowprotocol/cowswap/issues/5834)) ([80cebd1](https://github.com/cowprotocol/cowswap/commit/80cebd1104a0a2e30e12ce8a4b3d62c212559cec))
- **widget:** do not request wallet capabilities for wallet-connect ([#5823](https://github.com/cowprotocol/cowswap/issues/5823)) ([49f22ad](https://github.com/cowprotocol/cowswap/commit/49f22ade0da4ffe95aaa11a6265cd4eeaf339e08))

## [1.12.3](https://github.com/cowprotocol/cowswap/compare/wallet-v1.12.2...wallet-v1.12.3) (2025-06-06)

### Bug Fixes

- **safe-wc:** pass chainId to wallet_sendCalls in the body of the request ([#5793](https://github.com/cowprotocol/cowswap/issues/5793)) ([8e21739](https://github.com/cowprotocol/cowswap/commit/8e21739a9829dc47533767b4d28fbba4dc0759f7))

## [1.12.2](https://github.com/cowprotocol/cowswap/compare/wallet-v1.12.1...wallet-v1.12.2) (2025-05-21)

### Bug Fixes

- detect EIP7702 account ([#5735](https://github.com/cowprotocol/cowswap/issues/5735)) ([bc30d5a](https://github.com/cowprotocol/cowswap/commit/bc30d5a9dbd23a64874df5f6e4776faec0e79277))

## [1.12.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.12.0...wallet-v1.12.1) (2025-05-19)

### Bug Fixes

- **dev-deps-update:** bump the dev-deps group with 76 updates ([#5663](https://github.com/cowprotocol/cowswap/issues/5663)) ([552b349](https://github.com/cowprotocol/cowswap/commit/552b349f53762a01ccf008e9a2083248424cbafa))

## [1.12.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.11.0...wallet-v1.12.0) (2025-03-27)

### Features

- **bridge:** disable bridging sc wallets ([#5536](https://github.com/cowprotocol/cowswap/issues/5536)) ([98372ec](https://github.com/cowprotocol/cowswap/commit/98372ec6b5d2fd8b4f97147197154ae3830497d8))

## [1.11.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.10.1...wallet-v1.11.0) (2025-03-20)

### Features

- **bridge:** select sell token from another chain ([#5521](https://github.com/cowprotocol/cowswap/issues/5521)) ([f0fc900](https://github.com/cowprotocol/cowswap/commit/f0fc900c7035e47331e07b0d5b7a31674dc7bc13))

### Bug Fixes

- **wallets:** disable coinbase in widget mobile ([#5516](https://github.com/cowprotocol/cowswap/issues/5516)) ([7233573](https://github.com/cowprotocol/cowswap/commit/7233573925c164de35017a3c48fc2af00d6106d2))

## [1.10.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.10.0...wallet-v1.10.1) (2025-02-17)

### Bug Fixes

- do not check capabilities in mobile wc ([#5429](https://github.com/cowprotocol/cowswap/issues/5429)) ([26b907d](https://github.com/cowprotocol/cowswap/commit/26b907dad4c7310bdc3e560e5592fdeb3db11b95))

## [1.10.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.9.3...wallet-v1.10.0) (2025-02-12)

### Features

- support EIP-5792 batch tx for Safe via WC ([#5417](https://github.com/cowprotocol/cowswap/issues/5417)) ([8aa612f](https://github.com/cowprotocol/cowswap/commit/8aa612f7b93a40d69efa364a10634863bc743e95))

## [1.9.3](https://github.com/cowprotocol/cowswap/compare/wallet-v1.9.2...wallet-v1.9.3) (2025-02-03)

### Bug Fixes

- display Metamask warning only for extension/mobile wallets ([#5370](https://github.com/cowprotocol/cowswap/issues/5370)) ([abb5683](https://github.com/cowprotocol/cowswap/commit/abb56834b1e21029ca66362f3b721cd47e080547))

## [1.9.2](https://github.com/cowprotocol/cowswap/compare/wallet-v1.9.1...wallet-v1.9.2) (2025-01-30)

### Bug Fixes

- type guard to make sure provider is a JsonRpcProvider ([#5357](https://github.com/cowprotocol/cowswap/issues/5357)) ([6a2e030](https://github.com/cowprotocol/cowswap/commit/6a2e030aa7f88ef207fad8910750b18dcf719503))

## [1.9.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.9.0...wallet-v1.9.1) (2025-01-29)

### Bug Fixes

- use provider.send('eth_chainId',[]) to avoid cached values ([#5354](https://github.com/cowprotocol/cowswap/issues/5354)) ([ad34521](https://github.com/cowprotocol/cowswap/commit/ad3452181287acb151b22d541feb156d208db482))

## [1.9.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.8.1...wallet-v1.9.0) (2025-01-09)

### Features

- **wallets:** reapply "feat(wallets): add metaMask SDK connector ([#5028](https://github.com/cowprotocol/cowswap/issues/5028))" ([#5215](https://github.com/cowprotocol/cowswap/issues/5215)) ([#5223](https://github.com/cowprotocol/cowswap/issues/5223)) ([28fcda9](https://github.com/cowprotocol/cowswap/commit/28fcda95c7002a528c538917450bc38b67c0a5eb))

## [1.8.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.8.0...wallet-v1.8.1) (2024-12-19)

### Bug Fixes

- allow any safe-like apps ([26e68ab](https://github.com/cowprotocol/cowswap/commit/26e68ab1d75905e33cc0c44fec050697447377be))

## [1.8.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.7.0...wallet-v1.8.0) (2024-12-18)

### Features

- **wallets:** add coinshift to allowed domains ([#4931](https://github.com/cowprotocol/cowswap/issues/4931)) ([8be3a45](https://github.com/cowprotocol/cowswap/commit/8be3a458d7918bd79c3f2bb636620c77b560f3b2))
- **wallets:** add metaMask SDK connector ([#5028](https://github.com/cowprotocol/cowswap/issues/5028)) ([fe8f376](https://github.com/cowprotocol/cowswap/commit/fe8f3767593684dc9d825d603a894c3b0934d894))

## [1.7.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.6.1...wallet-v1.7.0) (2024-12-03)

### Features

- **base:** add base chain support ([#5044](https://github.com/cowprotocol/cowswap/issues/5044)) ([4cf0c91](https://github.com/cowprotocol/cowswap/commit/4cf0c91a300d6fcdc026364e74c45e5b2f729f2b))
- **volume-fee:** add volume fee for Safe ([#5139](https://github.com/cowprotocol/cowswap/issues/5139)) ([bb14c6a](https://github.com/cowprotocol/cowswap/commit/bb14c6a6ecfaba7d1a9a1da5366fac054efb97aa))

## [1.6.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.6.0...wallet-v1.6.1) (2024-10-18)

### Bug Fixes

- **widget:** ignore selected eip6963 provider when in widget ([#5009](https://github.com/cowprotocol/cowswap/issues/5009)) ([3f8446b](https://github.com/cowprotocol/cowswap/commit/3f8446b48a4f493448b262959b943756a24382d9))

## [1.6.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.5.2...wallet-v1.6.0) (2024-09-30)

### Features

- **hooks-store:** support iframe hook-dapps ([#4885](https://github.com/cowprotocol/cowswap/issues/4885)) ([5116f29](https://github.com/cowprotocol/cowswap/commit/5116f296a0e4866d0a51a806b7abe55e809d26e9))

## [1.5.2](https://github.com/cowprotocol/cowswap/compare/wallet-v1.5.1...wallet-v1.5.2) (2024-09-05)

### Bug Fixes

- **wallet:** connect eagerly only once ([#4846](https://github.com/cowprotocol/cowswap/issues/4846)) ([65142d5](https://github.com/cowprotocol/cowswap/commit/65142d5b3d2d2d5ee750b5d6a18ef2b0702bc957))

## [1.5.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.5.0...wallet-v1.5.1) (2024-06-25)

### Bug Fixes

- update cow token logo ([#4608](https://github.com/cowprotocol/cowswap/issues/4608)) ([51ad5f4](https://github.com/cowprotocol/cowswap/commit/51ad5f47a7e4bf0e4ea8b9998774a82874f47306))

## [1.5.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.4.1...wallet-v1.5.0) (2024-06-24)

### Features

- **rebranding:** merge 📦 Big Package "Re-branding" 📦 ([#4543](https://github.com/cowprotocol/cowswap/issues/4543)) ([ce9ab43](https://github.com/cowprotocol/cowswap/commit/ce9ab4317f304c86e3e1ec37825379e427099518))
- theme unification and cleaning ([#4580](https://github.com/cowprotocol/cowswap/issues/4580)) ([c1538b1](https://github.com/cowprotocol/cowswap/commit/c1538b16d9c890c95d73ea92ffb93b2065233d90))

### Bug Fixes

- detect a connected user in a safe ([#4508](https://github.com/cowprotocol/cowswap/issues/4508)) ([0fed667](https://github.com/cowprotocol/cowswap/commit/0fed667d7063c9db07f5cd5671dcc36ee25ab685))
- **sentry:** handle unhandled exception calling PUBLIC_disconnectSite ([#4563](https://github.com/cowprotocol/cowswap/issues/4563)) ([d9dd60c](https://github.com/cowprotocol/cowswap/commit/d9dd60c3563c90dbd81b65e76df55beac9084f26))

## [1.4.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.4.0...wallet-v1.4.1) (2024-06-18)

### Bug Fixes

- connect wallet in e2e tests ([#4531](https://github.com/cowprotocol/cowswap/issues/4531)) ([0b5c369](https://github.com/cowprotocol/cowswap/commit/0b5c369f633151fc7f77768d6f39a4580d1c553f))
- display network selector for Rabby + Safe ([#4510](https://github.com/cowprotocol/cowswap/issues/4510)) ([1bfafeb](https://github.com/cowprotocol/cowswap/commit/1bfafeb1b10ea8b5622827a3f84f19faeab95b70))

## [1.4.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.3.0...wallet-v1.4.0) (2024-05-29)

### Features

- **arbitrum:** add arbitrum_one ([#4407](https://github.com/cowprotocol/cowswap/issues/4407)) ([166e33f](https://github.com/cowprotocol/cowswap/commit/166e33f3c494972738b154cf844584dd78e12c7d))

### Bug Fixes

- **wallets:** don't reset wallet on network switching ([#4497](https://github.com/cowprotocol/cowswap/issues/4497)) ([e11a858](https://github.com/cowprotocol/cowswap/commit/e11a85810b881b00b2c6cce0ef040964344122c3))
- **wallets:** update provider when eip6963 wallet changed ([#4483](https://github.com/cowprotocol/cowswap/issues/4483)) ([7c37566](https://github.com/cowprotocol/cowswap/commit/7c37566cce83a2f23c7a63b71717edf67488cb74))

## [1.3.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.2.0...wallet-v1.3.0) (2024-05-22)

### Features

- **usd-estimation:** add defillama price source ([#4341](https://github.com/cowprotocol/cowswap/issues/4341)) ([96a0343](https://github.com/cowprotocol/cowswap/commit/96a03437710b807c966debdaa8ce5219ddaff7a4))
- **wallets:** support eip6963 multi-injected providers ([#4416](https://github.com/cowprotocol/cowswap/issues/4416)) ([85a78bb](https://github.com/cowprotocol/cowswap/commit/85a78bbfe9b0a8fe5428b25aba0b38944b10987d))

## [1.2.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.1.0...wallet-v1.2.0) (2024-05-14)

### Features

- support counterfactual safes ([#4063](https://github.com/cowprotocol/cowswap/issues/4063)) ([43f86b8](https://github.com/cowprotocol/cowswap/commit/43f86b889b963341f2214a23ee21ae49ae550a8f))

## [1.1.0](https://github.com/cowprotocol/cowswap/compare/wallet-v1.0.2...wallet-v1.1.0) (2024-05-01)

### Features

- hide tooltips on scroll ([8d68cb1](https://github.com/cowprotocol/cowswap/commit/8d68cb1a8e58a9d8fd1dffc57143828c55e3222e))
- improve UX for tooltips on mobile ([8d68cb1](https://github.com/cowprotocol/cowswap/commit/8d68cb1a8e58a9d8fd1dffc57143828c55e3222e))
- unify all tooltips so the behavior is coherent ([8d68cb1](https://github.com/cowprotocol/cowswap/commit/8d68cb1a8e58a9d8fd1dffc57143828c55e3222e))

## [1.0.2](https://github.com/cowprotocol/cowswap/compare/wallet-v1.0.1...wallet-v1.0.2) (2024-04-18)

### Bug Fixes

- **wallet:** reset safe info when there's no safe data ([#4246](https://github.com/cowprotocol/cowswap/issues/4246)) ([06aa91c](https://github.com/cowprotocol/cowswap/commit/06aa91c3ec8e63e3ed76e623a21ad567b669b062))
- **widget:** adjust rpc timeout conditions ([#4232](https://github.com/cowprotocol/cowswap/issues/4232)) ([4fa95dd](https://github.com/cowprotocol/cowswap/commit/4fa95dd8d21c7277ac3e4af6f17cadfd337e78f4))

## [1.0.1](https://github.com/cowprotocol/cowswap/compare/wallet-v1.0.0...wallet-v1.0.1) (2024-04-11)

### Bug Fixes

- **safe:** add replaced status to transactions ([#4125](https://github.com/cowprotocol/cowswap/issues/4125)) ([6714081](https://github.com/cowprotocol/cowswap/commit/671408195d9e8abef4e39dcc7a86b82bc3707556))

## 1.0.0 (2024-03-29)

### Features

- account icon improvements ([#3739](https://github.com/cowprotocol/cowswap/issues/3739)) ([9888fa1](https://github.com/cowprotocol/cowswap/commit/9888fa1dbdb2c72de3ffa13254fb1d401e1f9e4f))
- **networks:** support Sepolia ([#3558](https://github.com/cowprotocol/cowswap/issues/3558)) ([ab8b179](https://github.com/cowprotocol/cowswap/commit/ab8b1794fb60da851f3fccdd861ebef4b18df30e))
- remove goerli ([#3735](https://github.com/cowprotocol/cowswap/issues/3735)) ([2eaae50](https://github.com/cowprotocol/cowswap/commit/2eaae5063f1623d03328e4c2a0fb49c7799ff0a3))
- **safe:** rely on safeInfo and iframe detection to identify when loaded as SafeApp ([#3570](https://github.com/cowprotocol/cowswap/issues/3570)) ([93d9cba](https://github.com/cowprotocol/cowswap/commit/93d9cba3f1f2bff8960de79ede04f0b03a69d1bc))

### Bug Fixes

- **permit:** presign ([#3698](https://github.com/cowprotocol/cowswap/issues/3698)) ([d1c8f65](https://github.com/cowprotocol/cowswap/commit/d1c8f652aa5f16d71221d29804fdc1de01472797))
- remove issue with non-argent smart-contract wallet throwing too many unhandled errors ([#3588](https://github.com/cowprotocol/cowswap/issues/3588)) ([a2a40b1](https://github.com/cowprotocol/cowswap/commit/a2a40b155ba8d42289653f7ff2aa212e2552fce1))
- **trezor:** display correct message for connection error ([#3986](https://github.com/cowprotocol/cowswap/issues/3986)) ([dbb0ea7](https://github.com/cowprotocol/cowswap/commit/dbb0ea7c71c36e05d163b4e29a9b9a10a35bbeb0))
