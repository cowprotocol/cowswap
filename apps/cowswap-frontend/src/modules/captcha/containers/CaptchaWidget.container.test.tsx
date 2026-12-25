import { Provider as JotaiProvider } from 'jotai'
import { createStore } from 'jotai/vanilla'
import { act, CSSProperties, ReactNode, Ref } from 'react'

import { useFeatureFlags, useTheme } from '@cowprotocol/common-hooks'

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { setBearerToken } from 'cowSdk'
import { bffRateLimitedAtom } from 'entities/captcha/state/bffRateLimitedAtom'
import { captchaErrorAtom } from 'entities/captcha/state/captchaErrorAtom'
import { captchaInteractionRequiredAtom } from 'entities/captcha/state/captchaInteractionRequiredAtom'
import { captchaJwtAtom } from 'entities/captcha/state/captchaJwtAtom'

import { useActiveLocale } from 'legacy/hooks/useActiveLocale'

import { CaptchaWidget } from './CaptchaWidget.container'

import { exchangeTurnstileToken } from '../api/captchaApi'
import { CaptchaModalProps } from '../pure/CaptchaModal.pure'
import { captchaSlotAtom } from '../state/captchaSlot.atoms'

jest.mock('@cowprotocol/common-hooks', () => {
  const actualModule = jest.requireActual('@cowprotocol/common-hooks')

  return {
    ...actualModule,
    useFeatureFlags: jest.fn(),
    useTheme: jest.fn(),
  }
})

const mockReset = jest.fn()
const mockMount = jest.fn()
const mockTrack = jest.fn()

jest.mock('@cowprotocol/analytics', () => ({
  __esModule: true,
  __resetGtmInstance: jest.fn(),
  createCowTracker: () => (event: unknown) => mockTrack(event),
}))

interface TurnstileMockProps {
  ref?: Ref<{ reset(): void; execute(): void }>
  onWidgetLoad(widgetId: string): void
  onBeforeInteractive(): void
  onAfterInteractive(): void
  onSuccess(token: string): void
  onError(errorCode: string): void
  onUnsupported(): void
  scriptOptions: { onError(): void }
  options: { language?: string }
  style: CSSProperties
  inert: boolean
}

jest.mock('@marsidev/react-turnstile', () => {
  const { useEffect, useImperativeHandle } = jest.requireActual<typeof import('react')>('react')

  return {
    __esModule: true,
    DEFAULT_SCRIPT_ID: 'cf-turnstile-script',
    SCRIPT_URL: 'https://challenges.cloudflare.com/turnstile/v0/api.js',
    Turnstile: (props: TurnstileMockProps) => {
      useImperativeHandle(props.ref, () => ({ reset: mockReset, execute: () => undefined }))
      useEffect(() => mockMount(), [])

      return (
        <div data-testid="turnstile" data-language={props.options.language} style={props.style} inert={props.inert}>
          <button
            data-testid="widget-load"
            onClick={() => props.onWidgetLoad(`widget-${mockMount.mock.calls.length}`)}
          />
          <button data-testid="before-interactive" onClick={props.onBeforeInteractive} />
          <button data-testid="after-interactive" onClick={props.onAfterInteractive} />
          <button data-testid="success" onClick={() => props.onSuccess('turnstile-token')} />
          <button data-testid="error" onClick={() => props.onError('300030')} />
          <button data-testid="script-error" onClick={() => props.scriptOptions.onError()} />
          <button data-testid="unsupported" onClick={props.onUnsupported} />
        </div>
      )
    },
  }
})

jest.mock('../pure/CaptchaModal.pure', () => ({
  CaptchaModal: ({ isOpen, turnstileTargetRef }: CaptchaModalProps) =>
    isOpen ? (
      <div data-testid="captcha-modal">
        <div ref={turnstileTargetRef} />
      </div>
    ) : null,
}))

jest.mock('legacy/hooks/useActiveLocale', () => ({
  useActiveLocale: jest.fn(),
}))

