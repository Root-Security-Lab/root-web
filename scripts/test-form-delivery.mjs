// Browser -> Worker -> local D1 -> intercepted email. Only reserved example data.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { startSandbox } from '../worker/test/sandbox.mjs'

const origin = 'http://127.0.0.1:5174'
const out = resolve(process.env.REPORT_DIR ?? '../artifacts')
await mkdir(out, { recursive: true })
let accepted = 0
let first = true
const sandbox = await startSandbox(origin, (call) => {
  assert.equal(call.url, 'https://mail.invalid/emails')
  if (first) {
    first = false
    return Response.json({ error: 'simulated failure' }, { status: 503 })
  }
  accepted++
  return Response.json({ id: 'simulated-id' })
})
let browser, server
try {
  const api = new URL('/api/friend-links', await sandbox.mf.ready)
  assert.equal(api.hostname, '127.0.0.1')
  process.env.VITE_FORM_API_URL = api.href
  process.env.VITE_ANALYTICS_ENABLED = 'false'
  server = await createServer({
    base: '/root-web/',
    cacheDir: 'node_modules/.vite-mail-test',
    server: { host: '127.0.0.1', port: 5174, strictPort: true, hmr: false },
  })
  await server.listen()
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
  const page = await browser.newPage({
    reducedMotion: 'reduce',
    locale: 'zh-CN',
    serviceWorkers: 'block',
  })
  page.setDefaultTimeout(12000)
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    return url.origin === origin || url.href === api.href
      ? route.continue()
      : route.abort()
  })
  const statuses = []
  page.on('response', (r) => {
    if (r.url() === api.href && r.request().method() === 'POST')
      statuses.push(r.status())
  })
  await page.goto(origin + '/root-web/links/')
  const form = page.locator('#friend-link')
  const field = (name) => form.locator('[name="' + name + '"]')
  async function submit() {
    await field('name').fill('示例开源社团')
    await field('url').fill('https://example.org/')
    await field('category').selectOption('开源社区')
    await field('email').fill('sample@example.org')
    await field('description').fill('测试人工审核流程')
    await field('consent').check()
    await form.getByRole('button', { name: '提交申请' }).click()
  }
  const panel = page.locator('.form-feedback')
  await submit()
  await panel.getByText('提交失败', { exact: true }).waitFor()
  assert.equal(accepted, 0)
  assert.equal(await field('description').inputValue(), '测试人工审核流程')
  await panel.getByRole('button', { name: '重新提交' }).click()
  await panel.getByText('申请已提交', { exact: true }).waitFor()
  const id = (await panel.innerText()).match(/FL-[A-F0-9]{12}/)?.[0]
  assert.ok(id)
  await panel.getByRole('button').click()
  assert.equal(await field('email').inputValue(), '')
  await submit()
  await panel.getByText('申请已提交', { exact: true }).waitFor()
  assert.ok((await panel.innerText()).includes(id))
  assert.deepEqual(statuses, [502, 200, 200])
  assert.equal(accepted, 1)
  assert.equal(sandbox.calls.length, 2)
  const [failed, retried] = sandbox.calls
  assert.deepEqual(failed.body, retried.body)
  assert.equal(failed.key, retried.key)
  const mail = retried.body
  assert.equal(mail.subject, '[官网友链申请] 示例开源社团')
  assert.equal(mail.reply_to, 'sample@example.org')
  assert.deepEqual(mail.to, ['office@example.org'])
  assert.ok(mail.text.includes(id))
  const record = {
    time: new Date().toISOString(),
    mode: '本机浏览器 → Worker → 临时 D1 → 模拟邮件服务。没有发送真实邮件。',
    httpStatuses: statuses,
    providerAttempts: sandbox.calls.length,
    simulatedAccepted: accepted,
    stableId: id,
    recipient: '模拟审核邮箱',
    replyTo: '示例邮箱已核对',
    subject: mail.subject,
    body: mail.text.replaceAll('sample@example.org', '[示例邮箱已遮挡]'),
  }
  await writeFile(
    resolve(out, 'mail-simulation.json'),
    JSON.stringify(record, null, 2) + '\n',
  )
  console.log(
    '本地邮件流程通过。首次失败、重试成功、重复提交复用原编号，模拟邮件只接收一次。',
  )
} finally {
  await browser?.close()
  await server?.close()
  await sandbox.mf.dispose()
}
