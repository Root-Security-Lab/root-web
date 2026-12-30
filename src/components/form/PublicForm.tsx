import { useEffect, useId, useSyncExternalStore } from 'react'
import {
  ArrowRight,
  CircleCheck,
  CircleX,
  Clock,
  LoaderCircle,
} from 'lucide-react'
import { copy as localeCopy } from '../../content/copy'
import { usePublicForm } from './usePublicForm'
import type { Field, FormValues, PublicFormProps } from './types'
import './form.css'

const icons = {
  submitting: LoaderCircle,
  success: CircleCheck,
  error: CircleX,
  rate_limited: Clock,
}

// The static HTML must not submit form values to the current URL before hydration.
const subscribe = () => () => {}
const client = () => true
const server = () => false

interface ControlProps {
  id: string
  field: Field
  value: FormValues[string]
  error?: string
  change: (value: FormValues[string]) => void
  blur: () => void
}

function Control({ id, field, value, error, change, blur }: ControlProps) {
  const {
    type,
    label,
    hint,
    required,
    disabled,
    name,
    placeholder,
    maxLength,
    showCount,
  } = field
  const stringValue = typeof value === 'string' ? value : ''
  const attributes = {
    id,
    name,
    required,
    disabled,
    'aria-invalid': Boolean(error),
    'aria-describedby': [
      hint && id + '-hint',
      showCount && id + '-count',
      id + '-error',
    ]
      .filter(Boolean)
      .join(' '),
    onBlur: blur,
  }
  const labelContent = (
    <>
      {label}
      {required && (
        <span aria-hidden="true" className="form-required">
          {' '}
          *
        </span>
      )}
    </>
  )
  const inputProps = {
    ...attributes,
    value: stringValue,
    placeholder,
    onChange: (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => change(e.currentTarget.value),
  }

  return (
    <>
      {field.group && <h3 className="form-group-title">{field.group}</h3>}
      <div className={field.half ? 'form-field form-half' : 'form-field'}>
        {type === 'checkbox' ? (
          <label htmlFor={id} className="form-consent">
            <input
              {...attributes}
              type="checkbox"
              checked={value === true}
              onChange={(event) => change(event.currentTarget.checked)}
            />
            <span>{labelContent}</span>
          </label>
        ) : (
          <>
            <label htmlFor={id}>{labelContent}</label>
            {type === 'select' ? (
              <select {...inputProps}>
                <option value="">
                  {placeholder ?? localeCopy.publicForm.selectPlaceholder}
                </option>
                {field.options?.map((option) => (
                  <option value={option} key={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : type === 'textarea' ? (
              <textarea {...inputProps} />
            ) : (
              <input {...inputProps} type={type} />
            )}
          </>
        )}
        {(hint || showCount) && (
          <div className="form-hints">
            {hint && <span id={id + '-hint'}>{hint}</span>}
            {showCount && (
              <span id={id + '-count'}>
                {stringValue.length}
                {maxLength ? ' / ' + maxLength : ''}
              </span>
            )}
          </div>
        )}
        <p id={id + '-error'} className="error-text" aria-live="polite">
          {error}
        </p>
      </div>
    </>
  )
}

export function PublicForm(props: PublicFormProps) {
  const {
    formId,
    title,
    description,
    fields,
    submitLabel,
    submitHint,
    feedback,
    previewAction,
    onStatusChange,
  } = props
  const instance = useId()
  const prefix = formId + '-' + instance
  const hydrated = useSyncExternalStore(subscribe, client, server)
  const state = usePublicForm(props)
  const { panel, values, errors, seconds, busy, limited } = state
  const status =
    panel?.status ?? (Object.keys(errors).length ? 'invalid' : 'idle')
  useEffect(() => {
    onStatusChange?.(status)
  }, [onStatusChange, status])
  const copy =
    panel?.status === 'rate_limited' && panel.copy
      ? panel.copy
      : panel && feedback[panel.status]
  const Icon = panel && icons[panel.status]
  const format = (text: string) =>
    text
      .replaceAll('{seconds}', String(seconds))
      .replaceAll('{id}', panel?.status === 'success' ? panel.id : '')
  const message =
    panel?.status === 'error' && panel.message
      ? panel.message
      : copy
        ? format(copy.description)
        : ''

  return (
    <div className="public-form" data-form-id={formId} data-state={status}>
      {panel && copy && Icon && (
        <div
          className="form-feedback"
          ref={state.feedbackPanel}
          data-state={panel.status}
          role="group"
          tabIndex={-1}
          aria-labelledby={prefix + '-result'}
          aria-describedby={prefix + '-message ' + prefix + '-detail'}
        >
          <span className="icon">
            <Icon aria-hidden="true" size={30} strokeWidth={1.8} />
          </span>
          <h2 id={prefix + '-result'}>{copy.title}</h2>
          <p id={prefix + '-message'}>{message}</p>
          <span className="ref" id={prefix + '-detail'}>
            {format(copy.detail)}
          </span>
          <div className="actions">
            <button
              type="button"
              className={
                panel.status === 'error' ? 'form-primary' : 'form-secondary'
              }
              disabled={busy}
              onClick={state.feedbackAction}
            >
              {format(copy.action)}
            </button>
          </div>
        </div>
      )}
      <span className="sr-only" role="status" aria-atomic="true">
        {state.ready
          ? (props.retryReadyMessage ?? localeCopy.publicForm.retryReady)
          : copy?.title}
      </span>
      {panel?.status !== 'success' && (
        <form
          id={formId}
          ref={state.form}
          autoComplete="off"
          noValidate
          method="post"
          aria-labelledby={prefix + '-title'}
          aria-busy={busy}
          onSubmit={(event) => {
            event.preventDefault()
            void state.submit()
          }}
        >
          <div className="form-title">
            <div>
              <h2 id={prefix + '-title'}>{title}</h2>
              <p>{description}</p>
            </div>
            {previewAction}
          </div>
          {(limited || panel?.status === 'error') && (
            <div className="form-alert" role={limited ? undefined : 'alert'}>
              {message}
            </div>
          )}
          <fieldset disabled={!hydrated || busy} className="form-controls">
            {fields.map((field, index) => (
              <Control
                key={field.name}
                field={field}
                id={prefix + '-field-' + index}
                value={values[field.name]}
                error={errors[field.name]}
                change={(value) => state.change(field, value)}
                blur={() => state.blur(field)}
              />
            ))}
            {props.submissionGuard?.control}
            <div className="form-submit">
              <button
                className="form-primary"
                type="submit"
                disabled={busy || limited || !hydrated}
              >
                {busy ? (
                  <>
                    <LoaderCircle size={17} aria-hidden="true" />{' '}
                    {feedback.submitting.action}…
                  </>
                ) : limited ? (
                  format(localeCopy.publicForm.retryCountdown)
                ) : (
                  <>
                    {submitLabel} <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>
              {submitHint && <span>{submitHint}</span>}
            </div>
          </fieldset>
        </form>
      )}
    </div>
  )
}