jest.mock('cowSdk', () => ({
  setBearerToken: jest.fn(),
}))

jest.mock('../api/captchaApi', () => ({
  exchangeTurnstileToken: jest.fn(),
}))

jest.mock('../config/captcha.const', () => ({
  TURNSTILE_DEMO_INTERACTIVE_SITE_KEY: 'demo-site-key',
  TURNSTILE_SITE_KEY: 'site-key',
}))

const useThemeMock = useTheme as jest.MockedFunction<typeof useTheme>
const useFeatureFlagsMock = useFeatureFlags as jest.MockedFunction<typeof useFeatureFlags>
const useActiveLocaleMock = useActiveLocale as jest.MockedFunction<typeof useActiveLocale>
const setBearerTokenMock = setBearerToken as jest.MockedFunction<typeof setBearerToken>
const exchangeTurnstileTokenMock = exchangeTurnstileToken as jest.MockedFunction<typeof exchangeTurnstileToken>

function createJwt(): string {
  const payload = globalThis
    .btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

  return `header.${payload}.signature`
}

function renderWithStore(store = createStore()): ReturnType<typeof render> {
  function Wrapper({ children }: { children: ReactNode }): ReactNode {
    return <JotaiProvider store={store}>{children}</JotaiProvider>
  }

  return render(<CaptchaWidget />, { wrapper: Wrapper })
}

