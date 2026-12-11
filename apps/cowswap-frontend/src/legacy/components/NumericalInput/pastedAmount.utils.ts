const SEPARATORS = /[.,]/g
// 1,000,000 or 1.000.000, and Indian 1,00,000
const GROUPED = /^[1-9]\d{0,2}(?:([.,])\d{3}(?:\1\d{3})*|(?:,\d{2})+,\d{3})$/

export function normalizePastedAmount(pastedText: string): string {
  const text = pastedText.replace(/[^\d.,]/g, '')
  const body = text.replace(/[.,]+$/, '')
  const decimalIndex = Math.max(body.lastIndexOf('.'), body.lastIndexOf(','))

  if (decimalIndex === -1) return body

  const separator = body[decimalIndex]
  const isRepeated = body.indexOf(separator) !== decimalIndex
  const hasOtherSeparator = body.includes(separator === '.' ? ',' : '.')

  // A repeated separator with no other one can only be grouping
  const isInteger = isRepeated && !hasOtherSeparator
  const integer = isInteger ? body : body.slice(0, decimalIndex)
  const digits = integer.replace(SEPARATORS, '')

  // Badly grouped text is returned as is, so the input rejects it instead of changing the amount
  if (digits !== integer && !GROUPED.test(integer)) return body

  return isInteger ? digits : `${digits}.${body.slice(decimalIndex + 1)}`
}
