import { FriendLinkApplication } from './FriendLinkApplication'
import { submitTo } from './submit'
import { site } from '../../content/site'

export function FriendLinkSection({ endpoint }: { endpoint: string }) {
  const localPreview = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(
    endpoint,
  )
  return (
    <>
      {localPreview && (
        <p className="mb-5 rounded-lg bg-fluoro-wash px-4 py-3 text-sm font-semibold text-ink">
          本机模拟预览，请使用示例资料。提交不会发送真实邮件。
        </p>
      )}
      <FriendLinkApplication
        onSubmit={submitTo(endpoint)}
        feedback={site.links.application.feedback}
      />
    </>
  )
}
