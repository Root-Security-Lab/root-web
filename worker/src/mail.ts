import type { FriendLinkData } from '../../shared/friendLink.ts'
import type { Application } from './store.ts'

export type MailSettings = {
  MAIL_FROM: string
  MAIL_TO: string
  RESEND_API_KEY: string
}

function escapeText(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function buildMail(
  env: MailSettings,
  data: FriendLinkData,
  application: Application,
) {
  const fields = [
    ['申请 ID', application.id],
    ['网站名称', data.name],
    ['网站链接', data.url],
    ['站点类型', data.category],
    ['网站简介', data.description],
    ['联系邮箱', data.email],
    ['Logo 链接', data.logo || '未填写'],
    ['对方友链页面', data.reciprocal || '未填写'],
    ['同意审核用途', '是'],
    ['提交时间', new Date(application.created_at).toISOString()],
  ]
  return {
    from: env.MAIL_FROM,
    to: [env.MAIL_TO],
    subject: '[官网友链申请] ' + data.name,
    reply_to: data.email,
    text: fields
      .map(([key, value]) => key + '：' + value.replace(/\r\n?|\n/g, '\n  '))
      .join('\n'),
    html:
      '<dl>' +
      fields
        .map(
          ([key, value]) =>
            '<dt>' +
            key +
            '</dt><dd>' +
            escapeText(value).replace(/\r\n?|\n/g, '<br>') +
            '</dd>',
        )
        .join('') +
      '</dl>',
  }
}

export async function sendMail(
  env: MailSettings,
  data: FriendLinkData,
  application: Application,
): Promise<{ accepted: boolean; retryAfter?: number }> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    redirect: 'manual',
    headers: {
      Authorization: 'Bearer ' + env.RESEND_API_KEY,
      'Content-Type': 'application/json',
      'Idempotency-Key': 'friend-link/' + application.id,
    },
    body: JSON.stringify(buildMail(env, data, application)),
    signal: AbortSignal.timeout(8000),
  })
  if (response.status === 429) {
    const raw = response.headers.get('Retry-After') ?? ''
    const delay = /^\d+$/.test(raw)
      ? Number(raw)
      : Math.ceil((Date.parse(raw) - Date.now()) / 1000)
    return {
      accepted: false,
      retryAfter: Number.isSafeInteger(delay) && delay > 0 ? delay : 60,
    }
  }
  if (!response.ok) return { accepted: false }
  const body = await response.json<{ id?: unknown }>()
  return { accepted: typeof body?.id === 'string' && Boolean(body.id.trim()) }
}
