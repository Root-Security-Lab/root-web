/** Production origin — override with VITE_SITE_URL when deploying. */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || 'https://root-security-lab.github.io/root-web'
).replace(/\/$/, '')

export const siteMeta = {
  siteName: '根技术与智能安全协会',
  school: '广东技术师范大学',
  defaultTitle: '根技术与智能安全协会 | 广东技术师范大学',
  titleTemplate: '%s | 根技术与智能安全协会',
  description:
    '广东技术师范大学根技术与智能安全协会，聚焦国产操作系统、人工智能安全与信创产教融合，以赛促学、以用育人。',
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
    description: '会长团、AIGC 部与宣传部骨干成员介绍；2026 届招新进行中。',
    path: '/team',
  },
  links: {
    title: '友情链接',
    description:
      '根技术与智能安全协会友情链接：学校、openEuler、银河麒麟、HarmonyOS、鲲鹏社区等伙伴入口。',
    path: '/links',
  },
} as const
