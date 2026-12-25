import { site } from '../content/site'
/**
 * root-web 官网埋点事件契约 v1.1.0（ROOT-18）
 *
 * 源码基线：root-web @ 77dfcfe59bd5ac029ca718247906df11a3808435
 * 平台：Umami（默认 Umami Cloud Hobby；自托管 Umami 与本契约 100% 通用）。
 * 硬红线：
 *   1. 每个自定义事件存储属性 ≤ 3 个（含 page_path）；
 *   2. 页面访问使用 Umami 内置 pageview，严禁另发名为 page_view 的自定义事件；
 *   3. 严禁 umami.identify / data-distinct-id / 任何 session data；
 *   4. 事件名、属性名、枚举值必须与本文件字节级一致，禁止私自改名。
 *
 * Stage 4 修补：normalizePath 剥离 basename 时使用路径段边界匹配
 * （`p === BASE || p.startsWith(BASE + '/')`），避免误匹配 `/root-web-preview/`。
 */

export const ANALYTICS_SPEC_VERSION = '1.1.0'

/** 唯一 9 个合法页面路径（normalizePath 的值域，也是 pageview 白名单）。 */
export const PAGE_PATHS = [
  '/',
  '/about/',
  '/tech/',
  '/awards/',
  '/activities/',
  '/team/',
  '/join/',
  '/charter/',
  '/links/',
] as const
export type PagePath = (typeof PAGE_PATHS)[number]

/** 加入协会 CTA：8 个真实源码入口（全站无独立招新表单，本事件为入会/了解意愿代理指标）。 */
export const CTA_IDS = [
  'home_cta_join',
  'nav_join_desktop',
  'nav_join_mobile',
  'home_cta_links',
  'home_cta_about',
  'hero_primary_about',
  'nav_links_desktop',
  'nav_links_mobile',
] as const
export type CtaId = (typeof CTA_IDS)[number]
export type CtaDestination = '/join/' | '/links/' | '/about/'

/** 奖项详情：site.ts 的 18 个奖项 ID。 */
export const AWARD_IDS = [
  'challenge-cup',
  'iscc-2026',
  'smart-car',
  'zhiyu-yunshu',
  'greater-bay-area-cup',
  'ciscn-2026',
  'cumcm-2024',
  'gba-2024',
  'guochuang-2024',
  '51mcm-2024',
  'huashubei-2024',
  'baidu-llm-2023',
  'apmcm-2023',
  'huashubei-2023',
  '51mcm-2023',
  'science-communication-2024',
  'lanqiao-python',
  'huashubei-2025',
] as const
export type AwardId = (typeof AWARD_IDS)[number]
export type AwardEntry = 'awards_page' | 'home_strip'

export function asAwardId(id: string): AwardId | null {
  return (AWARD_IDS as readonly string[]).includes(id) ? (id as AwardId) : null
}

/** 外链点击：site.ts 的 8 个友链 ID。 */
export const LINK_IDS = [
  'school',
  'openeuler',
  'kylin',
  'harmonyos',
  'kunpeng',
  'openatom',
  'expl0rer-ct',
  'moyuan',
] as const
export type LinkId = (typeof LINK_IDS)[number]

/** 事件名 → 属性契约（每个事件恰好 3 个属性，含公共属性 page_path）。 */
export interface AnalyticsEventMap {
  join_cta_click: {
    page_path: PagePath
    cta_id: CtaId
    destination: CtaDestination
  }
  award_detail_click: {
    page_path: PagePath
    award_id: AwardId
    entry: AwardEntry
  }
  outbound_link_click: {
    page_path: PagePath
    link_id: LinkId
    /** 仅主机名（new URL(href).hostname），如 www.gpnu.edu.cn；严禁含路径与 query。 */
    destination_host: string
  }
}

export type AnalyticsEventName = keyof AnalyticsEventMap

/** 自定义事件上报函数：内部经三层闸门 + 节流后调用 umami.track(name, data)。 */
export type TrackEventFn = <K extends AnalyticsEventName>(
  name: K,
  data: AnalyticsEventMap[K],
) => void

/** 内置 pageview 上报函数：内部 umami.track(props => ({ ...props, url: path }))，受防重规则约束。 */
export type TrackPageviewFn = (path: PagePath) => void

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

/**
 * 路径归一化（参见 .agents/rules/icc-analytics.md）：
 * 剥离 basename 前缀（生产 /root-web）→ 剥离 query/hash → 根路径 '/' → 其余页面保留尾斜杠。
 */
export function normalizePath(pathname: string): string {
  let p = pathname.split('?')[0].split('#')[0]
  if (BASE && (p === BASE || p.startsWith(BASE + '/'))) {
    p = p.slice(BASE.length)
  }
  if (p === '' || p === '/') return '/'
  return p.endsWith('/') ? p : p + '/'
}

export function isPagePath(path: string): path is PagePath {
  return (PAGE_PATHS as readonly string[]).includes(path)
}

export function asLinkId(id: string): LinkId | null {
  return (LINK_IDS as readonly string[]).includes(id) ? (id as LinkId) : null
}

/* ------------------------------------------------------------------ */
/* 分析侧查表常量：仅用于报表解读与终审对账，不进 payload。              */
/* ------------------------------------------------------------------ */

/** placement 由 cta_id 查表映射，不占事件属性配额。 */
export const CTA_PLACEMENT: Record<CtaId, string> = {
  home_cta_join: 'home_cta',
  nav_join_desktop: 'nav_desktop',
  nav_join_mobile: 'nav_mobile',
  home_cta_links: 'home_cta',
  home_cta_about: 'home_cta',
  hero_primary_about: 'hero',
  nav_links_desktop: 'nav_desktop',
  nav_links_mobile: 'nav_mobile',
}

export const CTA_DESTINATION: Record<CtaId, CtaDestination> = {
  home_cta_join: '/join/',
  nav_join_desktop: '/join/',
  nav_join_mobile: '/join/',
  home_cta_links: '/links/',
  home_cta_about: '/about/',
  hero_primary_about: '/about/',
  nav_links_desktop: '/links/',
  nav_links_mobile: '/links/',
}

/** award_title / award_level / award_year 由 award_id 查表映射，不进 payload。 */
type Award = (typeof site.awards.items)[number]
export const AWARD_META = Object.fromEntries(
  site.awards.items.map(({ id, title, level, year }) => [
    id,
    { title, level, year },
  ]),
) as Record<AwardId, Pick<Award, 'title' | 'year' | 'level'>>

/** link_name / link_tag 由 link_id 查表映射，不进 payload；host 仅主机名。 */
export const LINK_META: Record<
  LinkId,
  { name: string; tag: '学校' | '开源' | '产教' | '技术'; host: string }
> = {
  'expl0rer-ct': { name: 'Expl0rer.Ct', tag: '技术', host: 'expl0rer.top' },
  moyuan: {
    name: "Moyuan's website",
    tag: '技术',
    host: 'moyuan10086.github.io',
  },
  school: { name: '广东技术师范大学', tag: '学校', host: 'www.gpnu.edu.cn' },
  openeuler: { name: 'openEuler', tag: '开源', host: 'www.openeuler.org' },
  kylin: { name: '银河麒麟', tag: '开源', host: 'www.kylinos.cn' },
  harmonyos: { name: 'HarmonyOS', tag: '开源', host: 'developer.huawei.com' },
  kunpeng: { name: '鲲鹏社区', tag: '产教', host: 'www.hikunpeng.com' },
  openatom: {
    name: '开放原子开源基金会',
    tag: '开源',
    host: 'www.openatom.org',
  },
}
