// 两个本地站点分别验证正式构建和开发专用演示页。网络发送全部拦截。
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { preview as serveBuild } from 'vite'
import { testCrossField } from './test-cross-field.mjs'

const reportDir = resolve(process.env.REPORT_DIR ?? '../artifacts-web3forms')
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
// Test-only widget for the isolated local build. No third-party script is loaded.
function localCaptcha() {
  let control,
    token = '',
    options,
    sequence = 0
  window.hcaptcha = {
    render(element, props) {
      options = props
      control = document.createElement('button')
      control.type = 'button'
      control.textContent = '模拟人机验证'
      control.className = 'form-secondary'
      control.dataset.size = props.size
      control.onclick = () => {
        token = 'test-only-' + ++sequence
        props.callback(token)
      }
      element.append(control)
      return 'offline-fixture'
    },
    getResponse: () => token,
    getRespKey: () => 'fixture',
    reset() {
      token = ''
    },
    remove() {
      control?.remove()
    },
    expire() {
      options['expired-callback']()
    },
    fail() {
      options['error-callback']('offline')
    },
  }
}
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
async function sandbox(page, url, applyPath) {
  const origin = new URL(url).origin
  assert.ok(
    ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname),
    '仅支持本地预览',
  )
  const io = { count: 0, errors: [], keys: [], challenges: [] }
  if (applyPath) await page.addInitScript(localCaptcha)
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
      path.href === 'https://api.web3forms.com/submit' &&
      (method === 'POST' || method === 'OPTIONS')
    ) {
      const headers = {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'content-type',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Expose-Headers': 'Retry-After',
      }
      if (method === 'OPTIONS') return route.fulfill({ status: 204, headers })
      io.count++
      io.data = request.postDataJSON()
      io.keys.push(io.data.message?.match(/申请 ID：(FL-[0-9A-F]{12})/)?.[1])
      io.challenges.push(io.data['h-captcha-response'])
      if (io.data.access_key !== 'local-preview-only')
        io.errors.push('预览必须使用无效标识')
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
  if (applyPath) await page.locator(`a[href="${applyPath}"]`).waitFor()
  else await page.locator('.public-form').first().waitFor()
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
  await form.locator('[name=name]:focus').waitFor()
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
  await form.locator('[name=name]:focus').waitFor()
  assert.equal(await invalid.count(), 6, '超长输入未给出错误')
  await shot('over-limit', form)
  await fill(form)
  await field(form, 'consent').uncheck()
  await submit.click()
  await form.locator('[name=consent]:focus').waitFor()
  assert.equal(
    await field(form, 'consent').getAttribute('aria-invalid'),
    'true',
  )
  await field(form, 'consent').check()
  await form.locator('[name=consent][aria-invalid=false]').waitFor()
}

