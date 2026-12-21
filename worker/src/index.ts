import { friendLinkSchema } from '../../shared/friendLink.ts'
import { sendMail, type MailSettings } from './mail.ts'
import { cleanup, finish, identify, reserve } from './store.ts'

type Env = MailSettings & {
  DB: D1Database
  HASH_SECRET: string
  ALLOWED_ORIGINS: string
}

const maxBytes = 16_384
const requestId =
  /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i
const mailbox = /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/u

// Limit actual bytes as well as Content-Length, including streamed requests.
async function readBody(request: Request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > maxBytes)
    return
  const reader = request.body.getReader()
  const bytes = new Uint8Array(maxBytes)
  let offset = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    if (offset + value.byteLength > maxBytes) {
      await reader.cancel()
      return
    }
    bytes.set(value, offset)
    offset += value.byteLength
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(
    bytes.subarray(0, offset),
  )
}

async function handle(request: Request, env: Env): Promise<Response> {
  const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' })
  const error = (status: number) =>
    Response.json({ status: 'error' }, { status, headers })
  const wait = (seconds: number) => {
    headers.set('Retry-After', String(seconds))
    return Response.json({ status: 'rate_limited' }, { status: 429, headers })
  }
  const success = (id: string) =>
    Response.json({ status: 'success', id }, { headers })

  const url = new URL(request.url)
  if (url.pathname !== '/api/friend-links' || url.search) return error(404)
  const origin = request.headers.get('Origin')
  const allowed = env.ALLOWED_ORIGINS?.split(',').map((value) => value.trim())
  if (!origin || origin === 'null' || !allowed?.includes(origin))
    return error(403)
  headers.set('Access-Control-Allow-Origin', origin)
  headers.set('Access-Control-Expose-Headers', 'Retry-After')
  if (request.method === 'OPTIONS') {
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key')
    return new Response(null, { status: 204, headers })
  }
  if (request.method !== 'POST') return error(405)
  const type = request.headers
    .get('Content-Type')
    ?.split(';')[0]
    .trim()
    .toLowerCase()
  if (type !== 'application/json') return error(415)
  const key = request.headers.get('Idempotency-Key')
  if (!key || !requestId.test(key)) return error(400)

  let body: unknown
  try {
    const raw = await readBody(request)
    if (raw === undefined) return error(413)
    body = JSON.parse(raw)
  } catch {
    return error(400)
  }
  const parsed = friendLinkSchema.safeParse(body)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const name = issue.path[0]
      if (
        typeof name === 'string' &&
        Object.hasOwn(friendLinkSchema.shape, name)
      ) {
        fieldErrors[name] ??= '请检查此项的格式和长度。'
      }
    }
    return Response.json(
      { status: 'error', fieldErrors },
      { status: 422, headers },
    )
  }

  const ip = request.headers.get('CF-Connecting-IP')
  if (
    !ip ||
    !env.DB ||
    !env.RESEND_API_KEY ||
    !env.HASH_SECRET ||
    env.HASH_SECRET.length < 32 ||
    !mailbox.test(env.MAIL_FROM) ||
    !mailbox.test(env.MAIL_TO)
  )
    return error(503)

  const data = parsed.data
  try {
    const identity = await identify(
      env.HASH_SECRET,
      key.toLowerCase(),
      JSON.stringify(data),
      ip,
      data.email,
    )
    const reservation = await reserve(env.DB, identity, Date.now())
    if (reservation.kind === 'conflict') return error(409)
    if (reservation.kind === 'wait') return wait(reservation.seconds)
    if (reservation.kind === 'accepted') return success(reservation.id)

    const { application, lease } = reservation
    const result = await sendMail(env, data, application).catch(
      (error: unknown) => ({
        accepted: false,
        retryAfter: 0,
        timedOut: error instanceof Error && error.name === 'TimeoutError',
      }),
    )
    await finish(
      env.DB,
      application.id,
      lease,
      result.accepted,
      result.retryAfter,
    )
    if (result.retryAfter) return wait(result.retryAfter)
    if ('timedOut' in result && result.timedOut) return error(504)
    return result.accepted ? success(application.id) : error(502)
  } catch {
    // Network and D1 errors must never surface provider details or applicant data.
    return error(503)
  }
}

export default {
  fetch: handle,
  async scheduled(_event: ScheduledController, env: Env) {
    await cleanup(env.DB, Date.now())
  },
} satisfies ExportedHandler<Env>
