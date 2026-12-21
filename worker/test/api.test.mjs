import assert from 'node:assert/strict'
import { startSandbox } from './sandbox.mjs'
import { after, before, beforeEach, test } from 'node:test'

const origin = 'https://review.example.org'
const endpoint = 'https://form.example.org/api/friend-links'
const sample = {
  name: '  示例社团  ',
  email: 'contact@example.org',
  url: 'https://example.org/site',
  description: '  第一行\n第二行 <标记> & 说明  ',
  category: '高校 / 社团',
  consent: true,
}

let db, mf, calls, provider, settings
before(async () => {
  const sandbox = await startSandbox(origin, (call) => provider(call))
  ;({ db, mf, calls, settings } = sandbox)
})
beforeEach(async () => {
  await db.exec('DELETE FROM applications; DELETE FROM rate_limits;')
  calls.length = 0
  provider = () => Response.json({ id: 'simulated-provider-id' })
})
after(async () => {
  await mf?.dispose()
})

function submit(data = sample, key = crypto.randomUUID(), extra = {}) {
  return mf.dispatchFetch(endpoint, {
    method: 'POST',
    headers: {
      Origin: origin,
      'Content-Type': 'application/json',
      'Idempotency-Key': key,
      ...extra,
    },
    body: typeof data === 'string' ? data : JSON.stringify(data),
  })
}

test('only the configured browser origin can use preflight and POST', async () => {
  const preflight = await mf.dispatchFetch(endpoint, {
    method: 'OPTIONS',
    headers: { Origin: origin },
  })
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin)
  assert.match(
    preflight.headers.get('Access-Control-Allow-Headers'),
    /Idempotency-Key/,
  )
  const denied = await submit(sample, undefined, {
    Origin: 'https://other.example.org',
  })
  assert.equal(denied.status, 403)
  assert.equal(denied.headers.has('Access-Control-Allow-Origin'), false)
  assert.equal(
    (await mf.dispatchFetch(endpoint, { headers: { Origin: origin } })).status,
    405,
  )
  assert.equal(
    (await submit(sample, undefined, { 'Content-Type': 'text/plain' })).status,
    415,
  )
  assert.equal((await submit(sample, 'not-a-key')).status, 400)
  assert.equal((await submit('{')).status, 400)
  assert.equal(
    (await submit({ ...sample, description: 'x'.repeat(17000) })).status,
    413,
  )
  assert.equal(calls.length, 0)
})

test('schema rejects unsupported fields, control characters, bad values and missing consent before delivery', async () => {
  const invalid = [
    { name: '   ' },
    { name: '甲'.repeat(81) },
    { name: '名称\n下一行' },
    { email: 'invalid' },
    { email: 'a@example.org\r\n' },
    { email: 'a'.repeat(248) + '@example.org' },
    { url: 'file:///demo' },
    { url: 'https://example.org/' + 'a'.repeat(490) },
    { category: '未列出的类别' },
    { description: '  ' },
    { description: '甲'.repeat(301) },
    { logo: '  ' },
    { logo: 'ftp://example.org' },
    { reciprocal: 'file:///demo' },
    { consent: false },
    { consent: 'true' },
    { consent: undefined },
    { to: 'other@example.org' },
  ]
  for (const change of invalid) {
    const response = await submit({ ...sample, ...change })
    const field = Object.keys(change)[0]
    assert.equal(response.status, 422, field)
    const result = await response.json()
    assert.equal(result.status, 'error')
    if (field !== 'to') assert.ok(result.fieldErrors[field], field)
    assert.ok(!JSON.stringify(result).includes(sample.email))
  }
  assert.equal(calls.length, 0)
})

test('renders a complete escaped mail, caches no raw application data and returns the application ID', async () => {
  const response = await submit()
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  const result = await response.json()
  assert.deepEqual(Object.keys(result).sort(), ['id', 'status'])
  assert.equal(result.status, 'success')
  assert.match(result.id, /^FL-[A-F0-9]{12}$/)
  assert.equal(calls.length, 1)
  const { body, key, url, method } = calls[0]
  assert.equal(url, 'https://mail.invalid/emails')
  assert.equal(method, 'POST')
  assert.equal(key, 'friend-link/' + result.id)
  assert.deepEqual(body.to, [settings.MAIL_TO])
  assert.equal(body.from, settings.MAIL_FROM)
  assert.equal(body.reply_to, sample.email)
  assert.equal(body.subject, '[官网友链申请] 示例社团')
  for (const value of [
    result.id,
    sample.url,
    sample.email,
    sample.category,
    '示例社团',
    '第一行',
    '第二行',
    'Logo 链接：未填写',
    '对方友链页面：未填写',
    '同意审核用途：是',
  ]) {
    assert.ok(body.text.includes(value), value)
  }
  assert.match(body.text, /提交时间：\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d.\d{3}Z/)
  assert.ok(body.html.includes('&lt;标记&gt; &amp; 说明'))
  const persisted = JSON.stringify(
    (
      await db.batch([
        db.prepare('SELECT * FROM applications'),
        db.prepare('SELECT * FROM rate_limits'),
      ])
    ).map((result) => result.results),
  )
  for (const value of [
    sample.email,
    sample.url,
    '示例社团',
    '第一行',
    settings.MAIL_TO,
  ]) {
    assert.ok(!persisted.includes(value))
  }
})