async function production(page, shot, linksUrl) {
  const applyUrl = new URL('apply/', linksUrl)
  const io = await sandbox(page, linksUrl, applyUrl.pathname)
  const measured = {}
  const form = page.locator('.public-form')
  const submit = form.locator('button[type=submit]')
  const cta = page.getByText('申请友链', { exact: true }).first()
  assert.equal(await form.count(), 0)
  assert.equal(await page.locator('.friend-captcha').count(), 0)
  assert.equal(
    await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .some(({ name }) => /hcaptcha\.com|FriendLinkSection/.test(name)),
    ),
    false,
  )
  assert.equal(await cta.getAttribute('href'), applyUrl.pathname)
  const outbound = page.locator('main a[target="_blank"]', {
    hasText: '访问站点',
  })
  const links = await outbound.count()
  assert.ok(links >= 7)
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
  const title = page.locator('main h1:focus')
  await title.waitFor()
  assert.equal(page.url(), applyUrl.href)
  await form.waitFor()
  await page.getByRole('link', { name: '返回友情链接' }).click()
  await cta.waitFor()
  assert.equal(page.url(), linksUrl)
  await cta.click()
  await form.waitFor()
  await title.waitFor()
  const reload = await page.reload()
  assert.equal(reload.status(), 200)
  assert.match(await reload.text(), /name="robots" content="noindex,nofollow"/)
  assert.equal(page.url(), applyUrl.href)
  const verify = button(form, '模拟人机验证')
  // The SDK renders its control before it signals readiness.
  const ready = form.locator('.friend-captcha [role=status]:empty')
  await verify.waitFor()
  await ready.waitFor({ state: 'attached' })
  assert.equal(await verify.getAttribute('data-size'), 'normal')
  assert.equal(await form.count(), 1)
  assert.equal(await page.getByText('填入示例', { exact: true }).count(), 0)
  assert.equal(await page.locator('details pre,.demo-bar').count(), 0)
  await checkWidth(page)
  await shot('apply', page)
  await shot('idle', form)
  await page.getByRole('link', { name: '返回友情链接' }).focus()
  for (const name of Object.keys(sample)) {
    await page.keyboard.press('Tab')
    assert.ok(
      await field(form, name).evaluate((el) => el.matches(':focus-visible')),
      'Tab 顺序错误 ' + name,
    )
  }
  await page.keyboard.press('Tab')
  assert.ok(await verify.evaluate((el) => el.matches(':focus-visible')))
  const consent = field(form, 'consent')
  assert.equal(await consent.getAttribute('aria-invalid'), 'true')
  await form.getByText('请同意审核用途后提交。').waitFor()
  await shot('consent-blur', form)
  await page.keyboard.press('Tab')
  assert.ok(await submit.evaluate((el) => el.matches(':focus-visible')))
  await consent.check()
  assert.equal(await consent.getAttribute('aria-invalid'), 'false')
  await consent.uncheck()
  const viewport = page.viewportSize()
  await verify.click()
  await form.getByText('验证通过。').waitFor()
  await page.setViewportSize({ ...viewport, width: 360 })
  await form.locator('button[data-size=compact]').waitFor()
  await ready.waitFor({ state: 'attached' })
  await checkWidth(page)
  assert.equal(await form.getByText('验证通过。').count(), 0)
  await page.setViewportSize(viewport)
  await form.locator('button[data-size=normal]').waitFor()
  await ready.waitFor({ state: 'attached' })
  await validate(form, submit, shot)
  await assertData(form)
  assert.equal(await form.locator('[aria-invalid=true]').count(), 0)
  assert.equal(io.count, 0)
  await submit.press('Enter')
  await form.getByText('请完成人机验证后提交。').waitFor()
  assert.equal(io.count, 0)
  assert.ok(
    await form
      .locator('.friend-captcha[aria-invalid=true]')
      .evaluate((el) => el.matches(':focus')),
  )
  await verify.click()
  await page.evaluate(() => window.hcaptcha.expire())
  await submit.click()
  await form.getByText('验证已过期，请重新验证。').waitFor()
  assert.equal(io.count, 0)
  await shot('expired', form)
  await page.evaluate(() => window.hcaptcha.fail())
  await button(form, '重新加载验证').click()
  await ready.waitFor({ state: 'attached' })
  await verify.click()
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
  assert.equal(io.data.subject, '[官网友链申请] ' + sample.name)
  assert.equal(io.data.email, sample.email)
  assert.ok(io.data.message.includes('Logo 链接：未填写'))
  assert.ok(io.data.message.includes('同意审核用途：是'))
  const applicationId = io.keys[0]
  assert.ok(applicationId)
  await assertData(form)
  await checkFeedback(form, 'error', measured)
  await shot('failed', form)
  const retry = panel(form, 'error').getByRole('button')
  const stalled = Promise.withResolvers()
  io.next = { wait: stalled.promise }
  await retry.click()
  await form.getByText('请完成人机验证后提交。').waitFor()
  assert.equal(io.count, 1)
  await verify.click()
  await submit.click()
  await panel(form, 'submitting').waitFor()
  try {
    await panel(form, 'error')
      .getByText(/超时/)
      .first()
      .waitFor({ timeout: 35000 })
    await assertData(form)
    await checkFeedback(form, 'error', { ...measured })
    await shot('timeout', panel(form, 'error'))
  } finally {
    stalled.resolve()
  }
  assert.equal(io.count, 2)
  await verify.click()
  io.next = { status: 429, body: { success: false }, retryAfter: 3 }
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
  await verify.click()
  io.next = { status: 200, body: { success: true } }
  await submit.click()
  const done = panel(form, 'success')
  await done.waitFor()
  assert.match(await done.innerText(), new RegExp(applicationId))
  assert.equal(io.count, 4)
  assert.equal(new Set(io.keys).size, 1, '失败、超时和限流重试需沿用原申请编号')
  assert.equal(new Set(io.challenges).size, 4, '每次提交需要新的验证码')
  await checkFeedback(form, 'success', measured)
  await shot('accepted', done)
  await done.getByRole('button').click()
  await assertData(form, true)
  await fill(form)
  await verify.click()
  io.next = { status: 200, body: { success: false, message: sample.email } }
  await submit.click()
  await panel(form, 'error').waitFor()
  assert.notEqual(io.keys.at(-1), io.keys[0], '新申请需要新键')
  await field(form, 'name').fill('内容已修改')
  await verify.click()
  await submit.click()
  await panel(form, 'error').waitFor()
  assert.notEqual(io.keys.at(-1), io.keys.at(-2), '内容修改后需要新键')
  assert.ok(!(await form.innerText()).includes(sample.email))
  await verify.click()
  io.next = { status: 504 }
  await retry.click()
  await panel(form, 'error')
    .getByText(/发送超时/)
    .waitFor()
  assert.equal(await field(form, 'name').inputValue(), '内容已修改')
  await shot('mail-timeout', panel(form, 'error'))
  // Monthly quota: no known response code is assumed. Simulate an explicit delay.
  await verify.click()
  io.next = {
    status: 429,
    body: { success: false, message: 'Monthly submission limit reached' },
    retryAfter: 4,
  }
  await page.clock.pauseAt(
    new Date(await page.evaluate(() => Date.now() + 60000)),
  )
  await retry.click()
  await panel(form, 'rate_limited').getByText('申请额度已用完').waitFor()
  assert.ok(await submit.isDisabled())
  await checkFeedback(form, 'rate_limited', { ...measured })
  assert.equal(await field(form, 'email').inputValue(), sample.email)
  await shot('quota', panel(form, 'rate_limited'))
  await page.clock.fastForward(4250)
  await page.clock.resume()
  await form.locator('button[type=submit]:enabled').waitFor()
  await verify.click()
  io.next = { status: 429, body: { success: false } }
  await submit.click()
  await panel(form, 'rate_limited')
    .getByText(/请等待 3[56]\d\d 秒/)
    .waitFor()
  assert.ok(await submit.isDisabled())
  await shot('hour-limit', panel(form, 'rate_limited'))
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
    links,
    subpageReloadAndReturn: true,
    consentBlurAndCorrection: true,
    captchaSizes: { normal: viewport.width, compact: 360 },
    submissions: io.count,
    retryAfterSeconds: 3,
    disabledAtMs: 2999,
    enabledAtMs: 3250,
    requestsForDoubleClick: 1,
    malformedSuccessRejected: true,
    providerMessageNotEchoed: true,
    sameApplicationIdRetries: 3,
    freshChallenges: true,
    quotaRecovery: true,
    missingAndExpiredCaptchaBlocked: true,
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

