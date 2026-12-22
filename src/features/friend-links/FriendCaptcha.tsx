import HCaptcha from '@hcaptcha/react-hcaptcha'
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react'
import './captcha.css'

// Public site key shared by Web3Forms Free. The form owner must also select
// hCaptcha under Block Spam in the Web3Forms dashboard.
const sitekey = '50b2fe65-b00b-4b9e-ad62-3ba471098be2'

const messages = {
  loading: '正在加载人机验证…',
  ready: '',
  verified: '验证通过。',
  required: '请完成人机验证后提交。',
  expired: '验证已过期，请重新验证。',
  error: '验证加载失败，请检查网络后重试。',
}

export interface CaptchaHandle {
  getToken(): string
  reset(): void
  focus(): void
}

export function FriendCaptcha({ ref }: { ref: Ref<CaptchaHandle> }) {
  const label = useId()
  const wrapper = useRef<HTMLDivElement>(null)
  const widget = useRef<HCaptcha>(null)
  const token = useRef('')
  const [state, setState] = useState<keyof typeof messages>('loading')
  const invalid =
    state === 'expired' || state === 'required' || state === 'error'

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
    <div
      className="friend-captcha"
      aria-label="人机验证"
      aria-describedby={label}
      aria-invalid={invalid}
      role="group"
      ref={wrapper}
      tabIndex={-1}
    >
      <p className="mb-2 text-sm font-semibold">
        人机验证{' '}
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
          重新加载验证
        </button>
      ) : (
        <HCaptcha
          ref={widget}
          sitekey={sitekey}
          size="compact"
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
      )}
      <p
        id={label}
        role="status"
        className={invalid ? 'error-text' : 'text-xs text-steel'}
      >
        {messages[state]}
      </p>
    </div>
  )
}
