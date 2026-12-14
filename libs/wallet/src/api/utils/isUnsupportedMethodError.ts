// -32601 method not found, -32004 method not supported, 4200 unsupported method (EIP-1193)
const UNSUPPORTED_METHOD_CODES = new Set([-32601, -32004, 4200])

const METHOD_REFERENCE = /\bmethod\b|wallet_getCapabilities/i
const UNSUPPORTED_PHRASE =
  /not (exist|available|supported|found)|does not support|corresponding handler|missing or invalid|unsupported/i

const MAX_CAUSE_DEPTH = 5

interface ErrorLike {
  code?: unknown
  message?: unknown
  shortMessage?: unknown
  details?: unknown
  cause?: unknown
}

export function isUnsupportedMethodError(error: unknown): boolean {
  let current: unknown = error

  for (let depth = 0; depth < MAX_CAUSE_DEPTH && current instanceof Object; depth++) {
    const err = current as ErrorLike

    if (typeof err.code === 'number' && UNSUPPORTED_METHOD_CODES.has(err.code)) return true
    if (getTexts(err).some(isUnsupportedMethodText)) return true

    current = err.cause
  }

  return false
}

// viem's full message embeds the request body, so prefer its short message and details
function getTexts(err: ErrorLike): unknown[] {
  return typeof err.shortMessage === 'string' ? [err.shortMessage, err.details] : [err.message]
}

function isUnsupportedMethodText(text: unknown): boolean {
  return typeof text === 'string' && METHOD_REFERENCE.test(text) && UNSUPPORTED_PHRASE.test(text)
}
