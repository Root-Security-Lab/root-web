import {
  lazy,
  Suspense,
  useRef,
  useSyncExternalStore,
  type ComponentType,
} from 'react'
import { ArrowDown } from 'lucide-react'
import { Seo } from '../components/seo/Seo'
import {
  IconHarmonyOS,
  IconKunpeng,
  IconKylin,
  IconOpenAtom,
  IconOpenEuler,
  IconSchool,
} from '../components/icons/BrandWallIcons'
import { IconShield } from '../components/icons/BrandIcons'
import { pageMeta } from '../config/siteMeta'
import { site } from '../content/site'
import { trackOutboundLink } from '../lib/analytics'
import { LINK_IDS, type LinkId } from '../lib/analytics-contract'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { PageShell } from './PageShell'

const FriendLinkSection = lazy(async () => ({
  default: (await import('../features/friend-links/FriendLinkSection'))
    .FriendLinkSection,
}))
const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()
const subscribe = () => () => {}
const client = () => true
const server = () => false

function asLinkId(id: string): LinkId | null {
  return (LINK_IDS as readonly string[]).includes(id) ? (id as LinkId) : null
}

const linkIcons: Record<
  (typeof site.links.items)[number]['id'],
  ComponentType<{ className?: string }>
> = {
  school: IconSchool,
  openeuler: IconOpenEuler,
  kylin: IconKylin,
  harmonyos: IconHarmonyOS,
  kunpeng: IconKunpeng,
  openatom: IconOpenAtom,
  'expl0rer-ct': IconShield,
}

export function LinksPage() {
  const listRef = useRef<HTMLUListElement | null>(null)
  const application = useRef<HTMLElement | null>(null)
  const hydrated = useSyncExternalStore(subscribe, client, server)

  useScrollReveal(listRef, { y: 20, duration: 0.45, stagger: 0.06 })

  return (
    <>
      <Seo
        title={pageMeta.links.title}
        description={pageMeta.links.description}
        path={pageMeta.links.path}
      />
      <PageShell
        kicker="LINKS"
        title={site.links.title}
        lead={site.links.headline}
      >
        <div className="flex flex-wrap items-center justify-between gap-5">
          <p className="max-w-3xl text-base leading-relaxed text-steel md:text-lg">
            {site.links.body}
          </p>
          {accessKey && (
            <a
              href="#friend-application"
              className="btn-press inline-flex min-h-[46px] items-center gap-3 rounded-lg bg-night px-6 py-3 text-[15px] font-bold text-fluoro hover:bg-grid focus-visible:outline-fluoro-deep"
              onClick={() =>
                application.current?.focus({ preventScroll: true })
              }
            >
              {site.links.application.cta}
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          )}
        </div>

        <ul ref={listRef} className="mt-10 grid gap-4 sm:grid-cols-2">
          {site.links.items.map((item) => {
            const Icon = linkIcons[item.id]
            return (
              <li key={item.href} data-reveal-item>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group card-lift flex h-full flex-col rounded-2xl border border-dashed border-mist bg-fluoro-wash/40 px-5 py-5 transition hover:border-fluoro-deep/40 hover:bg-fluoro-wash/70"
                  onClick={() => {
                    const linkId = asLinkId(item.id)
                    if (linkId) trackOutboundLink(linkId, item.href)
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl border border-forest/10 bg-paper text-forest shadow-[0_1px_0_rgba(17,17,17,0.04)]">
                      <Icon className="size-6" />
                    </span>
                    <span className="inline-flex w-fit rounded-full border border-forest/15 bg-paper px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.12em] text-forest">
                      {item.tag}
                    </span>
                  </div>
                  <span className="font-display mt-4 text-xl font-bold text-ink group-hover:text-fluoro-deep">
                    {item.name}
                  </span>
                  <span className="mt-2 flex-1 text-sm leading-relaxed text-steel">
                    {item.blurb}
                  </span>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-fluoro-deep">
                    访问站点
                    <span
                      aria-hidden
                      className="transition group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
        {accessKey && (
          <section
            id="friend-application"
            tabIndex={-1}
            ref={application}
            aria-label={site.links.application.title}
            className="mt-14 min-h-96 border-t border-steel/20 pt-10 focus-visible:outline-fluoro-deep"
          >
            {hydrated && (
              <Suspense fallback={<p role="status">正在加载申请表单…</p>}>
                <FriendLinkSection accessKey={accessKey} />
              </Suspense>
            )}
          </section>
        )}
      </PageShell>
    </>
  )
}
