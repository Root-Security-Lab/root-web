#!/usr/bin/env node
/**
 * beforeShellExecution: block destructive git commands.
 * Reads hook JSON from stdin; writes permission JSON to stdout.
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
  reply({ permission: 'allow' })
  process.exit(0)
}

const command = String(payload.command || '')

const denyPatterns = [
  /\bgit\s+push\b[^|;&]*\s--force\b/i,
  /\bgit\s+push\b[^|;&]*\s-f\b/i,
  /\bgit\s+reset\b[^|;&]*\s--hard\b/i,
  /\bgit\s+clean\b[^|;&]*\s-[a-zA-Z]*f/i,
  /\bgit\s+checkout\b[^|;&]*\s--\s+\.\s*$/i,
  /\bgit\s+restore\b[^|;&]*\s--source=HEAD\b[^|;&]*\s\.\s*$/i,
]

if (denyPatterns.some((re) => re.test(command))) {
  reply({
    permission: 'deny',
    user_message: '已拦截危险 git 命令（force push / hard reset / clean -f 等）。如需执行请在终端手动确认。',
    agent_message:
      'Hook blocked a destructive git command. Do not force-push or hard-reset; use safer alternatives.',
  })
  process.exit(0)
}

reply({ permission: 'allow' })
process.exit(0)
