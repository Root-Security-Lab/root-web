#!/usr/bin/env node
/**
 * Pre-publish content gate for the association website.
 * Exit 0 = pass; non-zero = block deploy / 送审失败.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const warnings = []

function read(rel) {
  const path = join(root, rel)
  if (!existsSync(path)) {
    errors.push(`缺少文件: ${rel}`)
    return ''
  }
  return readFileSync(path, 'utf8')
}

const localeDir = 'src/content/locales/zh-CN'
const groups = readdirSync(join(root, localeDir))
  .filter((filename) => filename.endsWith('.json'))
  .map((filename) => read(localeDir + '/' + filename))
const site = Object.assign({}, ...groups.map((text) => JSON.parse(text).content))
const siteJson = groups.join('\n')
const siteText = siteJson.replace(
  /"([A-Za-z_$][\w$]*)":/g,
  '$1:',
)
const siteMetaTs = read('src/config/siteMeta.ts')
const sitemap = read('public/sitemap.xml')
const robots = read('public/robots.txt')
const envExample = read('.env.example')

const awardLevels = JSON.parse(read('src/content/awardLevels.json') || '{}')
for (const award of site.awards?.items ?? []) {
  if (!Object.hasOwn(awardLevels, award.level)) {
    errors.push('中文 locale：奖项级别 ID 无效 (' + award.id + ')')
  }
}

// --- Brand ---
const brandOk = /brand:\s*['"]根技术与智能安全协会['"]/.test(siteText)
if (!brandOk) {
  errors.push('中文 locale：主 brand 必须为「根技术与智能安全协会」')
}

const brandAsIcc = /brand:\s*['"]ICC['"]/i.test(siteText)
if (brandAsIcc) {
  errors.push('中文 locale：禁止用 ICC 作为 brand 主标')
}

const heroBrandIcc = /hero:\s*\{[^}]*brand:\s*['"]ICC['"]/is.test(siteText)
if (heroBrandIcc) {
  errors.push('中文 locale：禁止用 ICC 作为 hero.brand 主标')
}

// --- Pending / 送审阻断文案（可见 note）---
const pendingPatterns = [
  /肖像授权待确认/,
  /待确认(?!日期)/,
  /TODO:\s*publish/i,
  /FIXME:\s*publish/i,
]
for (const re of pendingPatterns) {
  if (re.test(siteText)) {
    errors.push(`中文 locale：存在发布阻断文案（匹配 ${re}）。清理后再送审。`)
  }
}

// The editorial source lives outside the checkout. CI checks the JSON
// contract too, even when the local manuscript isn't available.
function validateApplication() {
  const application = site.links?.application
  const manuscript = join(root, '../文案/官网文案.md')
  const source = existsSync(manuscript)
    ? readFileSync(manuscript, 'utf8')
    : null
  const text = z
    .string()
    .trim()
    .min(1)
    .refine(
      (value) => !pendingPatterns.some((re) => re.test(value)),
      '有发布阻断文案',
    )
    .refine(
      (value) => !value.includes('@') || value === 'contact@example.org',
      '不可公开真实邮箱',
    )
    .refine(
      (value) => source === null || source.includes(value),
      '与官网文案.md 不一致',
    )
  const feedback = z.strictObject({
    title: text,
    description: text,
    detail: text,
    action: text,
  })
  const field = z.strictObject({ label: text, placeholder: text })
  const grouped = field.extend({ group: text })
  const hinted = field.extend({ hint: text })
  const schema = z.strictObject({
    cta: text,
    backToLinks: text,
    loading: text,
    pageTitle: text,
    pageLead: text,
    title: text,
    description: text,
    requiredHint: text,
    submit: text,
    submitHint: text,
    consent: text.includes('Web3Forms').includes('hCaptcha').includes('7 天'),
    timeout: text,
    process: text,
    processLead: text,
    note: text,
    steps: z.array(z.tuple([text, text])).length(3),
    quota: feedback.extend({ detail: text.includes('{seconds}') }),
    feedback: z.strictObject({
      submitting: feedback,
      success: feedback.extend({ detail: text.includes('{id}') }),
      error: feedback,
      rate_limited: feedback.extend({
        description: text.includes('{seconds}'),
      }),
    }),
    fields: z.strictObject({
      name: grouped,
      url: hinted,
      email: field,
      description: hinted,
      logo: grouped,
      reciprocal: hinted,
      category: field.extend({
        options: z
          .array(text)
          .length(4)
          .refine((options) => new Set(options).size === 4, '站点类型重复'),
      }),
    }),
    captcha: z.strictObject({
      label: text,
      loading: text,
      ready: z.literal(''),
      verified: text,
      required: text,
      expired: text,
      error: text,
      reload: text,
    }),
    errors: z.record(
      z.enum([
        'singleLine',
        'nameRequired',
        'nameLength',
        'urlLength',
        'urlFormat',
        'url',
        'category',
        'emailLength',
        'emailFormat',
        'descriptionRequired',
        'descriptionLength',
        'consent',
        'gatewayTimeout',
        'captcha',
      ]),
      text,
    ),
  })
  const result = schema.safeParse(application)
  if (!result.success) {
    for (const issue of result.error.issues) {
      errors.push(
        `中文 locale：links.application.${issue.path.join('.')} ${issue.message}`,
      )
    }
  }
}
validateApplication()

// --- Privacy field names / values in content ---
// Only flag object keys that look like member PII, not CSS className in components —
// this file is content-only, so className should not appear; still check Chinese PII labels.
const privacyHits = siteText.match(
  /(?:班级|性别|手机号?|电话|微信号?|邮箱|身份证|联系方式)\s*[：:=]/g,
)
if (privacyHits) {
  errors.push(
    `中文 locale：疑似隐私字段文案上线（${[...new Set(privacyHits)].join('、')}）`,
  )
}

const memberLists = []
if (!Array.isArray(site.team?.members)) {
  errors.push('中文 locale：缺少 team.members')
} else {
  memberLists.push(site.team.members)
}

if (site.team?.history !== undefined) {
  if (!Array.isArray(site.team.history)) {
    errors.push('中文 locale：team.history 必须为数组')
  } else {
    for (const term of site.team.history) {
      if (!Array.isArray(term?.members)) {
        errors.push('中文 locale：每届 team.history 必须包含 members 数组')
      } else {
        memberLists.push(term.members)
      }
    }
  }
}

for (const members of memberLists) {
  for (const member of members) {
    if (!member || typeof member !== 'object' ||
        Object.keys(member).some((key) => !['name', 'role', 'dept'].includes(key)) ||
        ['name', 'role', 'dept'].some((key) => typeof member[key] !== 'string' || !member[key].trim())) {
      errors.push('中文 locale：成员仅允许非空的 name / role / dept')
    }
  }
}

// --- Hardcoded conflicting award totals ---
if (/共\s*1[89]\s*项|总计\s*1[89]|1[89]\s*项国家级/.test(siteText)) {
  errors.push(
    '中文 locale：勿写死冲突奖项总数（18 vs 19）；改用模糊表述直至口径统一',
  )
}

// --- SEO origin consistency ---
const defaultOrigin = 'https://root-security-lab.github.io/root-web'
const metaOriginMatch = siteMetaTs.match(
  /VITE_SITE_URL\s*\|\|\s*['"]([^'"]+)['"]/,
)
const metaOrigin = (metaOriginMatch?.[1] || defaultOrigin).replace(/\/$/, '')

const sitemapOrigins = [
  ...sitemap.matchAll(/<loc>(https?:\/\/[^/<]+(?:\/[^<]*)?)<\/loc>/g),
].map((m) => m[1])
if (sitemapOrigins.length === 0 && sitemap) {
  errors.push('sitemap.xml：未找到 <loc> URL')
}

for (const loc of sitemapOrigins) {
  if (!loc.startsWith(metaOrigin)) {
    errors.push(
      `sitemap.xml：URL 与 siteMeta 默认源不一致\n  loc=${loc}\n  expected prefix=${metaOrigin}`,
    )
    break
  }
}

const sitemapLine = robots.match(/Sitemap:\s*(\S+)/i)?.[1]
if (sitemapLine) {
  const expectedSitemap = `${metaOrigin}/sitemap.xml`
  if (sitemapLine.replace(/\/$/, '') !== expectedSitemap) {
    errors.push(
      `robots.txt：Sitemap 应为 ${expectedSitemap}，实际为 ${sitemapLine}`,
    )
  }
} else if (robots) {
  warnings.push('robots.txt：未声明 Sitemap 行')
}

if (envExample && !/VITE_SITE_URL/.test(envExample)) {
  warnings.push('.env.example：建议声明 VITE_SITE_URL')
}

// --- Report ---
for (const w of warnings) {
  console.warn(`WARN  ${w}`)
}
if (errors.length) {
  console.error('\n送审失败（validate:content）：\n')
  for (const e of errors) {
    console.error(`FAIL  ${e}`)
  }
  console.error(
    `\n共 ${errors.length} 项阻断。见 .agents/skills/icc-site-review/checklist.md\n`,
  )
  process.exit(1)
}

console.log('validate:content OK')
if (warnings.length) {
  console.log(`（${warnings.length} 条建议，不阻断）`)
}
process.exit(0)
