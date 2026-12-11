#!/usr/bin/env node
/**
 * Codex PreToolUse (Bash): deny destructive git commands.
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
  process.exit(0)
}

const toolInput = payload.tool_input || payload.toolInput || {}
const command = String(
  toolInput.command || payload.command || payload.tool_input?.command || '',
)

const denyPatterns = [
  /\bgit\s+push\b[^|;&]*\s--force\b/i,
  /\bgit\s+push\b[^|;&]*\s-f\b/i,
  /\bgit\s+reset\b[^|;&]*\s--hard\b/i,
  /\bgit\s+clean\b[^|;&]*\s-[a-zA-Z]*f/i,
]

if (denyPatterns.some((re) => re.test(command))) {
  reply({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason:
        '已拦截危险 git 命令（force push / hard reset / clean -f）。请在终端手动确认后再执行。',
    },
  })
  process.exit(0)
}

process.exit(0)