async function preview(page, shot, demoUrl) {
  const io = await sandbox(page, demoUrl)
  const forms = page.locator('.public-form')
  assert.equal(await forms.count(), 2)
  const first = forms.first()
  const second = forms.last()
  await testCrossField(page)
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
let testServer
try {
  testServer = await serveBuild({
    preview: { host: '127.0.0.1', port: 4174, strictPort: true },
  })
  const base = testServer.resolvedUrls.local[0]
  const linksUrl = new URL('links/', base).href
  // Manual previews use Vite's configured dev port. CI provides its live URL.
  const manualDemo = new URL('form-preview.html', base)
  manualDemo.port = String(testServer.config.server.port)
  const demoUrl = process.env.DEMO_URL ?? manualDemo.href
  await mkdir(reportDir, { recursive: true })
  const report = {
    executedAt: new Date().toISOString(),
    browser: browser.version(),
    mode: '本地构建与演示页，hCaptcha 和 Web3Forms 均由 Playwright 在本机模拟，不代表邮件到达',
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
      // Capture from the document top so fixed navigation stays above the form.
      const previousY = await source.evaluate(() => {
        const previous = scrollY
        window.scrollTo({ top: 0, behavior: 'instant' })
        return previous
      })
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
      await source.evaluate(
        (top) => window.scrollTo({ top, behavior: 'instant' }),
        previousY,
      )
    }
    const page = await context.newPage()
    const demo = await context.newPage()
    context.setDefaultTimeout(8000)
    // Keep keyboard, focus and screenshot checks on a single active page.
    await page.bringToFront()
    const flow = await production(page, shot, linksUrl)
    await demo.bringToFront()
    const geometry = await preview(demo, shot, demoUrl)
    report.results.push({
      viewport,
      flow,
      geometry,
      crossFieldValidation: true,
    })
    console.log('表单交互及四态视觉验收通过', width)
    await context.close()
  }
  await writeFile(
    resolve(reportDir, 'form-test.json'),
    JSON.stringify(report, null, 2) + '\n',
  )
} finally {
  testServer?.httpServer.close()
  await browser.close()
}
