import type { ReactNode } from 'react'
import { PublicForm, type PublicFormProps } from '../../components/form'
import { site } from '../../content/site'
import { fields } from './fields'
import './friend-links.css'

const copy = site.links.application
type Props = Pick<
  PublicFormProps,
  | 'initialValues'
  | 'submissionGuard'
  | 'onSubmit'
  | 'onStatusChange'
  | 'previewState'
  | 'previewAction'
  | 'previewId'
  | 'feedback'
> & { children?: ReactNode }

export function FriendLinkApplication({ children, ...props }: Props) {
  return (
    <div className="friend-layout">
      <PublicForm
        formId="friend-link"
        title={copy.title}
        description={
          <>
            {copy.description}
            <span className="form-required">*</span>
            {copy.requiredHint}
          </>
        }
        fields={fields}
        submitLabel={copy.submit}
        submitHint={copy.submitHint}
        timeoutMs={12000}
        timeoutMessage={copy.timeout}
        {...props}
      />
      <aside className="friend-process" aria-label={copy.process}>
        <h2>{copy.process}</h2>
        <p>{copy.processLead}</p>
        <ol>
          {copy.steps.map(([title, text], index) => (
            <li key={title}>
              <span aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                {title}
                <small>{text}</small>
              </div>
            </li>
          ))}
        </ol>
        <p className="friend-note">{copy.note}</p>
        {children}
      </aside>
    </div>
  )
}
