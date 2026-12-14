import type { HttpsString } from '@cowprotocol/cow-sdk'

// `new URL` also parses `https:host`, which a page resolves as a path relative to itself.
const HTTPS_PREFIX = /^https:\/\//i

export function isHttpsUrl(url: unknown): url is HttpsString {
  if (typeof url !== 'string' || !HTTPS_PREFIX.test(url)) return false

  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}
