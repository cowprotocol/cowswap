import type { HttpsString } from '@cowprotocol/cow-sdk'

export function isHttpsUrl(url: unknown): url is HttpsString {
  if (typeof url !== 'string') return false

  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}
