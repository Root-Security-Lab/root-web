import { useRef } from 'react'
import { FriendLinkApplication } from './FriendLinkApplication'
import { FriendCaptcha } from './FriendCaptcha'
import type { CaptchaHandle } from './types'
import { submitApplication } from './submit'
import { site } from '../../content/site'

export function FriendLinkSection({ accessKey }: { accessKey: string }) {
  const captcha = useRef<CaptchaHandle>(null)
  const copy = site.links.application
  return (
    <FriendLinkApplication
      feedback={copy.feedback}
      submissionGuard={{
        control: <FriendCaptcha ref={captcha} />,
        validate() {
          if (captcha.current?.getToken()) return true
          captcha.current?.focus()
          return false
        },
      }}
      onSubmit={async (values, key, signal) => {
        const widget = captcha.current
        const token = widget?.getToken()
        if (!widget || !token) return { status: 'error' }
        try {
          return await submitApplication(
            values,
            key,
            signal,
            accessKey,
            token,
            copy.quota,
          )
        } finally {
          // Every attempt, including an ambiguous timeout, consumes the challenge.
          if (captcha.current === widget) widget.reset()
        }
      }}
    />
  )
}
