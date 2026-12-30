import { useEffect, useRef, useState } from 'react'
import { copy } from '../../content/copy'
import type { Field, FormResult, FormValues, PublicFormProps } from './types'

type Errors = Record<string, string>
type Panel = FormResult | { status: 'submitting' } | null

function emptyValues(
  fields: readonly Field[],
  initial?: FormValues,
): FormValues {
  return Object.fromEntries(
    fields.map(({ name, type }) => [
      name,
      initial?.[name] ?? (type === 'checkbox' ? false : ''),
    ]),
  )
}

function validate(field: Field, values: FormValues) {
  if (field.disabled) return
  const raw = values[field.name]
  const error = field.validate?.(raw, values)
  if (error) return error
  const value = typeof raw === 'string' ? raw.trim() : raw
  if (!value) return field.required ? copy.publicForm.required : undefined
  if (typeof value !== 'string') return
  if (field.maxLength && value.length > field.maxLength)
    return copy.publicForm.maxLength
  if (field.type === 'select' && !field.options?.includes(value))
    return copy.publicForm.invalidOption
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    return copy.publicForm.invalidEmail
  if (
    field.type === 'url' &&
    (!/^https?:\/\//i.test(value) || !URL.canParse(value))
  )
    return copy.publicForm.invalidUrl
}

function initialPanel({
  previewState,
  previewId,
  previewRetryAfter,
}: PublicFormProps): Panel {
  switch (previewState) {
    case 'success':
      return { status: 'success', id: previewId ?? 'DEMO-001' }
    case 'rate_limited':
      return { status: 'rate_limited', retryAfter: previewRetryAfter ?? 60 }
    case 'submitting':
      return { status: 'submitting' }
    case 'error':
      return { status: 'error' }
    default:
      return null
  }
}

export function usePublicForm(props: PublicFormProps) {
  const {
    fields,
    onSubmit,
    timeoutMs = 15000,
    timeoutMessage = copy.publicForm.timeout,
  } = props
  const [values, setValues] = useState(() =>
    emptyValues(
      fields,
      props.previewState === 'success' ? undefined : props.initialValues,
    ),
  )
  const [errors, setErrors] = useState<Errors>({})
  const touched = useRef(new Set<string>())
  const submissionErrors = useRef<Errors>({})
  const [panel, setPanel] = useState<Panel>(() => initialPanel(props))
  const [seconds, setSeconds] = useState(() =>
    panel?.status === 'rate_limited' ? panel.retryAfter : 0,
  )
  const [ready, setReady] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const feedbackPanel = useRef<HTMLDivElement>(null)
  const active = useRef<AbortController | null>(null)
  const retry = useRef<{ payload: string; key: string } | null>(null)
  const busy = panel?.status === 'submitting'
  const limited = panel?.status === 'rate_limited'

  // Abort a request if its instance disappears. Never retry automatically.
  useEffect(
    () => () => {
      active.current?.abort()
      active.current = null
    },
    [],
  )

  useEffect(() => {
    if (!panel) return
    feedbackPanel.current?.focus({ preventScroll: true })
    feedbackPanel.current?.scrollIntoView({
      block: 'nearest',
      behavior: 'instant',
    })
    if (panel.status !== 'rate_limited') return
    const container = feedbackPanel.current
    const deadline = Date.now() + panel.retryAfter * 1000
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setSeconds(remaining)
      if (!remaining) {
        window.clearInterval(timer)
        setReady(true)
        setPanel(null)
        if (container?.contains(document.activeElement)) {
          requestAnimationFrame(() =>
            form.current
              ?.querySelector<HTMLButtonElement>('button[type="submit"]')
              ?.focus(),
          )
        }
      }
    }, 250)
    return () => window.clearInterval(timer)
  }, [panel])

  function focusField(name?: string) {
    requestAnimationFrame(() => {
      const element = name
        ? form.current?.elements.namedItem(name)
        : form.current?.querySelector(
            'input:enabled, select:enabled, textarea:enabled',
          )
      if (element instanceof HTMLElement) element.focus()
    })
  }

  function checkTouched(data: FormValues) {
    // Custom validators can depend on any field. Keep unrelated submission
    // errors until their own field changes or the user submits again.
    const issues = { ...submissionErrors.current }
    for (const field of fields) {
      if (!touched.current.has(field.name)) continue
      const problem = validate(field, data)
      if (problem) issues[field.name] = problem
    }
    setErrors(issues)
  }

  function change(field: Field, value: FormValues[string]) {
    const next = { ...values, [field.name]: value }
    setValues(next)
    delete submissionErrors.current[field.name]
    checkTouched(next)
    if (panel?.status === 'error') setPanel(null)
    setReady(false)
  }

  function blur(field: Field) {
    touched.current.add(field.name)
    checkTouched(values)
  }

  function showErrors(issues: Errors) {
    const first = fields.find((f) => !f.disabled && issues[f.name])
    if (!first) return false
    setErrors(issues)
    setPanel(null)
    focusField(first.name)
    return true
  }

  async function submit() {
    if (active.current || busy || limited || panel?.status === 'success') return
    setReady(false)
    submissionErrors.current = {}
    const issues: Errors = {}
    const data: FormValues = {}
    for (const field of fields) {
      if (field.disabled) continue
      touched.current.add(field.name)
      const issue = validate(field, values)
      if (issue) issues[field.name] = issue
      const value = values[field.name]
      data[field.name] = typeof value === 'string' ? value.trim() : value
    }
    if (showErrors(issues)) return
    setErrors({})
    if (props.submissionGuard && !props.submissionGuard.validate()) {
      setPanel(null)
      return
    }
    const controller = new AbortController()
    active.current = controller
    setPanel({ status: 'submitting' })
    const timer = window.setTimeout(() => controller.abort(), timeoutMs)
    try {
      // A lost response can follow a successful send. Reuse the key for unchanged values.
      const payload = JSON.stringify(data)
      if (retry.current?.payload !== payload) {
        retry.current = { payload, key: crypto.randomUUID() }
      }
      const { signal } = controller
      const result = await Promise.race([
        onSubmit(data, retry.current.key, signal),
        new Promise<never>((_, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason), {
            once: true,
          })
        }),
      ])
      if (active.current !== controller) return
      if (
        result.status === 'success' &&
        typeof result.id === 'string' &&
        result.id.trim()
      ) {
        retry.current = null
        touched.current.clear()
        setValues(emptyValues(fields))
        setPanel(result)
      } else if (
        result.status === 'rate_limited' &&
        Number.isFinite(result.retryAfter) &&
        result.retryAfter > 0
      ) {
        const duration = Math.ceil(result.retryAfter)
        setSeconds(duration)
        setPanel({ ...result, retryAfter: duration })
      } else if (result.status === 'error') {
        if (result.fieldErrors && showErrors(result.fieldErrors)) {
          submissionErrors.current = { ...result.fieldErrors }
        } else setPanel(result)
      } else {
        setPanel({ status: 'error' })
      }
    } catch {
      if (active.current === controller) {
        setPanel({
          status: 'error',
          message: controller.signal.aborted ? timeoutMessage : undefined,
        })
      }
    } finally {
      window.clearTimeout(timer)
      if (active.current === controller) active.current = null
    }
  }

  function feedbackAction() {
    if (panel?.status === 'error') void submit()
    if (panel?.status === 'success') {
      setPanel(null)
      focusField()
    }
    if (limited) focusField()
  }

  return {
    form,
    feedbackPanel,
    panel,
    seconds,
    values,
    errors,
    busy,
    limited,
    ready,
    change,
    blur,
    submit,
    feedbackAction,
  }
}
