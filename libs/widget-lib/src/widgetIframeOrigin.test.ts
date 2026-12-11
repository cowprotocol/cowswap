/**
 * @jest-environment jsdom
 */

import { adoptWidgetIframeOrigin, createWidgetIframeOrigin, isAllowlistedWidgetOrigin } from './widgetIframeOrigin'

const ASSIGNED = 'https://preview.example'

const MALICIOUS_ORIGINS = [
  'https://evil.example',
  'https://swap.cow.fi.evil.example',
  'https://notswap.cow.fi',
  'https://evilswap.cow.fi',
  'https://foo.bar.swap.cow.fi',
  'https://a.b.swap.cow.fi',
  'https://swap.cow.fi.attacker.com',
  'https://sub.swap.cow.fi.evil.com',
  'https://evil.example/swap.cow.fi',
  'https://evil.example/https://swap.cow.fi',
  'https://swap.cow.fi/evil',
  'https://swap.cow.fi?next=https://evil.example',
  'https://swap.cow.fi#@evil.example',
  'https://swap.cow.fi#evil',
  'https://swap.cow.fi@evil.example',
  'https://evil.example@swap.cow.fi',
  'https://user:pass@swap.cow.fi',
  'https://user:pass@evil.example',
  'https://swap.cow.fi%40evil.example',
  'https://evil.example%40swap.cow.fi',
  'https://swap.cow.fi%2eevil.example',
  'https://swap.cow.fi%2f.evil.example',
  'https://swap.cow.fi%23.evil.example',
  'https://swap.cow.fi%00.evil.example',
  'https://swap.cow.fi%0a.evil.example',
  'https://swap.cow.fi%252e.evil.example',
  'https://swap%2ecow%2efi',
  'https://swap.cow.fi:443',
  'https://swap.cow.fi:443/foo',
  'http://swap.cow.fi',
  'http://dev.swap.cow.fi',
  'http://swap.cow.fi.evil.example',
  'wss://swap.cow.fi',
  'javascript:https://swap.cow.fi',
  'data:text/html,https://swap.cow.fi',
  'blob:https://swap.cow.fi/11111111-1111-1111-1111-111111111111',
  'https://swap.cow.fi\\@evil.example',
  'https://evil.example\\@swap.cow.fi',
  'https://swap.cow.fi\\evil.example',
  'https://swap.cow.fi\tevil.example',
  'https://swap.cow.fi\nevil.example',
  'https://swap.cow.fi\revil.example',
  'https://swap.cow.fi evil.example',
  ' https://swap.cow.fi',
  'https://swap.cow.fi ',
  'https://swap.cow.fi.',
  'https://.swap.cow.fi',
  'https://SWAP.COW.FI',
  'https://swap。cow。fi',
  'https://sw\u0430p.cow.fi',
  'https://swap.cow.f\u0131',
  'https://localhost.evil.example',
  'http://localhost.evil.example',
  'https://localhost.swap.cow.fi.evil.example',
  'http://127.0.0.1.evil.example',
  'http://127.1',
  'http://127.0.1',
  'http://0.0.0.0',
  'http://0',
  'http://2130706433',
  'http://0x7f.0.0.1',
  'http://0177.0.0.1',
  'http://127.0.0.1%00.evil.example',
  'http://127.0.0.1%2eevil.com',
  'https://localhost%2eevil.com',
  'http://[::ffff:127.0.0.1]',
  'http://[::]',
  'http://localhost#@evil.example',
  'http://evil.example#@localhost',
  'https://preview.example.evil.test',
  'https://preview.example/evil',
  'https://evil.preview.example',
  'http://preview.example',
  '//swap.cow.fi',
  'swap.cow.fi',
  'https:swap.cow.fi',
  'null',
  'https://1.2.3.4',
]

describe('isAllowlistedWidgetOrigin', () => {
  it('allows the origin the host assigned', () => {
    expect(isAllowlistedWidgetOrigin(ASSIGNED, ASSIGNED)).toBe(true)
  })

  it('allows CoW Swap hosts and local dev', () => {
    expect(isAllowlistedWidgetOrigin('https://swap.cow.fi', ASSIGNED)).toBe(true)
    expect(isAllowlistedWidgetOrigin('https://dev.swap.cow.fi', ASSIGNED)).toBe(true)
    expect(isAllowlistedWidgetOrigin('https://staging.swap.cow.fi', ASSIGNED)).toBe(true)
    expect(isAllowlistedWidgetOrigin('http://localhost:3000', ASSIGNED)).toBe(true)
    expect(isAllowlistedWidgetOrigin('https://127.0.0.1:3000', ASSIGNED)).toBe(true)
  })

  it('rejects other origins, including another vercel host and plain http on CoW Swap', () => {
    expect(isAllowlistedWidgetOrigin('https://evil.example', ASSIGNED)).toBe(false)
    expect(isAllowlistedWidgetOrigin('https://other.vercel.app', ASSIGNED)).toBe(false)
    expect(isAllowlistedWidgetOrigin('https://swap.cow.fi.evil.example', ASSIGNED)).toBe(false)
    expect(isAllowlistedWidgetOrigin('http://swap.cow.fi', ASSIGNED)).toBe(false)
    expect(isAllowlistedWidgetOrigin('https://foo.bar.swap.cow.fi', ASSIGNED)).toBe(false)
  })

  it.each(MALICIOUS_ORIGINS)('rejects %j', (origin) => {
    expect(isAllowlistedWidgetOrigin(origin, ASSIGNED)).toBe(false)
  })
})

describe('adoptWidgetIframeOrigin', () => {
  it('updates the current origin only for this iframe window', () => {
    const origin = createWidgetIframeOrigin(ASSIGNED)
    const iframeWindow = window
    const otherWindow = {} as Window

    expect(adoptWidgetIframeOrigin(origin, otherWindow, iframeWindow, 'https://dev.swap.cow.fi')).toBe(false)
    expect(origin.current).toBe(ASSIGNED)

    expect(adoptWidgetIframeOrigin(origin, iframeWindow, iframeWindow, 'https://evil.example')).toBe(false)
    expect(origin.current).toBe(ASSIGNED)

    expect(adoptWidgetIframeOrigin(origin, iframeWindow, iframeWindow, 'https://dev.swap.cow.fi')).toBe(true)
    expect(origin.current).toBe('https://dev.swap.cow.fi')
  })

  it.each(MALICIOUS_ORIGINS)('does not retarget the bridge origin to %j', (nextOrigin) => {
    const origin = createWidgetIframeOrigin(ASSIGNED)

    expect(adoptWidgetIframeOrigin(origin, window, window, nextOrigin)).toBe(false)
    expect(origin.current).toBe(ASSIGNED)
  })
})
