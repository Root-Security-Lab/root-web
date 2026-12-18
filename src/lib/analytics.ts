import { pageMeta, siteMeta } from '../config/siteMeta'
import {
  AWARD_IDS,
  CTA_DESTINATION,
  LINK_META,
  isPagePath,
  normalizePath,
  type AnalyticsEventMap,
  type AnalyticsEventName,
  type AwardEntry,
  type AwardId,
  type CtaId,
  type LinkId,
  type PagePath,
} from './analytics-contract'

type EventData = AnalyticsEventMap[AnalyticsEventName]
type Payload = {
  url: PagePath
  title: string
  referrer: string
  name?: AnalyticsEventName
  data?: EventData
}

declare global {
  interface Window {
    umami?: {
      track: (
        callback: (props: Record<string, unknown>) => Record<string, unknown>,
      ) => unknown
    }
    __ANALYTICS_DEBUG_LOG__?: Array<{ kind: string; payload: Payload }>
  }
}

const enabled = import.meta.env.VITE_ANALYTICS_ENABLED === 'true'
const debug = import.meta.env.VITE_ANALYTICS_DEBUG === 'true'
const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim()
const scriptUrl =
  import.meta.env.VITE_UMAMI_SCRIPT_URL || 'https://cloud.umami.is/script.js'
const allowedHosts = (
  import.meta.env.VITE_ANALYTICS_ALLOWED_HOSTS || 'root-security-lab.github.io'
)
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean)
const allowedBase = (
  import.meta.env.VITE_ANALYTICS_ALLOWED_BASE || '/root-web'
).replace(/\/$/, '')
const TIMEOUT_MS = 8000
const MAX_QUEUE = 100
const CLICK_THROTTLE_MS = 1000

let lastReportedPath: PagePath | null = null
let currentReferrer = ''
let scriptState: 'idle' | 'loading' | 'ready' | 'skipped' = 'idle'
let flushing = false
const pending: Payload[] = []
const clickThrottle = new Map<string, number>()

export function passesHostPathGate(
  hostname: string,
  pathname: string,
): boolean {
  return (
    allowedHosts.includes(hostname) &&
    (pathname === allowedBase || pathname.startsWith(allowedBase + '/'))
  )
}

function canSendNetwork(): boolean {
  return (
    typeof window !== 'undefined' &&
    import.meta.env.PROD &&
    enabled &&
    !debug &&
    Boolean(websiteId) &&
    passesHostPathGate(window.location.hostname, window.location.pathname)
  )
}

function sanitizeReferrer(raw: string): string {
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return ''
    if (url.origin === window.location.origin) {
      const path = normalizePath(url.pathname)
      if (passesHostPathGate(url.hostname, url.pathname) && isPagePath(path)) {
        return url.origin + path
      }
    }
    return url.origin
  } catch {
    return ''
  }
}

function pageTitle(path: PagePath): string {
  const page = Object.values(pageMeta).find(
    (item) => normalizePath(item.path) === path,
  )
  return path === '/' || !page
    ? siteMeta.defaultTitle
    : siteMeta.titleTemplate.replace('%s', page.title)
}

function waitForTrack(result: unknown): Promise<void> {
  return new Promise((resolve) => {
    const timeout = window.setTimeout(resolve, TIMEOUT_MS)
    Promise.resolve(result).then(finish, finish)
    function finish() {
      window.clearTimeout(timeout)
      resolve()
    }
  })
}

async function flushQueue(): Promise<void> {
  if (flushing || scriptState !== 'ready') return
  flushing = true
  try {
    while (pending.length) {
      const payload = pending.shift()!
      if (!canSendNetwork() || !window.umami?.track) continue
      try {
        // Preserve the source page and sanitized referrer captured at trigger time.
        await waitForTrack(
          window.umami.track((props) => ({ ...props, ...payload })),
        )
      } catch {
        // Analytics failures must never interrupt site interaction.
      }
    }
  } finally {
    flushing = false
  }
}

