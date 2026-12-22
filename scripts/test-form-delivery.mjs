// Exercise the actual adapter with a synthetic fetch. No real credentials or requests.
import assert from 'node:assert/strict'
import test, { beforeEach, afterEach } from 'node:test'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { submitApplication } from '../src/features/friend-links/submit.ts'

const sample = {
  name: '  示例开源社团  ',
  url: 'https://example.org/',
  category: '开源社区',
  description: '  仅供本机测试。  ',
  email: 'applicant@example.org',
  consent: true,
  logo: '',
  reciprocal: '',
}
const quota = {
  title: '本月额度已用完',
  description: '下月重试',
  detail: '内容已保留',
  action: '返回表单',
}
const original = globalThis.fetch
let calls, reply
beforeEach(() => {
  calls = []
  reply = () => Response.json({ success: true })
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options, data: JSON.parse(options.body) })
    return reply()
  }
})
afterEach(() => {
  globalThis.fetch = original
})
const key = crypto.randomUUID()
const submit = (
  data = sample,
  token = 'synthetic',
  request = key,
  signal = new AbortController().signal,
) => submitApplication(data, request, signal, 'public-fixture', token, quota)

test('one request, fixed endpoint and ten fields, no recipient overrides or stored identifiers', async () => {
  const result = await submit()
  assert.equal(result.status, 'success')
  assert.match(result.id, /^FL-[0-9A-F]{12}$/)
  assert.equal(calls.length, 1)
  const { url, options, data } = calls[0]
  assert.equal(url, 'https://api.web3forms.com/submit')
  assert.equal(options.method, 'POST')
  assert.equal(options.redirect, 'error')
  assert.equal(options.credentials, 'omit')
  assert.deepEqual(Object.keys(data).sort(), [
    'access_key',
    'email',
    'h-captcha-response',
    'message',
    'subject',
  ])
  assert.equal(data.subject, '[官网友链申请] 示例开源社团')
  assert.equal(data.email, sample.email)
  assert.equal(data['h-captcha-response'], 'synthetic')
  assert.equal(data.message.split('\n').length, 10)
  for (const field of [
    result.id,
    '网站名称：示例开源社团',
    sample.url,
    sample.category,
    sample.email,
    '网站简介：仅供本机测试。',
    'Logo 链接：未填写',
    '对方友链页面：未填写',
    '同意审核用途：是',
    '提交时间：',
  ])
    assert.ok(data.message.includes(field))
  const out = resolve(process.env.REPORT_DIR ?? '../artifacts-web3forms')
  await mkdir(out, { recursive: true })
  await writeFile(
    resolve(out, 'mail-simulation.json'),
    JSON.stringify(
      {
        mode: '仅模拟 Web3Forms 接收。没有发送邮件，实际 Reply-To、收件人和到件数未验证。',
        time: new Date().toISOString(),
        requests: calls.length,
        id: result.id,
        subject: data.subject,
        emailFieldChecked: data.email === sample.email,
        body: data.message.replaceAll(sample.email, '[测试邮箱已遮挡]'),
      },
      null,
      2,
    ) + '\n',
  )
})
test('reject missing captcha, bad fields, control characters, extra mail headers and recipient fields locally', async () => {
  assert.equal((await submit(sample, '')).status, 'error')
  for (const changes of [
    { to: 'other@example.org' },
    { cc: 'other@example.org' },
    { replyto: 'other@example.org' },
    { access_key: 'other' },
    { subject: 'change' },
    { name: 'x\r\nbcc: y' },
    { name: ' ' },
    { name: 'a'.repeat(81) },
    { category: '非法' },
    { email: 'x' },
    { url: 'ftp://example.org' },
    { description: ' ' },
    { logo: ' ' },
    { consent: false },
  ]) {
    assert.equal((await submit({ ...sample, ...changes })).status, 'error')
  }
  assert.equal(calls.length, 0)
})
test('non-success responses, missing JSON and false receipts never succeed or echo input', async () => {
  for (const response of [
    Response.json({ success: false, message: sample.email }),
    Response.json({ success: 'true' }),
    Response.json({}),
    new Response('broken'),
    Response.json({ success: true }, { status: 500 }),
  ]) {
    reply = () => response
    const result = await submit()
    assert.equal(result.status, 'error')
    assert.ok(!JSON.stringify(result).includes(sample.email))
  }
})
test('429 respects Retry-After in seconds and HTTP-date, defaults to an hour', async () => {
  const status = 429
  for (const header of ['7', null, 'unavailable']) {
    reply = () =>
      new Response('limited', {
        status,
        headers: header ? { 'Retry-After': header } : {},
      })
    assert.deepEqual(await submit(), {
      status: 'rate_limited',
      retryAfter: header === '7' ? 7 : 3600,
    })
  }
  reply = () =>
    new Response('', {
      status,
      headers: { 'Retry-After': new Date(Date.now() + 25000).toUTCString() },
    })
  const result = await submit()
  assert.ok(result.retryAfter >= 24 && result.retryAfter <= 25)
})
test('monthly quota is distinct from throttling, recognizes a provider reset delay', async () => {
  for (const status of [400, 429]) {
    reply = () =>
      Response.json(
        { success: false, message: 'Monthly submission limit exceeded' },
        { status, headers: { 'Retry-After': '90' } },
      )
    assert.deepEqual(await submit(), {
      status: 'rate_limited',
      retryAfter: 90,
      copy: quota,
    })
  }
  reply = () =>
    Response.json({ success: false, code: 'QUOTA_EXCEEDED' }, { status: 429 })
  const r = await submit()
  assert.equal(r.copy, quota)
  assert.ok(r.retryAfter > 0 && r.retryAfter <= 31 * 86400)
})
test('a manual retry uses a fresh challenge and the same application number, no server deduplication assumed', async () => {
  reply = () => {
    throw new TypeError('offline')
  }
  await assert.rejects(submit())
  assert.equal(calls.length, 1)
  reply = () => Response.json({ success: true })
  const result = await submit(sample, 'fresh')
  assert.equal(calls.length, 2)
  assert.ok(calls.every((call) => call.data.message.includes(result.id)))
  assert.notEqual(
    calls[0].data['h-captcha-response'],
    calls[1].data['h-captcha-response'],
  )
  assert.notEqual(
    (await submit(sample, 'another', crypto.randomUUID())).id,
    result.id,
  )
})
test('expired captcha and gateway timeout return helpful errors', async () => {
  reply = () =>
    Response.json(
      { success: false, message: 'Captcha verification failed' },
      { status: 400 },
    )
  assert.match((await submit()).message, /人机验证/)
  reply = () => new Response(null, { status: 504 })
  assert.match((await submit()).message, /超时/)
})
test('optional URLs are included and multiline content stays in the body', async () => {
  const extra = {
    logo: 'https://example.org/logo',
    reciprocal: 'https://example.org/links',
    description: '第一行\n第二行',
  }
  assert.equal((await submit({ ...sample, ...extra })).status, 'success')
  const { message } = calls[0].data
  for (const text of [extra.logo, extra.reciprocal, '第一行\n  第二行'])
    assert.ok(message.includes(text))
})
