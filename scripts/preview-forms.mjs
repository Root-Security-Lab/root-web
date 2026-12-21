// Local only. The Worker sandbox intercepts every delivery in memory.
import { execFileSync } from 'node:child_process'
import { createServer, preview } from 'vite'
import { startSandbox } from '../worker/test/sandbox.mjs'

const host = '127.0.0.1'
const allowedOrigins = ['http://127.0.0.1:4173', 'http://127.0.0.1:5173']
process.env.VITE_FORM_API_URL = 'http://127.0.0.1:8788/api/friend-links'
process.env.VITE_BASE = '/root-web/'
process.env.VITE_ANALYTICS_ENABLED = 'false'
process.env.WRANGLER_SEND_METRICS = 'false'
function build(...args) {
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    stdio: 'inherit',
  })
}
build('--prefix', 'worker', 'run', 'bundle')
build('run', 'build')

const sandbox = await startSandbox(allowedOrigins.join(','), undefined, 8788)
try {
  const production = await preview({
    preview: { host, port: 4173, strictPort: true },
  })
  const demo = await createServer({
    server: { host, port: 5173, strictPort: true },
  })
  await demo.listen()
  console.log('仅限本机，使用示例资料，邮件不外发。')
  console.log(allowedOrigins[0] + '/root-web/links/')
  console.log(allowedOrigins[1] + '/root-web/form-preview.html')
  const stop = async () => {
    production.httpServer.close()
    await Promise.all([demo.close(), sandbox.mf.dispose()])
  }
  process.once('SIGINT', stop)
  process.once('SIGTERM', stop)
} catch (err) {
  await sandbox.mf.dispose()
  throw err
}