test('concurrent duplicate, replay, body conflict and repeat from a new tab dispatch once', async () => {
  const key = crypto.randomUUID()
  let release
  const gate = new Promise((resolve) => {
    release = resolve
  })
  provider = async () => {
    await gate
    return Response.json({ id: 'mock-id' })
  }
  const requests = [submit(sample, key), submit(sample, key)]
  try {
    const busy = await Promise.race(requests)
    assert.equal(busy.status, 429)
    assert.ok(Number(busy.headers.get('Retry-After')) > 0)
  } finally {
    release()
  }
  const results = await Promise.all(requests)
  const accepted = await results.find((response) => response.ok)?.json()
  assert.ok(accepted)
  assert.deepEqual(await (await submit(sample, key)).json(), accepted)
  assert.deepEqual(await (await submit()).json(), accepted)
  assert.equal(
    (await submit({ ...sample, name: '改过的申请' }, key)).status,
    409,
  )
  assert.equal(calls.length, 1)
})

test('provider failure or missing receipt never succeeds; retries retain ID, timestamp and provider key', async () => {
  const key = crypto.randomUUID()
  const data = {
    ...sample,
    logo: 'https://example.org/logo',
    reciprocal: 'https://example.org/links',
  }
  for (const response of [
    new Response('provider failure', { status: 502 }),
    Response.json({}),
  ]) {
    provider = () => response
    const failed = await submit(data, key)
    assert.equal(failed.status, 502)
    assert.deepEqual(await failed.json(), { status: 'error' })
  }
  provider = () => Response.json({ id: 'mail-id' })
  assert.equal((await submit(data, key)).status, 200)
  assert.equal(calls.length, 3)
  assert.deepEqual(calls[0], calls[1])
  assert.deepEqual(calls[1], calls[2])
  assert.ok(calls[0].body.text.includes(data.logo))
  assert.ok(calls[0].body.text.includes(data.reciprocal))
})

test('provider Retry-After propagates and prevents early resubmission', async () => {
  const key = crypto.randomUUID()
  provider = () =>
    new Response(null, { status: 429, headers: { 'Retry-After': '37' } })
  const response = await submit(sample, key)
  assert.equal(response.status, 429)
  assert.equal(response.headers.get('Retry-After'), '37')
  assert.equal(
    response.headers.get('Access-Control-Expose-Headers'),
    'Retry-After',
  )
  assert.deepEqual(await response.json(), { status: 'rate_limited' })
  assert.equal((await submit(sample, key)).status, 429)
  assert.equal(calls.length, 1)
})

test('mailbox and source quotas block new applications then recover after expiry', async () => {
  for (let i = 0; i < 3; i++)
    assert.ok((await submit({ ...sample, name: '示例' + i })).ok)
  const limited = await submit()
  assert.equal(limited.status, 429)
  assert.ok(Number(limited.headers.get('Retry-After')) > 3500)
  assert.ok((await submit({ ...sample, email: 'second@example.org' })).ok)
  const sourceBlocked = await submit({ ...sample, email: 'third@example.org' })
  assert.equal(sourceBlocked.status, 429)
  assert.ok(Number(sourceBlocked.headers.get('Retry-After')) <= 600)
  assert.equal(calls.length, 4)
  await db.exec('UPDATE rate_limits SET resets_at=0')
  assert.ok((await submit()).ok)
  assert.equal(calls.length, 5)
})

test('a stale lease after receipt loss reuses the provider key and lifetime of the original message', async () => {
  const key = crypto.randomUUID()
  const initial = await submit(sample, key)
  assert.equal(initial.status, 200)
  const id = (await initial.json()).id
  await db.exec('UPDATE applications SET accepted=0, lease_until=0')
  const retry = await submit(sample, key)
  assert.equal((await retry.json()).id, id)
  assert.equal(calls.length, 2)
  assert.deepEqual(calls[0], calls[1])
  await db.exec(
    'UPDATE applications SET accepted=0, lease_until=0, created_at=created_at-83160000',
  )
  assert.equal((await submit(sample, key)).status, 429)
  assert.equal(calls.length, 2)
  await db.exec('UPDATE applications SET created_at=created_at-7200000')
  const replacement = await submit(sample, key)
  assert.equal(replacement.status, 200)
  assert.notEqual((await replacement.json()).id, id)
})

test(
  'an out-of-time provider response does not report success',
  { timeout: 13000 },
  async () => {
    provider = async () => {
      await new Promise((resolve) => setTimeout(resolve, 8700))
      return Response.json({ id: 'late-result' })
    }
    const response = await submit()
    assert.equal(response.status, 504)
    assert.deepEqual(await response.json(), { status: 'error' })
  },
)
