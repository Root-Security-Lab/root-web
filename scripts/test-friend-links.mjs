// 两个本地站点分别验证正式构建和开发专用演示页。网络发送全部拦截。
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

const linksUrl =
  process.env.PREVIEW_URL ?? 'http://127.0.0.1:4173/root-web/links/'
const demoUrl =
  process.env.DEMO_URL ?? 'http://127.0.0.1:5173/root-web/form-preview.html'
const reportDir = resolve(process.env.REPORT_DIR ?? '../artifacts')
const states = {
  submitting: ['提交中', 'loader-circle'],
  success: ['成功', 'circle-check'],
  error: ['发送失败', 'circle-x'],
  rate_limited: ['请求频繁', 'clock'],
}
const sample = {
  name: '测试开源社团',
  url: 'https://example.org/',
  category: '开源社区',
  email: 'form-check@example.org',
  description: '用于验证官网表单提交、超时重试及人工审核流程。',
  logo: '',
  reciprocal: '',
  consent: true,
}
const applicationId = 'FL-20261221-123456AB'
const button = (scope, name) => scope.getByRole('button', { name, exact: true })
const field = (scope, name) => scope.locator('[name="' + name + '"]')
const panel = (scope, state) =>
  scope.locator('.form-feedback[data-state="' + state + '"]')
const checkWidth = async (page) =>
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    '页面横向溢出',
  )

// 不透传请求。即使配置错误或提交目标改变，也不会发出真实邮件。
async function sandbox(page, url) {
  const origin = new URL(url).origin
  assert.ok(
    ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname),
    '仅支持本地预览',
  )
  const io = { count: 0, errors: [], keys: [] }
  page.on('pageerror', (error) => io.errors.push(error.message))
  page.on('console', (message) => {
    if (message.text().includes(sample.email))
      io.errors.push('控制台发现输入内容')
  })
  await page.route('**/*', async (route) => {
    const request = route.request()
    const path = new URL(request.url())
    const method = request.method()
    if (
      path.pathname === '/api/friend-links' &&
      (method === 'POST' || method === 'OPTIONS')
    ) {
      const headers = {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'content-type,idempotency-key',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Expose-Headers': 'Retry-After',
      }
      if (method === 'OPTIONS') return route.fulfill({ status: 204, headers })
      io.count++
      io.keys.push(request.headers()['idempotency-key'])
      io.data = request.postDataJSON()
      if (path.search) io.errors.push('提交地址带有查询参数')
      const {
        status = 503,
        body = { status: 'error' },
        wait,
        retryAfter,
      } = io.next ?? {}
      if (wait) await wait
      if (retryAfter) headers['Retry-After'] = String(retryAfter)
      return route.fulfill({ status, json: body, headers })
    }
    if (
      method !== 'GET' ||
      /umami|\/api\/send/.test(request.url()) ||
      decodeURI(path.search).includes(sample.email)
    ) {
      io.errors.push('意外的网络请求或统计上报')
      return route.abort()
    }
    if (path.origin !== origin) return route.abort()
    return route.continue()
  })
  await page.goto(url)
  await page.locator('.public-form').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  return io
}

async function fill(form) {
  for (const [key, value] of Object.entries(sample)) {
    const input = field(form, key)
    if (key === 'category') await input.selectOption({ label: value })
    else if (key === 'consent') await input.check()
    else await input.fill(key === 'name' ? '  ' + value + '  ' : value)
  }
}

async function assertData(form, cleared = false) {
  for (const [key, value] of Object.entries(sample)) {
    const el = field(form, key)
    if (key === 'consent') assert.equal(await el.isChecked(), !cleared)
    else assert.equal((await el.inputValue()).trim(), cleared ? '' : value, key)
  }
}

