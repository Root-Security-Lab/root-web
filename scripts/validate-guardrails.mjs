import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { evaluateStop, loadConfig, parseAddedLinesFromDiff } from 'agent-coding-guardrails/src/core.mjs'

const config = loadConfig('.agents/guardrails.config.json')
if (!config) throw new Error('无法加载项目 Guardrails 配置')
const result = evaluateStop({ cwd: process.cwd(), sessionId: randomUUID(), config })
if (result.shouldBlock) throw new Error(result.reason)

// CI 和本地送审同时检查分支相对主线的已提交改动。
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 32 * 1024 * 1024 }).trim()
let base = process.env.GUARDRAILS_BASE_SHA
if (base && !/^[0-9a-f]{40}$/i.test(base)) throw new Error('GUARDRAILS_BASE_SHA 必须为完整提交 SHA')
if (!base) {
  for (const ref of ['origin/main', 'main']) {
    try { base = git('merge-base', 'HEAD', ref); break } catch { /* 主线引用可能不存在 */ }
  }
}
if (base) {
  const diff = git('-c', 'core.quotePath=false', 'diff', '--no-renames', '--no-color', '-U0', base, 'HEAD', '--')
  const added = parseAddedLinesFromDiff(diff)
  const checks = [config.globalStopChecks, ...config.profiles.map((profile) => profile.stopChecks)].filter(Boolean)
  for (const check of checks) {
    for (const rule of [...(check.forbiddenFilePatterns || []), ...(check.forbiddenStagedPatterns || [])]) {
      const files = git('-c', 'core.quotePath=false', 'diff', '--no-renames', '--name-only', '--diff-filter=ACMR', base, 'HEAD', '--').split('\n')
      const file = files.find((name) => new RegExp(rule.pattern, 'i').test(name))
      if (file) throw new Error(`${rule.message}: ${file}`)
    }
    for (const rule of check.addedLineRules || []) {
      for (const item of added) {
        if (rule.filePattern && !new RegExp(rule.filePattern, 'i').test(item.file)) continue
        if (rule.skipTests && /(?:^|\/)(?:tests?|__tests__|__mocks__)\/|\.(?:spec|test)\.[A-Za-z0-9]+$/i.test(item.file)) continue
        if (!rule.includeComments && /^(?:\/\/|\/\*|\*|#|<!--)/.test(item.content.trim())) continue
        const content = rule.stripStrings ? item.content.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, '""') : item.content
        if (new RegExp(rule.pattern).test(content)) throw new Error(`${rule.message}: ${item.file}:${item.line}`)
      }
    }
  }
}

const techGroup = JSON.parse(readFileSync('src/content/locales/zh-CN/tech.json', 'utf8'))
const ids = techGroup.content.tech.items.map((item) => item.id)
const expected = ['systems', 'agents', 'security']
if (ids.length !== expected.length || new Set(ids).size !== ids.length ||
    ids.some((id) => !expected.includes(id))) {
  throw new Error('技术方向 ID 必须与图标注册表一致')
}

// 同名导出通常意味着组件被重复实现。
const components = new Map()
function inspect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name)
    if (entry.isDirectory()) inspect(file)
    else if (entry.name.endsWith('.tsx')) {
      const source = readFileSync(file, 'utf8')
      for (const match of source.matchAll(/export\s+(?:default\s+)?function\s+([A-Z]\w*)\s*\(/g)) {
        const previous = components.get(match[1])
        if (previous) throw new Error(`重复组件 ${match[1]}：${previous}、${file}`)
        components.set(match[1], file)
      }
    }
  }
}
inspect('src')
console.log('Guardrails 与组件导出检查通过')
