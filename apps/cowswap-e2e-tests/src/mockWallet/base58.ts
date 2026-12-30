const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

/**
 * The inverse of {@link encodeBase58}, for the one thing the mock wallet decodes: a secret key
 * handed to it as the base58 string `solana-keygen` prints.
 */
export function decodeBase58(value: string): Uint8Array {
  const bytes: number[] = [0]

  for (const character of value) {
    const digit = BASE58_ALPHABET.indexOf(character)

    if (digit === -1) throw new Error(`"${character}" is not a base58 character`)

    let carry = digit
    for (let i = 0; i < bytes.length; i++) {
      carry += (bytes[i] ?? 0) * 58
      bytes[i] = carry & 0xff
      carry >>= 8
    }
    while (carry > 0) {
      bytes.push(carry & 0xff)
      carry >>= 8
    }
  }

  // Each leading '1' is a leading zero byte that the arithmetic above cannot represent.
  for (const character of value) {
    if (character !== '1') break
    bytes.push(0)
  }

  return Uint8Array.from(bytes.reverse())
}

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