async function validate(form, submit, shot) {
  const invalid = form.locator('[aria-invalid=true]')
  await submit.click()
  await form.locator('[name=name]:focus').waitFor()
  assert.equal(await invalid.count(), 6, '六项必填')
  assert.ok(
    await invalid.evaluateAll((list) =>
      list.every(
        (el) =>
          el.labels.length &&
          el
            .getAttribute('aria-describedby')
            ?.split(/\s+/)
            .some((id) => document.getElementById(id)?.innerText.trim()),
      ),
    ),
    '可访问的错误提示',
  )
  await shot('invalid', form)
  await fill(form)
  assert.equal(await invalid.count(), 0, '修正后应清除错误')
  for (const [name, bad] of Object.entries({
    name: '   ',
    url: 'ftp://example.org',
    email: 'not-an-email',
    description: '  ',
    logo: 'ftp://example.org/icon',
    reciprocal: 'example.org/links',
  }))
    await field(form, name).fill(bad)
  await submit.click()
  assert.equal(await invalid.count(), 6, '空白、格式及选填 URL 校验')
  await fill(form)
  for (const [name, length] of Object.entries({
    name: 80,
    url: 500,
    email: 254,
    description: 300,
    logo: 500,
    reciprocal: 500,
  })) {
    const input = field(form, name)
    const prefix =
      (await input.getAttribute('type')) === 'url' ? 'https://example.org/' : ''
    const suffix = name === 'email' ? '@example.org' : ''
    const over =
      prefix + 'a'.repeat(length + 1 - prefix.length - suffix.length) + suffix
    // 注入一次超长粘贴输入，覆盖原生输入上限之外的业务校验。
    await input.evaluate((el, value) => {
      const { set } = Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(el),
        'value',
      )
      set.call(el, value)
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }, over)
  }
  await submit.click()
  assert.equal(await invalid.count(), 6, '超长输入未给出错误')
  await shot('over-limit', form)
  await fill(form)
  await field(form, 'consent').uncheck()
  await submit.click()
  assert.equal(
    await field(form, 'consent').getAttribute('aria-invalid'),
    'true',
  )
  await field(form, 'consent').check()
}

