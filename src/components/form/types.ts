import type { ReactNode } from 'react'

export type FormValues = Record<string, string | boolean>

export interface Field {
  name: string
  type: 'text' | 'email' | 'url' | 'select' | 'textarea' | 'checkbox'
  label: string
  group?: string
  required?: boolean
  disabled?: boolean
  half?: boolean
  placeholder?: string
  hint?: string
  options?: readonly string[]
  maxLength?: number
  showCount?: boolean
  validate?: (value: string | boolean, values: FormValues) => string | undefined
}

export type FormResult =
  | { status: 'success'; id: string }
  | { status: 'error'; message?: string; fieldErrors?: Record<string, string> }
  | { status: 'rate_limited'; retryAfter: number; copy?: FeedbackText }

export type FeedbackState = 'submitting' | FormResult['status']
export type FormStatus = 'idle' | 'invalid' | FeedbackState
export type FeedbackText = {
  title: string
  description: string
  detail: string
  action: string
}
export type FeedbackCopy = Record<FeedbackState, FeedbackText>

export interface PublicFormProps {
  formId: string
  title: string
  description: ReactNode
  fields: readonly Field[]
  submitLabel: string
  submitHint?: string
  initialValues?: FormValues
  onSubmit: (
    values: FormValues,
    requestKey: string,
    signal: AbortSignal,
  ) => Promise<FormResult>
  onStatusChange?: (status: FormStatus) => void
  submissionGuard?: { control: ReactNode; validate: () => boolean }
  timeoutMs?: number
  timeoutMessage?: string
  retryReadyMessage?: string
  feedback: FeedbackCopy
  previewState?: FeedbackState
  previewId?: string
  previewRetryAfter?: number
  previewAction?: ReactNode
}
