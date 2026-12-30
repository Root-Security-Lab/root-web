import { execFileSync } from 'node:child_process'
import { createServer, preview } from 'vite'
import { viteLocalUrl } from './viteLocalUrl.mjs'

const host = '127.0.0.1'
process.env.VITE_WEB3FORMS_ACCESS_KEY = 'local-preview-only'
process.env.VITE_ANALYTICS_ENABLED = 'false'
execFileSync(process.execPath, [process.env.npm_execpath, 'run', 'build'], {
  stdio: 'inherit',
})

// The interactive demo is local-only. The layout preview loads the real
// component, but a preview-only CSP forbids the page from posting form data.
const production = await preview({
  preview: {
    host,
    port: 4173,
    strictPort: true,
    headers: {
      'Content-Security-Policy': "connect-src 'self'; form-action 'none'",
    },
  },
})
const demo = await createServer({
  server: { host, strictPort: true },
})
await demo.listen()
console.log(
  '官网布局预览（禁止外发）',
  viteLocalUrl(production, 'links/').href,
)
console.log(
  '模拟申请与查看邮件',
  viteLocalUrl(demo, 'form-preview.html').href,
)
const stop = async () => {
  production.httpServer.close()
  await demo.close()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
