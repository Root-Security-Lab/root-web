import { friendLinkSchema } from '../../../shared/friendLink'
import type { PublicFormProps } from '../../components/form'

/** Retry-After may contain either delay-seconds or an HTTP date. */
export function retryAfterSeconds(header: string | null, now = Date.now()) {
  if (
    header &&
    /^\d+$/.test(header) &&
    Number.isSafeInteger(Number(header)) &&
    Number(header) > 0
  )
    return Number(header)
  const deadline = header ? Date.parse(header) : NaN
  if (Number.isFinite(deadline) && deadline > now)
    return Math.ceil((deadline - now) / 1000)
  return 60
}

export function submitTo(endpoint: string): PublicFormProps['onSubmit'] {
  return async (values, key, signal) => {
    const checked = friendLinkSchema.safeParse(values)
    if (!checked.success) return { status: 'error' }
    const url = new URL(endpoint)
    const local = ['localhost', '127.0.0.1'].includes(window.location.hostname)
    if (
      url.protocol !== 'https:' &&
      !(
        local &&
        url.protocol === 'http:' &&
        ['localhost', '127.0.0.1'].includes(url.hostname)
      )
    )
      return { status: 'error' }
    if (
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== '/api/friend-links'
    )
      return { status: 'error' }
    const response = await fetch(url, {
      method: 'POST',
      signal,
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify(checked.data),
    })
    if (response.status === 429)
      return {
        status: 'rate_limited',
        retryAfter: retryAfterSeconds(response.headers.get('Retry-After')),
      }
    if (response.status === 504)
      return {
        status: 'error',
        message: '发送超时，请稍后重试。您的填写内容已保留。',
      }
    if (!response.ok && response.status !== 422) return { status: 'error' }
    const body: unknown = await response.json()
    if (!body || typeof body !== 'object' || !('status' in body))
      return { status: 'error' }
    if (
      response.status === 422 &&
      'fieldErrors' in body &&
      body.fieldErrors &&
      typeof body.fieldErrors === 'object'
    ) {
      // Never reflect arbitrary upstream text or applicant data into the page.
      const names = Object.keys(body.fieldErrors).filter((name) =>
        Object.hasOwn(friendLinkSchema.shape, name),
      )
      return {
        status: 'error',
        fieldErrors: Object.fromEntries(
          names.map((name) => [name, '请检查此项的格式和长度。']),
        ),
      }
    }
    if (
      (response.status === 200 || response.status === 201) &&
      body.status === 'success' &&
      'id' in body &&
      typeof body.id === 'string' &&
      /^FL-[A-Z0-9-]{6,30}$/.test(body.id)
    ) {
      return { status: 'success', id: body.id }
    }
    return { status: 'error' }
  }
}
