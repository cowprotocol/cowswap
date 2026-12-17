const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

/**
 * Solana addresses are the base58 of the account's 32-byte public key, and the mock wallet has to
 * hand AppKit a pair that agrees: `WalletStandardProvider` reads `account.address` for the string
 * the UI shows and `new PublicKey(account.publicKey)` for the bytes, so an address that is not the
 * encoding of those bytes makes the app display an account the wallet cannot sign for.
 *
 * Inlined rather than pulled from `bs58`, which this app does not depend on.
 */
export function encodeBase58(bytes: readonly number[]): string {
  let zeros = 0
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++

  const digits: number[] = []

  for (const byte of bytes.slice(zeros)) {
    let carry = byte

    for (let i = 0; i < digits.length; i++) {
      carry += digits[i] * 256
      digits[i] = carry % 58
      carry = Math.floor(carry / 58)
    }

    while (carry > 0) {
      digits.push(carry % 58)
      carry = Math.floor(carry / 58)
    }
  }

  // A leading zero byte carries no value, so it survives as a literal '1' rather than through the
  // base conversion above.
  return (
    BASE58_ALPHABET[0].repeat(zeros) +
    digits
      .reverse()
      .map((digit) => BASE58_ALPHABET[digit])
      .join('')
  )
}
