#!/usr/bin/env node
/**
 * Codex PostToolUse (apply_patch / Write-like): remind 文案同步.
 * Also handles PreToolUse additionalContext when file path is known.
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

function collectPaths(payload) {
  const paths = []
  const input = payload.tool_input || payload.toolInput || {}
  for (const key of ['file_path', 'filePath', 'path', 'uri']) {
    if (input[key]) paths.push(String(input[key]))
  }
  if (Array.isArray(input.files)) {
    for (const f of input.files) {
      if (typeof f === 'string') paths.push(f)
      else if (f?.path) paths.push(String(f.path))
    }
  }
  const patch = String(input.patch || input.command || '')
  const fromPatch = [...patch.matchAll(/(?:^|\s)(?:\+\+\+|---)\s+[ab]\/(.+)$/gm)].map(
    (m) => m[1],
  )
  paths.push(...fromPatch)
  return paths.map((p) => p.replace(/\\/g, '/'))
}

const raw = await readStdin()
let payload = {}
try {
  payload = JSON.parse(raw || '{}')
} catch {
  process.exit(0)
}

const paths = collectPaths(payload)
const touchesLocaleJson = paths.some((p) => /(^|\/)(web\/)?src\/content\/locales\/zh-CN\/[^/]+\.json$/i.test(p))
const touchesCopyDoc = paths.some(
  (p) => /(^|\/)文案\/.*\.md$/i.test(p) || /官网文案\.md$/i.test(p),
)

if (!touchesLocaleJson && !touchesCopyDoc) {
  process.exit(0)
}

const additionalContext = touchesLocaleJson
  ? '刚修改了 src/content/locales/zh-CN/。请确认已同步 `文案/官网文案.md`，并运行 `npm run validate:content`。'
  : '刚修改了官网文案源。请同步更新 `web/src/content/locales/zh-CN/`（或本仓库 `src/content/locales/zh-CN/`），并运行 `npm run validate:content`。'

const eventName = String(payload.hook_event_name || payload.hookEventName || 'PostToolUse')

reply({
  hookSpecificOutput: {
    hookEventName: eventName,
    additionalContext,
  },
})
process.exit(0)