async function production(page, shot) {
  const io = await sandbox(page, linksUrl)
  const measured = {}
  const form = page.locator('.public-form')
  const submit = form.locator('button[type=submit]')
  const cta = page.getByText('申请友链', { exact: true }).first()
  assert.equal(await form.count(), 1)
  assert.equal(await page.getByText('填入示例', { exact: true }).count(), 0)
  assert.equal(await page.locator('details pre,.demo-bar').count(), 0)
  const outbound = page.locator('main a[target="_blank"]', {
    hasText: '访问站点',
  })
  assert.ok((await outbound.count()) >= 7)
  assert.ok(
    await outbound.evaluateAll((links) =>
      links.every(
        (a) => /^https?:/.test(a.href) && a.relList.contains('noopener'),
      ),
    ),
  )
  await checkWidth(page)
  await shot('entry', page)
  for (let n = 0; n < 40; n++) {
    await page.keyboard.press('Tab')
    if (
      await cta.evaluate(
        (el) =>
          el.contains(document.activeElement) ||
          document.activeElement.contains(el),
      )
    )
      break
  }
  assert.ok(
    await cta.evaluate((el) => {
      const active = el.closest('a,button')
      return (
        active?.matches(':focus-visible') &&
        (getComputedStyle(active).outlineStyle !== 'none' ||
          getComputedStyle(active).boxShadow !== 'none')
      )
    }),
    'Tab 必须可见地聚焦申请入口',
  )
  await page.keyboard.press('Enter')
  await page.locator('#friend-application:is(:focus,:focus-within)').waitFor()
  for (const name of Object.keys(sample)) {
    await page.keyboard.press('Tab')
    assert.ok(
      await field(form, name).evaluate((el) => el.matches(':focus-visible')),
      'Tab 顺序错误 ' + name,
    )
  }
  await page.keyboard.press('Tab')
  assert.ok(await submit.evaluate((el) => el.matches(':focus-visible')))
  await shot('idle', form)
  await validate(form, submit, shot)
  assert.equal(io.count, 0)
  const response = Promise.withResolvers()
  io.next = { status: 503, wait: response.promise }
  await submit.evaluate((el) => {
    el.click()
    el.click()
  })
  await panel(form, 'submitting').waitFor()
  assert.ok(await submit.isDisabled())
  await checkFeedback(form, 'submitting', measured)
  await shot('pending', panel(form, 'submitting'))
  response.resolve()
  await panel(form, 'error').waitFor()
  assert.equal(io.count, 1, '连续点击只允许一次请求')
  assert.deepEqual(io.data, sample, '输入应去除首尾空白，允许不填选填项')
  assert.match(io.keys[0], /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i)
  await assertData(form)
  await checkFeedback(form, 'error', measured)
  await shot('failed', form)
  const retry = panel(form, 'error').getByRole('button')
  const stalled = Promise.withResolvers()
  io.next = { wait: stalled.promise }
  await retry.click()
  await panel(form, 'submitting').waitFor()
  try {
    await panel(form, 'error')
      .getByText(/超时/)
      .first()
      .waitFor({ timeout: 35000 })
    await assertData(form)
    await shot('timeout', panel(form, 'error'))
  } finally {
    stalled.resolve()
  }
  io.next = { status: 429, body: { status: 'rate_limited' }, retryAfter: 3 }
  // 固定浏览器时钟，以毫秒验证 Retry-After 到期前无法提交，避免截图耗时影响倒计时。
  const now = new Date()
  await page.clock.install({ time: now })
  await page.clock.pauseAt(new Date(now.getTime() + 60000))
  await retry.click()
  await panel(form, 'rate_limited').waitFor()
  assert.ok(await submit.isDisabled())
  assert.match(await panel(form, 'rate_limited').innerText(), /3\s*秒/)
  await assertData(form)
  await checkFeedback(form, 'rate_limited', measured)
  await shot('limited', panel(form, 'rate_limited'))
  await page.clock.fastForward(2999)
  assert.ok(await submit.isDisabled())
  await page.clock.fastForward(251)
  await form.locator('button[type=submit]:enabled').waitFor()
  await page.clock.resume()
  await shot('recovered', form)
  io.next = { status: 200, body: { status: 'success', id: applicationId } }
  await submit.click()
  const done = panel(form, 'success')
  await done.waitFor()
  assert.match(await done.innerText(), new RegExp(applicationId))
  assert.equal(io.count, 4)
  assert.equal(new Set(io.keys).size, 1, '失败、超时和限流重试需复用同一幂等键')
  await checkFeedback(form, 'success', measured)
  await shot('accepted', done)
  await done.getByRole('button').click()
  await assertData(form, true)
  await fill(form)
  io.next = { status: 200, body: { status: 'success' } }
  await submit.click()
  await panel(form, 'error').waitFor()
  assert.notEqual(io.keys.at(-1), io.keys[0], '新申请需要新键')
  await field(form, 'name').fill('内容已修改')
  await submit.click()
  await panel(form, 'error').waitFor()
  assert.notEqual(io.keys.at(-1), io.keys.at(-2), '内容修改后需要新键')
  io.next = {
    status: 422,
    body: {
      status: 'error',
      fieldErrors: { email: sample.email, other: 'unexpected' },
    },
  }
  await retry.click()
  await form.locator('[name=email][aria-invalid=true]:focus').waitFor()
  assert.ok(!(await form.innerText()).includes(sample.email))
  assert.equal(await field(form, 'email').inputValue(), sample.email)
  assert.equal(await field(form, 'name').inputValue(), '内容已修改')
  io.next = { status: 504 }
  await submit.click()
  await panel(form, 'error')
    .getByText(/发送超时/)
    .waitFor()
  assert.equal(await field(form, 'name').inputValue(), '内容已修改')
  await shot('mail-timeout', panel(form, 'error'))
  assert.ok(
    await page.evaluate(
      (email) =>
        ![
          JSON.stringify(localStorage),
          JSON.stringify(sessionStorage),
          document.cookie,
          location.href,
        ].some((value) => value.includes(email)),
      sample.email,
    ),
  )
  await checkWidth(page)
  assert.deepEqual(io.errors, [])
  return {
    geometry: measured,
    links: await outbound.count(),
    submissions: io.count,
    retryAfterSeconds: 3,
    disabledAtMs: 2999,
    enabledAtMs: 3250,
    requestsForDoubleClick: 1,
    malformedSuccessRejected: true,
    serverFieldErrorsMasked: true,
    sameKeyRetries: 3,
  }
}

