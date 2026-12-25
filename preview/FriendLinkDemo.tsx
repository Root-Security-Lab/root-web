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
import demo from './copy.json' with { type: 'json' }
import './demo.css'

const states = [
  'idle',
  'submitting',
  'success',
  'error',
  'rate_limited',
] as const
const sample = { ...demo.sample, consent: true }
const { application } = site.links
const copy = application.feedback
const feedback = {
  ...copy,
  success: { ...copy.success, detail: demo.successDetail },
  rate_limited: { ...copy.rate_limited, detail: demo.rateLimitedDetail },
}
const contact: PublicFormProps = {
  formId: 'demo-contact',
  title: demo.contact.title,
  description: demo.contact.description,
  fields: [
    {
      ...demo.contact.topic,
      name: 'topic',
      type: 'text',
      required: true,
      maxLength: 50,
    },
    {
      ...demo.contact.message,
      name: 'message',
      type: 'textarea',
      required: true,
      maxLength: 200,
      showCount: true,
      validate(value, values) {
        const message = String(value).trim()
        if (message && message === String(values.topic).trim())
          return demo.contact.duplicateMessage
      },
    },
  ],
  submitLabel: demo.contact.submitLabel,
  feedback: {
    submitting: { ...copy.submitting, ...demo.contact.submitting },
    success: demo.contact.success,
    error: { ...copy.error, description: demo.contact.errorDescription },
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
    demo.mail.recipient,
    demo.mail.subject + mail.subject,
    demo.mail.replyTo + mail.email,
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
      <title>{`${demo.pageTitle} · ${site.brand}`}</title>
      <header>
        <div className="demo-wrap">
          <strong>
            <span>
              <Terminal size={19} aria-hidden="true" />
            </span>
            {site.brand}
          </strong>
          <a href="#demo-main">{site.links.title}</a>
        </div>
      </header>
      <div className="demo-hero">
        <div className="demo-wrap">
          <div>
            {site.links.title}　/　<span>{application.cta}</span>
          </div>
          <h1>{application.pageTitle}</h1>
          <p>{application.pageLead}</p>
        </div>
      </div>
      <main id="demo-main" className="demo-wrap">
        <section className="demo-bar" aria-label={demo.toolbar.label}>
          <div>
            <strong>{demo.toolbar.title}</strong>
            <small>{demo.toolbar.description}</small>
          </div>
          <div role="group" aria-label={demo.toolbar.groupLabel}>
            {states.map((value) => (
              <button
                key={value}
                aria-pressed={selected === value}
                type="button"
                onClick={() => show(value)}
              >
                {demo.toolbar.states[value]}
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
              {demo.fillSample}
            </button>
          }
        >
          <details>
            <summary>{demo.mail.title}</summary>
            <pre>{mail || demo.mail.empty}</pre>
          </details>
        </FriendLinkApplication>
        <section className="demo-contact" aria-label={demo.contact.label}>
          <PublicForm {...contact} />
        </section>
      </main>
      <footer>
        {site.brand} · {demo.footer}
      </footer>
    </div>
  )
}
