import { useState } from 'react'
import { friendLinkSchema } from '../shared/friendLink'
import { buildMail } from '../src/features/friend-links/mail'
import { Terminal } from 'lucide-react'
import '../src/index.css'
import { FriendLinkApplication } from '../src/features/friend-links/FriendLinkApplication'
import {
  PublicForm,
  type FeedbackState,
  type FormStatus,
  type FormValues,
  type PublicFormProps,
} from '../src/components/form'
import { site } from '../src/content/site'
import './demo.css'

const states = [
  ['idle', '填写表单'],
  ['submitting', '提交中'],
  ['success', '成功'],
  ['error', '发送失败'],
  ['rate_limited', '请求频繁'],
] as const
const sample = {
  name: '示例开源社团',
  url: 'https://example.org',
  category: '开源社区',
  email: 'contact@example.org',
  description: '一个聚焦开源技术与安全实践的学生技术社团。',
  logo: 'https://example.org/logo.png',
  reciprocal: 'https://example.org/links',
  consent: true,
}
const copy = site.links.application.feedback
const feedback = {
  ...copy,
  success: { ...copy.success, detail: '申请编号 {id} · 模拟数据' },
  rate_limited: { ...copy.rate_limited, detail: '限流等待 · 模拟数据' },
}
const contact: PublicFormProps = {
  formId: 'demo-contact',
  title: '联络表单',
  description: '仅用于验证复用。两份表单分别填写和提交，互不影响。',
  fields: [
    {
      name: 'topic',
      label: '留言主题',
      type: 'text',
      required: true,
      maxLength: 50,
      placeholder: '请输入主题',
    },
    {
      name: 'message',
      label: '留言内容',
      type: 'textarea',
      required: true,
      maxLength: 200,
      showCount: true,
      placeholder: '请使用示例内容',
      validate(value, values) {
        const message = String(value).trim()
        if (message && message === String(values.topic).trim())
          return '留言内容不能与主题相同。'
      },
    },
  ],
  submitLabel: '发送留言',
  feedback: {
    submitting: {
      ...copy.submitting,
      title: '正在提交留言',
      description: '即将完成模拟提交。',
    },
    success: {
      title: '留言已提交',
      description: '这条示例留言不会发送到真实邮箱。',
      detail: '模拟编号 {id}',
      action: '再写一条',
    },
    error: {
      ...copy.error,
      description: '暂时无法提交留言。内容已保留，请稍后重试。',
    },
    rate_limited: feedback.rate_limited,
  },
  onSubmit: async () => ({ status: 'success', id: 'MSG-001' }),
}

function mockMail(values: FormValues, id: string) {
  const mail = buildMail(
    friendLinkSchema.parse(values),
    id,
    new Date().toISOString(),
  )
  return [
    '收件人：审核邮箱（预览已隐藏）',
    '主题：' + mail.subject,
    'Reply-To：' + mail.email,
    '',
    mail.message,
  ].join('\n')
}

export function FriendLinkDemo() {
  const [mode, setMode] = useState<FeedbackState | 'idle'>('idle')
  const [status, setStatus] = useState<FormStatus>('idle')
  const selected = status === 'invalid' ? 'idle' : status
  const [initial, setInitial] = useState<FormValues>()
  const [revision, remount] = useState(0)
  const [mail, setMail] = useState('')
  function show(next: typeof mode, withSample = next !== 'idle') {
    setMode(next)
    setInitial(withSample ? sample : undefined)
    remount((v) => v + 1)
    setMail(next === 'success' ? mockMail(sample, 'DEMO-001') : '')
  }
  const onSubmit: PublicFormProps['onSubmit'] = async (
    values,
    _key,
    signal,
  ) => {
    await new Promise((resolve) => setTimeout(resolve, 750))
    signal.throwIfAborted()
    const id = 'DEMO-' + String(Date.now()).slice(-6)
    setMail(mockMail(values, id))
    return { status: 'success', id }
  }
  return (
    <div className="demo-page">
      <header>
        <div className="demo-wrap">
          <strong>
            <span>
              <Terminal size={19} aria-hidden="true" />
            </span>
            {site.brand}
          </strong>
          <a href="#demo-main">友情链接</a>
        </div>
      </header>
      <div className="demo-hero">
        <div className="demo-wrap">
          <div>
            友情链接　/　<span>申请友链</span>
          </div>
          <h1>与我们建立连接</h1>
          <p>
            欢迎高校社团、开源社区与技术站点交换友情链接，共同建设开放的技术交流生态。
          </p>
        </div>
      </div>
      <main id="demo-main" className="demo-wrap">
        <section className="demo-bar" aria-label="原型状态切换">
          <div>
            <strong>原型交互预览</strong>
            <small>只使用示例资料。所有提交均为模拟，不发送邮件。</small>
          </div>
          <div role="group" aria-label="预览状态">
            {states.map(([value, title]) => (
              <button
                key={value}
                aria-pressed={selected === value}
                type="button"
                onClick={() => show(value)}
              >
                {title}
              </button>
            ))}
          </div>
        </section>
        <FriendLinkApplication
          key={revision}
          feedback={feedback}
          previewState={mode === 'idle' ? undefined : mode}
          initialValues={initial}
          onSubmit={onSubmit}
          onStatusChange={setStatus}
          previewAction={
            <button
              className="form-secondary"
              type="button"
              onClick={() => show('idle', true)}
            >
              填入示例
            </button>
          }
        >
          <details>
            <summary>查看模拟邮件格式</summary>
            <pre>{mail || '点击「成功」或完成模拟提交后显示示例邮件。'}</pre>
          </details>
        </FriendLinkApplication>
        <section className="demo-contact" aria-label="第二个表单示例">
          <PublicForm {...contact} />
        </section>
      </main>
      <footer>{site.brand} · 产品交互原型 V3</footer>
    </div>
  )
}