describe('CaptchaWidget', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
    useThemeMock.mockReturnValue({ darkMode: false } as ReturnType<typeof useTheme>)
    useFeatureFlagsMock.mockReturnValue({})
    useActiveLocaleMock.mockReturnValue('en-US')
  })

  afterEach(() => jest.useRealTimers())

  it('renders Turnstile into the trade form slot when there is one', () => {
    const store = createStore()
    const slot = document.createElement('div')
    document.body.appendChild(slot)
    store.set(captchaSlotAtom, slot)
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })

    const { container } = renderWithStore(store)

    expect(slot.contains(screen.getByTestId('turnstile'))).toBe(true)
    expect(container.contains(screen.getByTestId('turnstile'))).toBe(false)
    slot.remove()
  })

  it('keeps Turnstile mounted after a challenge error', () => {
    const store = createStore()
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })

    renderWithStore(store)
    fireEvent.click(screen.getByTestId('error'))

    expect(screen.getByTestId('turnstile')).not.toBeNull()
    expect(store.get(captchaErrorAtom)).not.toBeNull()
  })

  it('resets Turnstile after a backoff delay when the JWT exchange fails, tracking the failure once', async () => {
    jest.useFakeTimers()
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })
    exchangeTurnstileTokenMock.mockRejectedValue(new Error('exchange failed'))

    renderWithStore()
    await act(async () => fireEvent.click(screen.getByTestId('success')))

    expect(mockReset).not.toHaveBeenCalled()
    act(() => jest.advanceTimersByTime(1000))
    expect(mockReset).toHaveBeenCalledTimes(1)

    await act(async () => fireEvent.click(screen.getByTestId('success')))
    expect(mockTrack.mock.calls.filter(([event]) => event.reason === 'jwtExchangeFailed')).toHaveLength(1)
  })

  it('resets the interaction flag and drops a pending exchange retry when Turnstile moves into the trade form', async () => {
    jest.useFakeTimers()
    const store = createStore()
    const slot = document.createElement('div')
    document.body.appendChild(slot)
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })
    let rejectExchange: (error: Error) => void = () => undefined
    exchangeTurnstileTokenMock.mockReturnValue(
      new Promise<never>((_, reject) => {
        rejectExchange = reject
      }),
    )

    renderWithStore(store)
    fireEvent.click(screen.getByTestId('widget-load'))
    fireEvent.click(screen.getByTestId('success'))
    fireEvent.click(screen.getByTestId('before-interactive'))

    act(() => store.set(captchaSlotAtom, slot))
    expect(store.get(captchaInteractionRequiredAtom)).toBe(false)

    fireEvent.click(screen.getByTestId('widget-load'))
    await act(async () => rejectExchange(new Error('exchange failed')))
    act(() => jest.advanceTimersByTime(30_000))
    expect(mockReset).not.toHaveBeenCalled()
    slot.remove()
  })

  it('clears the captcha error once a JWT arrives', async () => {
    const store = createStore()
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })
    exchangeTurnstileTokenMock.mockRejectedValueOnce(new Error('exchange failed')).mockResolvedValueOnce(createJwt())

    renderWithStore(store)
    await act(async () => fireEvent.click(screen.getByTestId('success')))
    expect(store.get(captchaErrorAtom)).not.toBeNull()

    await act(async () => fireEvent.click(screen.getByTestId('success')))
    await waitFor(() => expect(store.get(captchaErrorAtom)).toBeNull())
  })

  it('gives the script api.js swapped in when it upgraded itself the id react-turnstile looks for', () => {
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=cb&render=explicit&_upgrade=true'
    document.head.appendChild(script)

    renderWithStore()

    expect(script.id).toBe('cf-turnstile-script')
    script.remove()
  })

  it('drops a failed Turnstile script at once and remounts Turnstile after a backoff delay', () => {
    jest.useFakeTimers()
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })
    const script = document.createElement('script')
    script.id = 'cf-turnstile-script'
    document.body.appendChild(script)

    renderWithStore()
    fireEvent.click(screen.getByTestId('script-error'))

    expect(document.getElementById('cf-turnstile-script')).toBeNull()
    expect(screen.queryByTestId('turnstile')).toBeNull()

    act(() => jest.advanceTimersByTime(1000))
    expect(mockMount).toHaveBeenCalledTimes(2)
  })

  it('remounts Turnstile when a JWT from another tab arrives and expires during a script retry', () => {
    const store = createStore()
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })

    renderWithStore(store)
    fireEvent.click(screen.getByTestId('script-error'))
    act(() => store.set(captchaJwtAtom, createJwt()))
    act(() => store.set(captchaJwtAtom, null))

    expect(screen.getByTestId('turnstile')).not.toBeNull()
  })

  it('does not clear stored captcha state when the captcha flag is missing', () => {
    const store = createStore()
    const jwt = createJwt()

    store.set(captchaJwtAtom, jwt)

    renderWithStore(store)

    expect(screen.queryByTestId('turnstile')).toBeNull()
    expect(exchangeTurnstileTokenMock).not.toHaveBeenCalled()
    expect(setBearerTokenMock).not.toHaveBeenCalled()
    expect(store.get(captchaJwtAtom)?.token).toBe(jwt)
  })

  it('does not render when the captcha flag is disabled', () => {
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: false })

    renderWithStore()

    expect(screen.queryByTestId('turnstile')).toBeNull()
  })

  it('renders Turnstile when the captcha flag is enabled', () => {
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })

    renderWithStore()

    expect(screen.getByTestId('turnstile')).not.toBeNull()
  })

  it('uses the active app locale for Turnstile', () => {
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })
    useActiveLocaleMock.mockReturnValue('ru-RU')

    renderWithStore()

    expect(screen.getByTestId('turnstile').getAttribute('data-language')).toBe('ru-ru')
  })

  it('uses the default locale for the pseudo locale', () => {
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })
    useActiveLocaleMock.mockReturnValue('pseudo')

    renderWithStore()

    expect(screen.getByTestId('turnstile').getAttribute('data-language')).toBe('en-us')
  })

  it('tracks when the CAPTCHA requires interaction', () => {
    const store = createStore()
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })

    renderWithStore(store)

    expect(store.get(captchaInteractionRequiredAtom)).toBe(false)

    fireEvent.click(screen.getByTestId('before-interactive'))
    expect(store.get(captchaInteractionRequiredAtom)).toBe(true)

    fireEvent.click(screen.getByTestId('after-interactive'))
    expect(store.get(captchaInteractionRequiredAtom)).toBe(false)
  })

  it('clears a stored captcha JWT and bearer token when the flag is disabled', async () => {
    const store = createStore()
    const jwt = createJwt()

    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })
    store.set(captchaJwtAtom, jwt)

    const view = renderWithStore(store)

    await waitFor(() => expect(setBearerTokenMock).toHaveBeenCalledWith(jwt))

    act(() => {
      useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: false })
      view.rerender(<CaptchaWidget />)
    })

    await waitFor(() => {
      expect(store.get(captchaJwtAtom)).toBeNull()
      expect(setBearerTokenMock).toHaveBeenLastCalledWith(null)
    })
  })

  it('hides Turnstile in the trade form after an error, without restarting it', () => {
    const store = createStore()
    const slot = document.createElement('div')
    document.body.appendChild(slot)
    store.set(captchaSlotAtom, slot)
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })

    renderWithStore(store)
    expect(screen.getByTestId('turnstile').style.position).toBe('')

    fireEvent.click(screen.getByTestId('error'))

    const turnstile = screen.getByTestId('turnstile')
    expect(slot.contains(turnstile)).toBe(true)
    expect(turnstile.style.position).toBe('fixed')
    expect(turnstile.hasAttribute('inert')).toBe(true)
    expect(mockMount).toHaveBeenCalledTimes(1)
    slot.remove()
  })

  it('tracks a challenge error with its Cloudflare error code', () => {
    useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })

    renderWithStore()
    fireEvent.click(screen.getByTestId('error'))

    expect(mockTrack).toHaveBeenCalledWith({
      action: 'captcha_challenge_failed',
      reason: 'turnstileError',
      errorCode: '300030',
    })
  })

  describe('after a BFF 429', () => {
    const modal = (): HTMLElement | null => screen.queryByTestId('captcha-modal')

    function renderRateLimited(slot?: HTMLElement): void {
      const store = createStore()
      store.set(bffRateLimitedAtom, true)
      if (slot) store.set(captchaSlotAtom, slot)
      useFeatureFlagsMock.mockReturnValue({ isCaptchaEnabled: true })

      renderWithStore(store)
    }

    it('moves Turnstile into the modal when the challenge needs interaction off trade pages', () => {
      renderRateLimited()
      fireEvent.click(screen.getByTestId('before-interactive'))

      expect(modal()?.contains(screen.getByTestId('turnstile'))).toBe(true)
    })

    it('keeps Turnstile visible in the modal after an error off trade pages', () => {
      renderRateLimited()
      fireEvent.click(screen.getByTestId('error'))

      expect(modal()?.contains(screen.getByTestId('turnstile'))).toBe(true)
      expect(screen.getByTestId('turnstile').style.position).toBe('')
    })

    it('moves Turnstile from the trade form into the modal after an error, visible', () => {
      const slot = document.createElement('div')
      document.body.appendChild(slot)

      renderRateLimited(slot)
      fireEvent.click(screen.getByTestId('error'))

      const turnstile = screen.getByTestId('turnstile')
      expect(modal()?.contains(turnstile)).toBe(true)
      expect(turnstile.style.position).toBe('')
      expect(turnstile.hasAttribute('inert')).toBe(false)
      slot.remove()
    })

    it('shows the modal without Turnstile while a failed script waits for its retry', () => {
      jest.useFakeTimers()
      renderRateLimited()
      fireEvent.click(screen.getByTestId('script-error'))

      expect(modal()).not.toBeNull()
      expect(screen.queryByTestId('turnstile')).toBeNull()
    })

    it('keeps the modal closed in a browser Turnstile does not support', () => {
      renderRateLimited()
      fireEvent.click(screen.getByTestId('unsupported'))

      expect(modal()).toBeNull()
    })
  })
})