// 使用与 V3 结果区域相同的五行布局，记录每行内容相对容器的实际中心位置。
function measure(box) {
  const rect = box.getBoundingClientRect()
  const icon = box.querySelector('svg')
  const iconStyle = getComputedStyle(icon)
  const rows = [...box.children]
  const round = (n) => Math.round(n * 10) / 10
  const geometry = rows.map((el) => {
    const b = el.getBoundingClientRect()
    return {
      top: round(b.top - rect.top),
      center: round((b.top + b.bottom) / 2 - rect.top),
      bottom: round(b.bottom - rect.top),
    }
  })
  const action = box.querySelector('button').getBoundingClientRect()
  return {
    height: rect.height,
    width: rect.width,
    rows: geometry,
    tracks: getComputedStyle(box).gridTemplateRows,
    overflow:
      box.scrollWidth > box.clientWidth ||
      box.scrollHeight > box.clientHeight ||
      rows.some(
        (el, i) =>
          el.scrollWidth > el.clientWidth + 1 ||
          el.scrollHeight > [60, 36, 54, 24, 46][i],
      ),
    emoji: /\p{Extended_Pictographic}/u.test(box.innerText),
    icon: icon.getAttribute('class'),
    iconSize: [iconStyle.width, iconStyle.height],
    stroke: parseFloat(iconStyle.strokeWidth),
    motion: iconStyle.animationName,
    actionTop: round(action.top - rect.top),
    actionHeight: action.height,
  }
}

async function checkFeedback(form, state, measurementSet) {
  const m = await panel(form, state).evaluate(measure)
  const icon = states[state][1]
  measurementSet[state] = m
  assert.equal(m.actionTop, 243)
  assert.equal(m.actionHeight, 46)
  assert.equal(m.height, 326)
  assert.equal(m.rows.length, 5)
  assert.equal(m.tracks, '60px 36px 54px 24px 46px')
  assert.equal(m.overflow, false)
  assert.equal(m.emoji, false)
  assert.ok(m.icon.includes('lucide-' + icon), m.icon)
  assert.deepEqual(m.iconSize, ['30px', '30px'])
  assert.equal(m.stroke, 1.8)
  if (state === 'submitting')
    assert.equal(m.motion, 'none', '减少动态效果时禁止旋转')
  const baseline = measurementSet.submitting
  assert.equal(m.width, baseline.width)
  assert.equal(m.actionTop, baseline.actionTop)
  assert.equal(m.actionHeight, baseline.actionHeight)
  for (const [index, row] of m.rows.entries()) {
    assert.ok(
      Math.abs(row.center - baseline.rows[index].center) <= 0.5,
      '四态行位置发生变化',
    )
    assert.ok(row.top >= 0 && row.bottom <= m.height)
    if (index) assert.ok(row.top >= m.rows[index - 1].bottom, '文字行重叠')
  }
}

