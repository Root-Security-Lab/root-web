#!/usr/bin/env node
/**
 * afterFileEdit: remind agent to keep 文案源 and locale JSON in sync.
 */
import { stdin } from 'node:process'

async function readStdin() {
  const chunks = []
  for await (const chunk of stdin) chunks.push(chunk)
  return Buffer.concat(chunks).toString('utf8')
}

function reply(obj) {
  process.stdout.write(JSON.stringify(obj))
}

const raw = await readStdin()
let payload = {}
try {
  payload = JSON.parse(raw || '{}')
} catch {
  reply({})
  process.exit(0)
}

const file =
  payload.file_path ||
  payload.filePath ||
  payload.path ||
  payload.uri ||
  ''
const normalized = String(file).replace(/\\/g, '/')

const touchesLocaleJson = /(^|\/)(web\/)?src\/content\/locales\/zh-CN\/[^/]+\.json$/i.test(normalized)
const touchesCopyDoc =
  /(^|\/)文案\/.*\.md$/i.test(normalized) || /官网文案\.md$/i.test(normalized)

if (!touchesLocaleJson && !touchesCopyDoc) {
  reply({})
  process.exit(0)
}

const additional_context = touchesLocaleJson
  ? '你刚修改了 src/content/locales/zh-CN/。请确认已同步仓库外文案源 `文案/官网文案.md`，并在 web/ 运行 `npm run validate:content`。'
  : '你刚修改了官网文案源。请同步更新 `web/src/content/locales/zh-CN/`，并在 web/ 运行 `npm run validate:content`。'

reply({ additional_context })
process.exit(0)