function ensureScript(): void {
  if (scriptState !== 'idle') return
  scriptState = 'loading'
  const script = document.createElement('script')
  script.async = true
  script.src = scriptUrl
  script.dataset.websiteId = websiteId
  script.dataset.autoTrack = 'false'
  script.dataset.excludeSearch = 'true'
  script.dataset.excludeHash = 'true'
  script.dataset.doNotTrack = 'true'
  script.dataset.domains = allowedHosts.join(',')

  const timeout = window.setTimeout(skip, TIMEOUT_MS)
  function skip() {
    window.clearTimeout(timeout)
    scriptState = 'skipped'
    pending.length = 0
    script.remove()
  }

  script.onload = () => {
    if (scriptState !== 'loading') return
    window.clearTimeout(timeout)
    if (!window.umami?.track) {
      skip()
      return
    }
    scriptState = 'ready'
    void flushQueue()
  }
  script.onerror = skip
  document.head.appendChild(script)
}

function report(payload: Payload): void {
  if (typeof window === 'undefined') return
  if (debug) {
    const entry = { kind: payload.name || 'pageview', payload }
    const log = (window.__ANALYTICS_DEBUG_LOG__ ??= [])
    if (log.length >= MAX_QUEUE) log.shift()
    log.push(entry)
    console.info('[analytics:debug]', entry.kind, payload)
    return
  }
  if (!canSendNetwork() || scriptState === 'skipped') return
  if (pending.length >= MAX_QUEUE) return
  pending.push(payload)
  try {
    ensureScript()
  } catch {
    // Browser policies may reject dynamic script insertion synchronously.
    scriptState = 'skipped'
    pending.length = 0
    return
  }
  void flushQueue()
}

function payloadFor(path: PagePath): Payload {
  return { url: path, title: pageTitle(path), referrer: currentReferrer }
}

export function trackPageview(pathname: string): void {
  if (typeof window === 'undefined') return
  const path = normalizePath(pathname)
  if (!isPagePath(path)) {
    lastReportedPath = null
    currentReferrer = ''
    return
  }
  if (lastReportedPath === path) return
  currentReferrer = lastReportedPath
    ? window.location.origin + lastReportedPath
    : sanitizeReferrer(document.referrer)
  lastReportedPath = path
  report(payloadFor(path))
}

function currentPagePath(): PagePath | null {
  if (typeof window === 'undefined') return null
  const path = normalizePath(window.location.pathname)
  return isPagePath(path) ? path : null
}

function trackEvent<K extends AnalyticsEventName>(
  name: K,
  key: string,
  data: AnalyticsEventMap[K],
): void {
  const throttleKey = `${name}|${key}`
  const now = Date.now()
  const last = clickThrottle.get(throttleKey)
  if (last !== undefined && now - last < CLICK_THROTTLE_MS) return
  clickThrottle.set(throttleKey, now)
  report({ ...payloadFor(data.page_path), name, data })
}

export function trackJoinCta(ctaId: CtaId): void {
  const page_path = currentPagePath()
  if (!page_path) return
  trackEvent('join_cta_click', ctaId, {
    page_path,
    cta_id: ctaId,
    destination: CTA_DESTINATION[ctaId],
  })
}

export function trackAwardDetail(awardId: AwardId, entry: AwardEntry): void {
  const page_path = currentPagePath()
  if (!page_path || !AWARD_IDS.includes(awardId)) return
  trackEvent('award_detail_click', `${awardId}|${entry}`, {
    page_path,
    award_id: awardId,
    entry,
  })
}

export function trackOutboundLink(linkId: LinkId, href: string): void {
  const page_path = currentPagePath()
  if (page_path !== '/links/') return
  try {
    const url = new URL(href)
    if (url.protocol !== 'https:' || url.hostname !== LINK_META[linkId].host)
      return
    trackEvent('outbound_link_click', linkId, {
      page_path,
      link_id: linkId,
      destination_host: url.hostname,
    })
  } catch {
    // Ignore malformed links without affecting navigation.
  }
}
