import type {} from 'abitype'

// Safe kits widened viem's `Address` to `string` for the whole repo until api-kit v5 / types-kit v4 removed it.
// We rely on it, because the CoW SDK and our own types use `string` for addresses.
declare module 'abitype' {
  export interface Register {
    AddressType: string
  }
}
