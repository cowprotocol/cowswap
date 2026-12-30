/**
 * Throwaway keys the mock wallets sign with. Both are public knowledge and hold nothing: the point
 * is that a spec needing a wallet does not also need a shared secret to run.
 */

/** Derived from the seed 1..32. */
export const TEST_SOLANA_SECRET_KEY =
  '[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,121,181,86,46,143,230,84,249,64,120,177,18,232,169,139,167,144,31,133,58,230,149,190,215,224,227,145,11,173,4,150,100]'

export const TEST_SOLANA_ADDRESS = '9C6hybhQ6Aycep9jaUnP6uL9ZYvDjUp1aSkFWPUFJtpj'

/** Anvil's first well-known account. */
export const PUBLIC_ANVIL_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
