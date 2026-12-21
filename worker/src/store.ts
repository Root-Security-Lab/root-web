const HOUR = 3_600_000
const LEASE = 20_000
// Resend remembers each idempotency key for 24h. Stop issuing retries early.
const RETRY_WINDOW = 23 * HOUR
const RETENTION = 24 * HOUR

type Identity = { request: string; payload: string; ip: string; email: string }

export type Application = { id: string; created_at: number }
type Stored = Application & {
  payload_hash: string
  lease_until: number
  accepted: number
}

type Reservation =
  | { kind: 'send'; application: Application; lease: string }
  | { kind: 'accepted'; id: string }
  | { kind: 'conflict' }
  | { kind: 'wait'; seconds: number }

export async function identify(
  secret: string,
  requestId: string,
  payload: string,
  ip: string,
  email: string,
): Promise<Identity> {
  const bytes = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    bytes.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = async (label: string, value: string) => {
    const signature = await crypto.subtle.sign(
      'HMAC',
      key,
      bytes.encode(label + ':' + value),
    )
    return btoa(String.fromCharCode(...new Uint8Array(signature)))
  }
  const [request, body, source, address] = await Promise.all([
    mac('request', requestId),
    mac('payload', payload),
    mac('ip', ip),
    mac('email', email.toLowerCase()),
  ])
  return { request, payload: body, ip: source, email: address }
}

function waitUntil(expires: number, now: number): Reservation {
  return {
    kind: 'wait',
    seconds: Math.max(1, Math.ceil((expires - now) / 1000)),
  }
}

async function checkQuota(
  db: D1Database,
  bucket: string,
  now: number,
  limit: number,
  duration: number,
): Promise<Reservation | null> {
  const quota = await db
    .prepare(
      `
    INSERT INTO rate_limits (bucket, hits, resets_at) VALUES (?, 1, ?)
    ON CONFLICT(bucket) DO UPDATE SET
      hits = CASE WHEN resets_at <= ? THEN 1 ELSE hits + 1 END,
      resets_at = CASE WHEN resets_at <= ? THEN excluded.resets_at ELSE resets_at END
    RETURNING hits, resets_at
  `,
    )
    .bind(bucket, now + duration, now, now)
    .first<{ hits: number; resets_at: number }>()
  if (!quota) throw new Error('quota unavailable')
  return quota.hits > limit ? waitUntil(quota.resets_at, now) : null
}

export async function reserve(
  db: D1Database,
  key: Identity,
  now: number,
): Promise<Reservation> {
  const old = await db
    .prepare(
      `
    SELECT id, created_at, payload_hash, lease_until, accepted
    FROM applications WHERE request_hash = ? OR payload_hash = ?
    ORDER BY request_hash = ? DESC LIMIT 1
  `,
    )
    .bind(key.request, key.payload, key.request)
    .first<Stored>()

  if (old && old.created_at <= now - RETENTION) {
    // Honor the retry deadline even when the hourly cleanup has not run yet.
    await db
      .prepare('DELETE FROM applications WHERE id = ? AND created_at <= ?')
      .bind(old.id, now - RETENTION)
      .run()
  } else if (old) {
    if (old.payload_hash !== key.payload) return { kind: 'conflict' }
    if (old.accepted) return { kind: 'accepted', id: old.id }
    if (old.lease_until > now) return waitUntil(old.lease_until, now)
    if (old.created_at <= now - RETRY_WINDOW) {
      return waitUntil(old.created_at + RETENTION, now)
    }
  }

  // One atomic update per quota. A blocked source never spends the mail quota.
  const blocked =
    (await checkQuota(db, key.ip, now, 5, 10 * 60_000)) ??
    (await checkQuota(db, key.email, now, 3, HOUR))
  if (blocked) return blocked

  const lease = crypto.randomUUID()
  const id =
    'FL-' + crypto.randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()
  // The unique constraints serialize both double clicks and identical re-submits.
  // A retry after an expired lease must retain the original ID and mail timestamp.
  const application = await db
    .prepare(
      `
    INSERT INTO applications (id, request_hash, payload_hash, created_at, lease, lease_until)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(payload_hash) DO UPDATE SET lease = excluded.lease, lease_until = excluded.lease_until
      WHERE payload_hash = excluded.payload_hash AND accepted = 0
        AND lease_until <= ? AND created_at > ?
    ON CONFLICT DO NOTHING
    RETURNING id, created_at
  `,
    )
    .bind(
      id,
      key.request,
      key.payload,
      now,
      lease,
      now + LEASE,
      now,
      now - RETRY_WINDOW,
    )
    .first<Application>()
  return application
    ? { kind: 'send', application, lease }
    : waitUntil(now + LEASE, now)
}

export async function finish(
  db: D1Database,
  id: string,
  lease: string,
  accepted: boolean,
  retryAfter = 0,
): Promise<void> {
  const result = await db
    .prepare(
      `
    UPDATE applications SET accepted = ?, lease_until = ?
    WHERE id = ? AND lease = ? AND accepted = 0
  `,
    )
    .bind(accepted ? 1 : 0, Date.now() + retryAfter * 1000, id, lease)
    .run()
  if (result.meta.changes !== 1) throw new Error('lost reservation')
}

export async function cleanup(db: D1Database, now: number): Promise<void> {
  await db.batch([
    db.prepare('DELETE FROM rate_limits WHERE resets_at <= ?').bind(now),
    db
      .prepare('DELETE FROM applications WHERE created_at <= ?')
      .bind(now - RETENTION),
  ])
}
