/** Production origin — override with VITE_SITE_URL when deploying. */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  'https://root-security-lab.github.io/root-web'
).replace(/\/$/, '')

export const siteMeta = {
  siteName: '根技术与智能安全协会',
  school: '广东技术师范大学',
  defaultTitle: '根技术与智能安全协会 | 广东技术师范大学',
  titleTemplate: '%s | 根技术与智能安全协会',
  description:
    '根技术与智能安全协会是广东技术师范大学的学术科技类学生社团，面向国产操作系统、智能体与 AI 安全开展项目实践、科技竞赛、技术分享和社区科普。',
  keywords: [
    '根技术与智能安全协会',
    '广东技术师范大学',
    '信创',
    'openEuler',
    '银河麒麟',
    'HarmonyOS',
    'AI安全',
    '挑战杯',
    '国创赛',
    'ISCC',
  ],
  locale: 'zh_CN',
  ogImage: '/brand/logo-light.webp',
  twitterCard: 'summary_large_image' as const,
}

export const pageMeta = {
  home: {
    title: siteMeta.defaultTitle,
    description: siteMeta.description,
    path: '/',
  },
  about: {
    title: '关于我们',
    description:
      '了解广东技术师范大学根技术与智能安全协会的定位、指导老师与产教融合背景。',
    path: '/about',
  },
  tech: {
    title: '技术方向',
    description:
      '协会技术线：openEuler / 银河麒麟 / 鸿蒙、智能体与 AIGC、AI 安全专题研讨。',
    path: '/tech',
  },
  awards: {
    title: '荣誉成果',
    description:
      '挑战杯揭榜挂帅国家级一等奖、ISCC、国创赛等代表荣誉与证书展示。',
    path: '/awards',
  },
  activities: {
    title: '活动动态',
    description:
      '竞赛攻坚、华为鲲鹏讲座、AI 安全分享、社区科普与基层调研活动回顾。',
    path: '/activities',
  },
  team: {
    title: '组织架构',
    description:
      '指导老师、历届骨干与会长团、研发部、竞赛部、宣传部的职责分工。',
    path: '/team',
  },
  charter: {
    title: '协会章程',
    description:
      '了解根技术与智能安全协会在西校区的国产系统适配、智能体项目和百度飞桨活动，查阅会员权利与协会章程摘要。',
    path: '/charter',
  },
  join: {
    title: '加入我们',
    description:
      '了解如何加入根技术与智能安全协会：面向对象、三条技术方向入门建议、招新流程与常见咨询。',
    path: '/join',
  },
  links: {
    title: '友情链接',
    description:
      '根技术与智能安全协会友情链接：学校、openEuler、银河麒麟、HarmonyOS、鲲鹏社区等伙伴入口。',
    path: '/links',
  },
} as const
