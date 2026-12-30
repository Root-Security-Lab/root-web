import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { createServer } from 'vite'
import { viteLocalUrl } from '../scripts/viteLocalUrl.mjs'

// 构建和预渲染均以当前目录为根。在独立目录复用构建流程，避免覆盖正式 dist。
const root = process.cwd()
const work = await mkdtemp(resolve('.forms-ci-'))
let demo
try {
  for (const input of [
    'src',
    'shared',
    'public',
    'preview',
    'scripts',
    'index.html',
    'form-preview.html',
    'package.json',
    'tsconfig.json',
    'tsconfig.app.json',
    'tsconfig.node.json',
    'vite.config.ts',
    '.env.production',
  ]) {
    await cp(input, join(work, input), { recursive: true })
  }
  process.env.REPORT_DIR = resolve(
    process.env.REPORT_DIR || join(work, 'report'),
  )
  process.env.VITE_WEB3FORMS_ACCESS_KEY = 'local-preview-only'
  process.env.VITE_BASE = '/root-web/'
  process.env.VITE_ANALYTICS_ENABLED = 'false'
  process.chdir(work)
  execFileSync(process.execPath, [process.env.npm_execpath, 'run', 'build'], {
    stdio: 'inherit',
  })
  const sitemap = await readFile('dist/sitemap.xml', 'utf8')
  assert.doesNotMatch(sitemap, /links\/apply/)
  const apply = await readFile('dist/links/apply/index.html', 'utf8')
  assert.match(apply, /name="robots" content="noindex,nofollow"/)

  demo = await createServer({ server: { host: '127.0.0.1', port: 0 } })
  await demo.listen()
  process.env.DEMO_URL = viteLocalUrl(demo, 'form-preview.html').href
  await import('./test-friend-links.mjs')
} finally {
  await demo?.close()
  process.chdir(root)
  await rm(work, { recursive: true, force: true, maxRetries: 3 })
}
