import { isHttpsUrl } from './isHttpsUrl'

describe('isHttpsUrl', () => {
  it.each(['https://rpc.example.com', 'HTTPS://rpc.example.com/key'])('accepts %s', (url) => {
    expect(isHttpsUrl(url)).toBe(true)
  })

  it.each([
    ['a URL without slashes, which a page resolves as a relative path', 'https:rpc.example.com'],
    ['a URL with leading whitespace', ' https://rpc.example.com'],
    ['http', 'http://rpc.example.com'],
    ['a scheme without a host', 'https://'],
    ['a non-string', undefined],
  ])('rejects %s', (_, url) => {
    expect(isHttpsUrl(url)).toBe(false)
  })
})
