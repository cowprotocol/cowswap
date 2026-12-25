import { normalizePastedAmount } from './pastedAmount.utils'

describe('normalizePastedAmount', () => {
  it('drops thousands separators when a dot is the decimal point', () => {
    expect(normalizePastedAmount('1,000.25')).toBe('1000.25')
    expect(normalizePastedAmount('1,234,567.891')).toBe('1234567.891')
  })

  it('drops thousands separators when a comma is the decimal point', () => {
    expect(normalizePastedAmount('1.000,25')).toBe('1000.25')
    expect(normalizePastedAmount('1.234.567,891')).toBe('1234567.891')
  })

  it('treats a repeated separator as grouping', () => {
    expect(normalizePastedAmount('1,000,000')).toBe('1000000')
    expect(normalizePastedAmount('1.000.000')).toBe('1000000')
  })

  it('keeps a single separator as the decimal point', () => {
    expect(normalizePastedAmount('1.5')).toBe('1.5')
    expect(normalizePastedAmount('1,5')).toBe('1.5')
    expect(normalizePastedAmount('.5')).toBe('.5')
    expect(normalizePastedAmount('1.000')).toBe('1.000')
    expect(normalizePastedAmount('0,125')).toBe('0.125')
    expect(normalizePastedAmount('1234,567')).toBe('1234.567')
    expect(normalizePastedAmount('1,00')).toBe('1.00')
  })

  it('treats a single comma before three digits as grouping', () => {
    expect(normalizePastedAmount('10,000')).toBe('10000')
    expect(normalizePastedAmount('1,234')).toBe('1234')
    expect(normalizePastedAmount('100,000')).toBe('100000')
    expect(normalizePastedAmount('$1,000 USDC')).toBe('1000')
  })

  it('drops spaces, currency symbols and a trailing separator', () => {
    expect(normalizePastedAmount(' 1 000,25 € ')).toBe('1000.25')
    expect(normalizePastedAmount('$1,000.')).toBe('1000')
    expect(normalizePastedAmount('42 USDC')).toBe('42')
  })

  it('ignores a trailing separator after an amount that already has a decimal part', () => {
    expect(normalizePastedAmount('1,000.25.')).toBe('1000.25')
    expect(normalizePastedAmount('1.000,25,')).toBe('1000.25')
    expect(normalizePastedAmount('1,5,')).toBe('1.5')
  })

  it('never reads a trailing separator as a reason to drop the decimal point', () => {
    expect(normalizePastedAmount('0.5,')).toBe('0.5')
    expect(normalizePastedAmount('12.50,')).toBe('12.50')
    expect(normalizePastedAmount('0,25.')).toBe('0.25')
    expect(normalizePastedAmount('1,5 ETH.')).toBe('1.5')
    expect(normalizePastedAmount('0.125,')).toBe('0.125')
    expect(normalizePastedAmount('Send 1.125, then')).toBe('1.125')
    expect(normalizePastedAmount('1.000,')).toBe('1.000')
    expect(normalizePastedAmount('1,000,000.')).toBe('1000000')
  })

  it('leaves badly grouped text unchanged so the input rejects it', () => {
    for (const text of ['1..5', '1,,5', '0.000.1', '1.000.5', '0.1.2', '1,5.5', '1.5..0.01']) {
      expect(normalizePastedAmount(text)).toBe(text)
    }

    expect(normalizePastedAmount('Price: 1.5 ETH. Fee: 0.01')).toBe('1.5.0.01')
  })

  it('reads Indian grouping', () => {
    expect(normalizePastedAmount('1,00,000')).toBe('100000')
    expect(normalizePastedAmount('1,00,000.50')).toBe('100000.50')
  })

  it('returns an empty string when nothing numeric is pasted', () => {
    expect(normalizePastedAmount('abc')).toBe('')
  })
})