async function preview(page, shot) {
  const io = await sandbox(page, demoUrl)
  const forms = page.locator('.public-form')
  assert.equal(await forms.count(), 2)
  const first = forms.first()
  const second = forms.last()
  await checkWidth(page)
  const ids = await forms
    .locator('input,select,textarea')
    .evaluateAll((els) => els.map((el) => el.labels.length && el.id))
  assert.ok(ids.every(Boolean))
  assert.equal(new Set(ids).size, ids.length, '同页两份表单的字段 ID 不可重复')
  await field(second, 'topic').fill('测试联系主题')
  await field(second, 'message').fill('测试联系内容')
  await button(page, '填入示例').click()
  const original = await field(first, 'name').inputValue()
  assert.ok(original)
  await shot('two-forms', page)
  await button(second, '发送留言').click()
  await panel(second, 'success').waitFor()
  assert.equal(await field(first, 'name').inputValue(), original)
  await first.locator('button[type=submit]').click()
  await panel(first, 'success').waitFor()
  await page
    .getByRole('button', { name: '成功', pressed: true, exact: true })
    .waitFor()
  const mail = page.locator('details pre')
  assert.match(await mail.textContent(), /Reply-To：contact@example\.org/)
  assert.match(await mail.textContent(), /申请 ID：DEMO-/)
  await page.locator('details summary').click()
  await shot('mock-mail', page.locator('.friend-process'))
  assert.ok(
    await panel(second, 'success').isVisible(),
    '实例的提交状态必须独立',
  )
  await panel(second, 'success').getByRole('button').click()
  assert.ok(await panel(first, 'success').isVisible())
  assert.equal(await field(second, 'topic').inputValue(), '')
  await panel(first, 'success').getByRole('button').click()
  await page
    .getByRole('button', { name: '填写表单', pressed: true, exact: true })
    .waitFor()
  assert.equal(await field(first, 'name').inputValue(), '')
  await field(second, 'message').fill('独立状态')
  const measurements = {}
  for (const [state, [tab]] of Object.entries(states)) {
    await button(page, tab).first().click()
    const feedback = panel(first, state)
    await feedback.waitFor()
    await checkWidth(page)
    assert.equal(await field(second, 'message').inputValue(), '独立状态')
    if (state === 'rate_limited' || state === 'error')
      assert.ok(await field(first, 'name').inputValue())
    await checkFeedback(first, state, measurements)
    await shot('v3-' + state, feedback)
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await button(page, '提交中').first().click()
  const loader = panel(first, 'submitting').locator('svg')
  assert.notEqual(
    await loader.evaluate((el) => getComputedStyle(el).animationName),
    'none',
  )
  await button(page, '填写表单').click()
  await first.locator('button[type=submit]').waitFor()
  assert.equal(io.count, 0, '演示模式不得发出真实申请')
  assert.deepEqual(io.errors, [])
  return measurements
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
})
try {
  await mkdir(reportDir, { recursive: true })
  const report = {
    executedAt: new Date().toISOString(),
    browser: browser.version(),
    mode: '本地构建与演示页，提交接口由 Playwright 模拟，不代表邮件到达',
    results: [],
  }
  for (const width of [1440, 390]) {
    const viewport = { width, height: width === 390 ? 844 : 960 }
    const context = await browser.newContext({
      viewport,
      reducedMotion: 'reduce',
      locale: 'zh-CN',
      serviceWorkers: 'block',
    })
    const shot = async (name, target) => {
      const wholePage = target === page || target === demo
      const source = wholePage ? target : target.page()
      const clip = wholePage
        ? undefined
        : await target.evaluate((el) => {
            const b = el.getBoundingClientRect()
            return {
              x: Math.round(scrollX + b.left),
              y: Math.round(scrollY + b.top),
              width: Math.round(b.width),
              height: Math.round(b.height),
            }
          })
      await source.screenshot({
        path: resolve(reportDir, width + '-' + name + '.png'),
        fullPage: true,
        animations: 'disabled',
        clip,
      })
    }
    const page = await context.newPage()
    const demo = await context.newPage()
    context.setDefaultTimeout(8000)
    const [flow, geometry] = await Promise.all([
      production(page, shot),
      preview(demo, shot),
    ])
    report.results.push({ viewport, flow, geometry })
    console.log('表单交互及四态视觉验收通过', width)
    await context.close()
  }
  await writeFile(
    resolve(reportDir, 'form-test.json'),
    JSON.stringify(report, null, 2) + '\n',
  )
} finally {
  await browser.close()
}
