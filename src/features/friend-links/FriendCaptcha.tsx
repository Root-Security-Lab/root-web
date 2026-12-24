import HCaptcha from '@hcaptcha/react-hcaptcha'
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react'
import { site } from '../../content/site'
import './captcha.css'

// Public site key shared by Web3Forms Free. The form owner must also select
// hCaptcha under Block Spam in the Web3Forms dashboard.
const sitekey = '50b2fe65-b00b-4b9e-ad62-3ba471098be2'

const messages = site.links.application.captcha
type VerificationState = Exclude<keyof typeof messages, 'label' | 'reload'>
type WidgetSize = 'normal' | 'compact'

export interface CaptchaHandle {
  getToken(): string
  reset(): void
  focus(): void
}

export function FriendCaptcha({ ref }: { ref: Ref<CaptchaHandle> }) {
  const label = useId()
  const host = useRef<HTMLDivElement>(null)
  const wrapper = useRef<HTMLDivElement>(null)
  const widget = useRef<HCaptcha>(null)
  const token = useRef('')
  const [size, setSize] = useState<WidgetSize>()
  const [state, setState] = useState<VerificationState>('loading')
  const invalid =
    state === 'expired' || state === 'required' || state === 'error'

  // Measure the grid cell, never the iframe itself. A replacement widget
  // needs a fresh challenge, but resizing within the same layout does not.
  useEffect(() => {
    const cell = host.current
    if (!cell) return
    let current: WidgetSize | undefined
    function resize(width: number) {
      const next = width >= 304 ? 'normal' : 'compact'
      if (next === current) return
      current = next
      token.current = ''
      setSize(next)
      setState('loading')
    }
    resize(cell.clientWidth)
    const observer = new ResizeObserver(([entry]) =>
      resize(entry.contentRect.width),
    )
    observer.observe(cell)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (state !== 'loading') return
    const timeout = window.setTimeout(() => setState('error'), 15000)
    return () => window.clearTimeout(timeout)
  }, [state])

  useImperativeHandle(
    ref,
    () => ({
      getToken: () => token.current,
      reset() {
        token.current = ''
        widget.current?.resetCaptcha()
        setState((current) => (current === 'verified' ? 'ready' : current))
      },
      focus() {
        setState((current) => (current === 'ready' ? 'required' : current))
        wrapper.current?.focus()
      },
    }),
    [],
  )

  function expire() {
    token.current = ''
    setState('expired')
  }

  return (
    <div ref={host}>
      <div
        className="friend-captcha"
        data-size={size}
        aria-label={messages.label}
        aria-describedby={label}
        aria-invalid={invalid}
        role="group"
        ref={wrapper}
        tabIndex={-1}
      >
        <p className="mb-2 text-sm font-semibold">
          {messages.label}{' '}
          <span className="form-required" aria-hidden="true">
            *
          </span>
        </p>
        {state === 'error' ? (
          <button
            className="form-secondary"
            type="button"
            onClick={() => {
              wrapper.current?.focus()
              setState('loading')
            }}
          >
            {messages.reload}
          </button>
        ) : (
          size && (
            <HCaptcha
              key={size}
              ref={widget}
              sitekey={sitekey}
              size={size}
              reCaptchaCompat={false}
              sentry={false}
              userJourneys={false}
              languageOverride="zh-CN"
              onReady={() => setState('ready')}
              onVerify={(value) => {
                token.current = value
                setState(value ? 'verified' : 'required')
              }}
              onExpire={expire}
              onChalExpired={expire}
              onError={() => {
                token.current = ''
                setState('error')
              }}
            />
          )
        )}
        <p
          id={label}
          role="status"
          className={invalid ? 'error-text' : 'text-xs text-steel'}
        >
          {messages[state]}
        </p>
      </div>
    </div>
  )
}
