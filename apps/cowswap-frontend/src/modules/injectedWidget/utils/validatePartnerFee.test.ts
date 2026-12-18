import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { TradeType } from '@cowprotocol/widget-lib'

import { validatePartnerFee } from './validatePartnerFee'

import { PARTNER_FEE_MAX_BPS } from '../consts'

describe('validatePartnerFee()', () => {
  it(`When BPS is higher than ${PARTNER_FEE_MAX_BPS}, then should return error`, () => {
    const result = validatePartnerFee({
      bps: 200,
      recipient: '0x0000000000000000000000000000000000000000',
    })

    expect(result).toEqual(['Partner fee can not be more than 100 BPS!'])
  })

  it('When BPS is less than zero, then should return error', () => {
    const result = validatePartnerFee({
      bps: -1,
      recipient: '0x0000000000000000000000000000000000000000',
    })

    expect(result).toEqual(['Partner fee can not be less than 0!'])
  })

  it('When recipient is empty, then should return error', () => {
    const result = validatePartnerFee({
      bps: 100,
      recipient: '',
    })

    expect(result).toEqual(['Partner fee recipient must be set!'])
  })

  describe('When recipient is a string', () => {
    it('When recipient is not a valid address, then should return error', () => {
      const result = validatePartnerFee({
        bps: 100,
        recipient: 'asvbfbdf',
      })

      expect(result).toContainEqual(expect.stringContaining('Address "asvbfbdf" is invalid'))
    })

    it('When the recipient is valid, then should return undefined', () => {
      const result = validatePartnerFee({
        bps: 100,
        recipient: '0x0000000000000000000000000000000000000000',
      })

      expect(result).toBe(undefined)
    })
  })

  describe('When bps is a map', () => {
    it('When one of bps is not a valid, then should return error', () => {
      const result = validatePartnerFee({
        bps: {
          [SupportedChainId.MAINNET]: 200,
          [SupportedChainId.ARBITRUM_ONE]: 100,
          [SupportedChainId.GNOSIS_CHAIN]: 100,
          [SupportedChainId.SEPOLIA]: 100,
        },
        recipient: '0x0000000000000000000000000000000000000000',
      })

      expect(result).toEqual(['Partner fee can not be more than 100 BPS!'])
    })

    it('When all bps are valid, then should return undefined', () => {
      const result = validatePartnerFee({
        bps: {
          [SupportedChainId.MAINNET]: 100,
          [SupportedChainId.ARBITRUM_ONE]: 100,
          [SupportedChainId.GNOSIS_CHAIN]: 100,
          [SupportedChainId.SEPOLIA]: 100,
        },
        recipient: '0x0000000000000000000000000000000000000000',
      })

      expect(result).toBe(undefined)
    })

    it('Per trade type and per network config', () => {
      const result = validatePartnerFee({
        bps: {
          [TradeType.SWAP]: {
            [SupportedChainId.MAINNET]: 100,
            [SupportedChainId.ARBITRUM_ONE]: 100,
            [SupportedChainId.GNOSIS_CHAIN]: 100,
            [SupportedChainId.SEPOLIA]: 100,
          },
          [TradeType.LIMIT]: {
            [SupportedChainId.MAINNET]: 100,
            [SupportedChainId.ARBITRUM_ONE]: 100,
            [SupportedChainId.GNOSIS_CHAIN]: -1,
            [SupportedChainId.SEPOLIA]: 100,
          },
          [TradeType.ADVANCED]: {
            [SupportedChainId.MAINNET]: 100,
            [SupportedChainId.ARBITRUM_ONE]: 100,
            [SupportedChainId.GNOSIS_CHAIN]: 100,
            [SupportedChainId.SEPOLIA]: 100,
          },
        },
        recipient: '0x0000000000000000000000000000000000000000',
      })

      expect(result).toEqual(['Partner fee can not be less than 0!'])
    })

    it('Per network and per trade type config', () => {
      const result = validatePartnerFee({
        bps: {
          [SupportedChainId.MAINNET]: {
            [TradeType.SWAP]: 100,
            [TradeType.LIMIT]: 100,
            [TradeType.ADVANCED]: 100,
          },
          [SupportedChainId.ARBITRUM_ONE]: {
            [TradeType.SWAP]: 100,
            [TradeType.LIMIT]: 100,
            [TradeType.ADVANCED]: 100,
          },
          [SupportedChainId.GNOSIS_CHAIN]: {
            [TradeType.SWAP]: 100,
            [TradeType.LIMIT]: -2,
            [TradeType.ADVANCED]: 100,
          },
          [SupportedChainId.SEPOLIA]: {
            [TradeType.SWAP]: 100,
            [TradeType.LIMIT]: 100,
            [TradeType.ADVANCED]: 100,
          },
        },
        recipient: '0x0000000000000000000000000000000000000000',
      })

      expect(result).toEqual(['Partner fee can not be less than 0!'])
    })
  })

  describe('When recipient is a Solana address', () => {
    it('When the recipient is base58, then should return undefined', () => {
      const result = validatePartnerFee({
        bps: 100,
        recipient: '943UYo6pSao4ogyeWtj8evhPUu1skvDP3ukp5iS5L4Yo',
      })

      expect(result).toBe(undefined)
    })

    // The order book parses the recipient as a 32-byte public key and refuses the whole document otherwise.
    it('When the recipient is base58 but not a 32-byte public key, then should return error', () => {
      const result = validatePartnerFee({
        bps: 100,
        recipient: 'z'.repeat(44),
      })

      expect(result).toContainEqual(expect.stringContaining('is invalid'))
    })

    it('When Solana is listed beside EVM chains, then should return undefined', () => {
      const result = validatePartnerFee({
        bps: 100,
        recipient: {
          [SupportedChainId.MAINNET]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.SOLANA]: '943UYo6pSao4ogyeWtj8evhPUu1skvDP3ukp5iS5L4Yo',
        },
      })

      expect(result).toBe(undefined)
    })
  })

  describe('When recipient is a map', () => {
    it('When one of addresses is not a valid address, then should return error', () => {
      const result = validatePartnerFee({
        bps: 100,
        recipient: {
          [SupportedChainId.MAINNET]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.ARBITRUM_ONE]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.GNOSIS_CHAIN]: 'rtrth',
          [SupportedChainId.SEPOLIA]: '0x0000000000000000000000000000000000000000',
        },
      })

      expect(result).toContainEqual(expect.stringContaining('Address "rtrth" is invalid'))
    })

    it('When all addresses are valid, then should return undefined', () => {
      const result = validatePartnerFee({
        bps: 100,
        recipient: {
          [SupportedChainId.MAINNET]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.ARBITRUM_ONE]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.GNOSIS_CHAIN]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.SEPOLIA]: '0x0000000000000000000000000000000000000000',
        },
      })

      expect(result).toBe(undefined)
    })
  })

  describe('When bps and recipient are maps', () => {
    it('When one of bps is not a valid, then should return error', () => {
      const result = validatePartnerFee({
        bps: {
          [SupportedChainId.MAINNET]: 200,
          [SupportedChainId.ARBITRUM_ONE]: 100,
          [SupportedChainId.GNOSIS_CHAIN]: 100,
          [SupportedChainId.SEPOLIA]: 100,
        },
        recipient: {
          [SupportedChainId.MAINNET]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.ARBITRUM_ONE]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.GNOSIS_CHAIN]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.SEPOLIA]: '0x0000000000000000000000000000000000000000',
        },
      })

      expect(result).toEqual(['Partner fee can not be more than 100 BPS!'])
    })

    it('When one of addresses is not a valid address, then should return error', () => {
      const result = validatePartnerFee({
        bps: {
          [SupportedChainId.MAINNET]: 100,
          [SupportedChainId.ARBITRUM_ONE]: 100,
          [SupportedChainId.GNOSIS_CHAIN]: 100,
          [SupportedChainId.SEPOLIA]: 100,
        },
        recipient: {
          [SupportedChainId.MAINNET]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.ARBITRUM_ONE]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.GNOSIS_CHAIN]: 'rtrth',
          [SupportedChainId.SEPOLIA]: '0x0000000000000000000000000000000000000000',
        },
      })

      expect(result).toContainEqual(expect.stringContaining('Address "rtrth" is invalid'))
    })

    it('When everything is valid, then should return undefined', () => {
      const result = validatePartnerFee({
        bps: {
          [SupportedChainId.MAINNET]: 100,
          [SupportedChainId.ARBITRUM_ONE]: 100,
          [SupportedChainId.GNOSIS_CHAIN]: 100,
          [SupportedChainId.SEPOLIA]: 100,
        },
        recipient: {
          [SupportedChainId.MAINNET]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.ARBITRUM_ONE]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.GNOSIS_CHAIN]: '0x0000000000000000000000000000000000000000',
          [SupportedChainId.SEPOLIA]: '0x0000000000000000000000000000000000000000',
        },
      })

      expect(result).toBe(undefined)
    })
  })
})
