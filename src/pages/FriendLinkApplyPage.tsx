import { lazy, Suspense, useEffect, useRef, useSyncExternalStore } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useNavigationType } from 'react-router-dom'
import { Seo } from '../components/seo/Seo'
import { site } from '../content/site'
import { applicationPath } from '../features/friend-links/route'

const FriendLinkSection = lazy(async () => ({
  default: (await import('../features/friend-links/FriendLinkSection'))
    .FriendLinkSection,
}))
const subscribe = () => () => {}
const client = () => true
const server = () => false

export function FriendLinkApplyPage({ accessKey }: { accessKey: string }) {
  const copy = site.links.application
  const title = useRef<HTMLHeadingElement>(null)
  const navigation = useNavigationType()
  const hydrated = useSyncExternalStore(subscribe, client, server)
  useEffect(() => {
    if (navigation === 'PUSH') title.current?.focus({ preventScroll: true })
  }, [navigation])

  const loading = <p role="status">{copy.loading}</p>
  return (
    <div className="bg-paper text-ink">
      <Seo
        title={copy.cta}
        description={copy.pageLead}
        path={applicationPath}
        noIndex
      />
      <header className="page-banner border-b border-grid bg-night pt-26 pb-8 text-paper md:pt-30 md:pb-10">
        <div className="container-narrow px-5 md:px-8">
          <Link
            to="/links/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-mist hover:text-fluoro focus-visible:outline-fluoro"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {copy.backToLinks}
          </Link>
          <h1
            ref={title}
            tabIndex={-1}
            className="font-display mt-4 w-fit text-3xl font-bold focus-visible:outline-fluoro md:text-4xl"
          >
            {copy.pageTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-mist">{copy.pageLead}</p>
        </div>
      </header>
      <div className="container-narrow min-h-96 px-5 py-8 md:px-8 md:py-12">
        {hydrated ? (
          <Suspense fallback={loading}>
            <FriendLinkSection accessKey={accessKey} />
          </Suspense>
        ) : (
          loading
        )}
      </div>
    </div>
  )
}
