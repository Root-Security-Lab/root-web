import { readFileSync } from 'node:fs'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'

const read = (path) =>
  readFileSync(new URL('../' + path, import.meta.url), 'utf8')

// Test-only helper. Use synthetic data only. No real credentials or outside mail.
export async function startSandbox(
  origin,
  provider = () => Response.json({ id: 'simulated-provider-id' }),
  port,
) {
  const settings = {
    MAIL_FROM: 'form@example.org',
    MAIL_TO: 'office@example.org',
    ALLOWED_ORIGINS: origin,
    HASH_SECRET: crypto.randomUUID(),
    RESEND_API_KEY: 'offline-test-key',
  }
  const calls = []
  const bundle = read('.wrangler/dry-run/index.js')
  const config = JSON.parse(read('wrangler.json'))
  const destination = 'https://api.resend.com/emails'
  if (!bundle.includes(destination)) throw new Error('Unexpected provider')
  // Even if the interception below is broken, never address the real endpoint.
  const script = bundle.replaceAll(destination, 'https://mail.invalid/emails')
  const mf = new Miniflare(
    convertV4MiniflareOptions({
      cf: false,
      host: '127.0.0.1',
      port,
      modules: true,
      script,
      compatibilityDate: config.compatibility_date,
      d1Databases: ['DB'],
      bindings: settings,
      outboundService: async (request) => {
        const call = {
          url: request.url,
          method: request.method,
          key: request.headers.get('Idempotency-Key'),
          body: await request.json(),
        }
        if (!port) calls.push(call)
        return provider(call)
      },
    }),
  )
  try {
    const db = await mf.getD1Database('DB')
    const sql = read('migrations/0001_friend_links.sql')
    await db.exec(sql.replace(/^--.*$/gm, '').replaceAll('\n', ' '))
    return { mf, db, calls, settings }
  } catch (e) {
    await mf.dispose()
    throw e
  }
}
