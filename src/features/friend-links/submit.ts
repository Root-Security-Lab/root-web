import { friendLinkSchema } from '../../../shared/friendLink.ts'
import content from '../../content/locales/zh-CN/links.json' with { type: 'json' }
import type {
  FeedbackCopy,
  FormResult,
  FormValues,
} from '../../components/form'
import { buildMail } from './mail.ts'

const endpoint = 'https://api.web3forms.com/submit'
const { errors } = content.content.links.application
// https://docs.web3forms.com/getting-started/troubleshooting
const rateLimitFallback = 3600

function retryAfterSeconds(header: string | null, now: number) {
  if (!header) return
  const seconds = /^\d+$/.test(header)
    ? Number(header)
    : Math.ceil((Date.parse(header) - now) / 1000)
  if (
    Number.isSafeInteger(seconds) &&
    seconds >= 0 &&
    seconds <= (Number.MAX_SAFE_INTEGER - now) / 1000
  ) {
    return Math.max(1, seconds)
  }
}

// The free plan pauses submissions until next month. Prefer an explicit
// reset delay. UTC provides a local retry estimate, not a promise of quota.
function nextMonth(now: number) {
  const date = new Date(now)
  const reset = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)
  return Math.max(1, Math.ceil((reset - now) / 1000))
}

function responseDetails(body: unknown) {
  if (!body || typeof body !== 'object') return ''
  const data = body as Record<string, unknown>
  return [data.code, data.error, data.message]
    .filter((item) => typeof item === 'string')
    .join(' ')
    .replaceAll('_', ' ')
}

// No browser storage, custom recipient or user-supplied headers.
export async function submitApplication(
  values: FormValues,
  requestKey: string,
  signal: AbortSignal,
  accessKey: string,
  token: string,
  quota: FeedbackCopy['rate_limited'],
): Promise<FormResult> {
  const checked = friendLinkSchema.safeParse(values)
  if (!checked.success || !accessKey.trim() || !token.trim())
    return { status: 'error' }
  const id = 'FL-' + requestKey.replaceAll('-', '').slice(0, 12).toUpperCase()
  if (!/^FL-[A-F0-9]{12}$/.test(id)) return { status: 'error' }

  const response = await fetch(endpoint, {
    method: 'POST',
    signal,
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: accessKey.trim(),
      ...buildMail(checked.data, id, new Date().toISOString()),
      'h-captcha-response': token,
    }),
  })
  const body: unknown = await response.json().catch(() => null)
  signal.throwIfAborted()
  const now = Date.now()
  const delay = retryAfterSeconds(response.headers.get('Retry-After'), now)
  const details = responseDetails(body)
  // Public API docs don't guarantee a dedicated quota status code.
  // Never display a raw provider message, even on a validation error.
  if (
    /quota.{0,30}(?:exceed|reached|exhaust|used|full)|(?:exceed|reached|exhaust|used).{0,30}quota|monthly.{0,30}limit|limit.{0,40}(?:month|plan)|(?:form )?submission limit (?:has been )?(?:reached|exceeded)/i.test(
      details,
    )
  ) {
    return {
      status: 'rate_limited',
      retryAfter: delay ?? nextMonth(now),
      copy: quota,
    }
  }
  if (response.status === 429) {
    return { status: 'rate_limited', retryAfter: delay ?? rateLimitFallback }
  }
  if (
    response.ok &&
    body &&
    typeof body === 'object' &&
    'success' in body &&
    body.success === true
  ) {
    return { status: 'success', id }
  }
  if (response.status === 408 || response.status === 504) {
    return {
      status: 'error',
      message: errors.gatewayTimeout,
    }
  }
  if (/captcha/i.test(details)) {
    return {
      status: 'error',
      message: errors.captcha,
    }
  }
  return { status: 'error' }
}
