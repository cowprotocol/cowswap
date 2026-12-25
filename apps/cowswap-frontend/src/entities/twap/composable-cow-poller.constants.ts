/**
 * Gas budget forwarded to the `pollFunds` pre-hook on each EOA TWAP part.
 * Placement (`injectPollFundsPreHookIntoAppData`) declares this limit. Quoting uses {@link POLL_FUNDS_QUOTE_GAS}.
 */
export const POLL_FUNDS_HOOK_GAS_LIMIT = '350000' as const

/**
 * {@link POLL_FUNDS_HOOK_GAS_LIMIT} for chains where `isStateGasChain` is true.
 *
 * It can't be estimated: the schedule doesn't exist yet when the order is signed.
 * `pollFunds` needs 296k to 352k there for common tokens and 667k for the most expensive one measured, plus 20%.
 */
export const STATE_GAS_POLL_FUNDS_HOOK_GAS_LIMIT = '800000' as const

/**
 * Expected `pollFunds` gas solvers burn, used only as the quote no-op's `gasLimit`.
 * `applyUnpricedHookGasToOrderParams` sums that limit into the fee.
 *
 * Got this value from mainnet USDC settlements of the same hook:
 * 67739 in 0xaa2a44feae5f1ed38b1d91ff4414c49568db783a7d753f911cdd6c72f2fdff1f,
 * 116739 in 0x6689cff19efb2b6bab6249c9f757252a1ff8c0a2b060256a56b96af538356a3b.
 * 140000 is about 20% above the higher bill, 116739.
 */
export const POLL_FUNDS_QUOTE_GAS = '140000' as const

/**
 * {@link POLL_FUNDS_QUOTE_GAS} for chains where `isStateGasChain` is true.
 *
 * `pollFunds` burns 296k to 320k there for common tokens. The settlement then empties the balance slot that the hook
 * filled, which refunds about 108k. 250000 is about 20% above the 188k to 212k that remain.
 */
export const STATE_GAS_POLL_FUNDS_QUOTE_GAS = '250000' as const
