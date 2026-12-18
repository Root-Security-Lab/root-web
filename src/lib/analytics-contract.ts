/**
 * root-web 官网埋点事件契约 v1.0.1（ROOT-18）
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

export const ANALYTICS_SPEC_VERSION = '1.0.1'

/** 唯一 7 个合法页面路径（normalizePath 的值域，也是 pageview 白名单）。 */
export const PAGE_PATHS = [
  '/',
  '/about/',
  '/tech/',
  '/awards/',
  '/activities/',
  '/team/',
  '/links/',
] as const
export type PagePath = (typeof PAGE_PATHS)[number]

/** 加入协会 CTA：5 个真实源码入口（全站无独立招新表单，本事件为入会/了解意愿代理指标）。 */
export const CTA_IDS = [
  'home_cta_links',
  'home_cta_about',
  'hero_primary_about',
  'nav_links_desktop',
  'nav_links_mobile',
] as const
export type CtaId = (typeof CTA_IDS)[number]
export type CtaDestination = '/links/' | '/about/'

/** 奖项详情：site.ts 的 5 个奖项 ID。 */
export const AWARD_IDS = [
  'challenge-cup',
  'iscc-2026',
  'smart-car',
  'zhiyu-yunshu',
  'greater-bay-area-cup',
] as const
export type AwardId = (typeof AWARD_IDS)[number]
export type AwardEntry = 'awards_page' | 'home_strip'

/** 外链点击：site.ts 的 6 个友链 ID。 */
export const LINK_IDS = [
  'school',
  'openeuler',
  'kylin',
  'harmonyos',
  'kunpeng',
  'openatom',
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

/* ------------------------------------------------------------------ */
/* 分析侧查表常量：仅用于报表解读与终审对账，不进 payload。              */
/* ------------------------------------------------------------------ */

/** placement 由 cta_id 查表映射，不占事件属性配额。 */
export const CTA_PLACEMENT: Record<CtaId, string> = {
  home_cta_links: 'home_cta',
  home_cta_about: 'home_cta',
  hero_primary_about: 'hero',
  nav_links_desktop: 'nav_desktop',
  nav_links_mobile: 'nav_mobile',
}

export const CTA_DESTINATION: Record<CtaId, CtaDestination> = {
  home_cta_links: '/links/',
  home_cta_about: '/about/',
  hero_primary_about: '/about/',
  nav_links_desktop: '/links/',
  nav_links_mobile: '/links/',
}

/** award_title / award_level / award_year 由 award_id 查表映射，不进 payload。 */
export const AWARD_META: Record<
  AwardId,
  { title: string; level: '国家级' | '省级'; year: number }
> = {
  'challenge-cup': {
    title:
      '第十九届「挑战杯」中国青年科技创新「揭榜挂帅」擂台赛 · 国家级一等奖',
    level: '国家级',
    year: 2025,
  },
  'iscc-2026': {
    title: 'ISCC2026 总决赛 · 国家级一等奖',
    level: '国家级',
    year: 2026,
  },
  'smart-car': {
    title: '第 21 届全国大学生智能汽车竞赛智慧医疗赛道 · 国家级二等奖',
    level: '国家级',
    year: 2026,
  },
  'zhiyu-yunshu': {
    title: '中国国际大学生创新大赛（2026）省赛「智域云戍」· 省级铜奖',
    level: '省级',
    year: 2026,
  },
  'greater-bay-area-cup': {
    title: '「大湾区杯」粤港澳 AI for Science · 省级二等奖',
    level: '省级',
    year: 2025,
  },
}

/** link_name / link_tag 由 link_id 查表映射，不进 payload；host 仅主机名。 */
export const LINK_META: Record<
  LinkId,
  { name: string; tag: '学校' | '开源' | '产教'; host: string }
> = {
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
