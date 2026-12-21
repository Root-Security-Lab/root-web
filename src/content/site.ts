export const site = {
  brand: '根技术与智能安全协会',
  school: '广东技术师范大学',
  slogan: '根技术筑基，智能安全向远',
  nav: [
    {
      label: '关于我们',
      href: '/about/',
      teaser: '学术科技社团，深耕信创与智能安全',
      image: '/media/about-lecture.jpg',
      cta: '认识协会',
    },
    {
      label: '技术方向',
      href: '/tech/',
      teaser: '欧拉 · 麒麟 · 鸿蒙 · Agent · AI 安全',
      image: '/media/activity-share.jpg',
      cta: '看技术线',
    },
    {
      label: '荣誉成果',
      href: '/awards/',
      teaser: '挑战杯一等奖、ISCC、国创赛等代表成绩',
      image: '/media/award-challenge-cup.jpg',
      cta: '浏览荣誉',
    },
    {
      label: '活动动态',
      href: '/activities/',
      teaser: '竞赛攻坚、鲲鹏讲座与社区科普',
      image: '/media/activity-lecture.jpg',
      cta: '看活动',
    },
    {
      label: '组织架构',
      href: '/team/',
      teaser: '会长团、AIGC 部与宣传部',
      image: '/media/join-group.jpg',
      cta: '认识骨干',
    },
    {
      label: '友情链接',
      href: '/links/',
      teaser: '学校、开源社区与产教伙伴入口',
      image: '/media/activity-contest.jpg',
      cta: '查看友链',
    },
  ],
  hero: {
    brand: '根技术与智能安全协会',
    headline: '国产根技术、智能体与 AI 安全',
    primaryCta: { label: '了解协会', href: '/about/' },
    secondaryCta: { label: '技术方向', href: '/tech/' },
  },
  home: {
    footerMark: {
      trigger: '协会徽标，连续按三次打开彩蛋',
      instruction:
        '轻点徽标发短脉冲，按住再松开发长脉冲。键盘用回车发短脉冲，Shift 加回车发长脉冲。',
      short: '短脉冲',
      long: '长脉冲',
      confirm: '回声收到。根系已同步。',
      retry: '信号没对上，正在重播。',
    },
    spotlightTitle: '从竞赛到课堂，把根技术做扎实',
    spotlightLead: '国家级赛场、产业讲座与技术方向，构成协会日常的三条主线。',
    awardsTitle: '荣誉速览',
    awardsLead: '近一年多项国家级与省级荣誉，点击查看完整名录。',
    ctaTitle: '准备好一起做根技术了吗？',
    ctaBody: '竞赛备战、技术分享、科普志愿——从友链认识我们的伙伴生态。',
  },
  about: {
    title: '关于我们',
    body: '根技术与智能安全协会是广东技术师范大学学术科技类社团，骨干以网络空间安全专业学生为主。我们围绕 openEuler、银河麒麟、鸿蒙等国产根技术，以及 AI 安全、智能体与 RAG 等方向开展科研训练与竞赛孵化；并配合广东省信创与网络安全科普教育协会、广师大-华为根技术与产教融合全国样板点，推进技术分享与科普服务。',
    advisor: '阮剑亮（讲师，2024 年 9 月起）',
    image: '/media/about-lecture.jpg',
    faqTitle: '常见咨询',
    faqLead: '招新、竞赛与日常学习的高频问题，点开即可查看。',
    faq: [
      {
        question: '谁可以加入协会？需要什么基础？',
        answer:
          '面向广师大在读同学开放，网络空间安全及相关专业同学尤欢迎。不强制竞赛经验；对国产操作系统、AI 安全或智能体方向有兴趣、愿意持续投入即可。',
      },
      {
        question: '协会日常主要做什么？',
        answer:
          '技术分享与专题研讨、竞赛备战与项目孵化、信创/网络安全科普，以及与产教融合样板点相关的实践协作。节奏以学期活动与赛季备战为主。',
      },
      {
        question: '如何报名竞赛或参与项目？',
        answer:
          '关注协会招新与组队通知，或在活动后向对应方向骨干咨询。具体赛项名额与日程以当季通知为准，建议尽早加入技术交流群以便同步信息。',
      },
      {
        question: '想进一步了解或咨询，怎么联系？',
        answer:
          '可通过「友情链接」页了解学校与开源伙伴入口；招新与咨询渠道以当期招新海报/社群为准。指导老师：阮剑亮（讲师）。',
      },
    ],
  },
  tech: {
    title: '技术方向',
    lead: '三条技术线并行：国产根技术筑基，智能体应用落地，AI 安全守底线。',
    items: [
      {
        id: 'systems',
        title: '国产根技术',
        body: 'openEuler / 银河麒麟部署运维，鸿蒙生态开发应用',
        topics: [
          { label: 'openEuler', detail: '系统部署与运维' },
          { label: '银河麒麟', detail: '系统部署与运维' },
          { label: '鸿蒙生态', detail: '应用开发' },
        ],
      },
      {
        id: 'agents',
        title: '智能体与 AIGC',
        body: 'Agent 工作流、RAG 与工程化落地',
        topics: [
          { label: 'Agent 工作流', detail: '任务拆解与编排' },
          { label: 'RAG', detail: '检索增强生成' },
          { label: '工程化落地', detail: '智能体应用集成' },
        ],
      },
      {
        id: 'security',
        title: 'AI 安全',
        body: '提示词注入、Agent 安全等专题研讨与合法技术交流',
        topics: [
          { label: '提示词注入', detail: '专题研讨' },
          { label: 'Agent 安全', detail: '智能体安全研讨' },
          { label: '技术交流', detail: '在合法范围内开展' },
        ],
      },
    ],
  },
  awards: {
    title: '荣誉成果',
    lead: '近一年在挑战杯、国创赛、ISCC、智能汽车竞赛等赛事中斩获多项国家级与省级荣誉。',
    items: [
      {
        title:
          '第十九届「挑战杯」中国青年科技创新「揭榜挂帅」擂台赛 · 国家级一等奖',
        level: '国家级',
        id: 'challenge-cup',
        year: 2025,
        image: '/media/award-challenge-cup.jpg',
      },
      {
        title: 'ISCC2026 总决赛 · 国家级一等奖',
        level: '国家级',
        id: 'iscc-2026',
        year: 2026,
        image: '/media/award-iscc-fallback.jpg',
      },
      {
        title: '第 21 届全国大学生智能汽车竞赛智慧医疗赛道 · 国家级二等奖',
        level: '国家级',
        id: 'smart-car',
        year: 2026,
        image: '/media/award-smartcar.jpg',
      },
      {
        title: '中国国际大学生创新大赛（2026）省赛「智域云戍」· 省级铜奖',
        level: '省级',
        id: 'zhiyu-yunshu',
        year: 2026,
        image: '/media/award-guochuang.jpg',
      },
      {
        title: '「大湾区杯」粤港澳 AI for Science · 省级二等奖',
        level: '省级',
        id: 'greater-bay-area-cup',
        year: 2025,
        image: '/media/award-gba.png',
      },
    ],
  },
  activities: {
    title: '活动动态',
    lead: '竞赛攻坚、技术讲座、社内分享、科普志愿与基层调研，构成协会日常节奏。',
    items: [
      {
        id: 'competitions',
        title: '竞赛攻坚',
        date: null,
        endDate: null,
        body: '挑战杯揭榜挂帅、国创赛「智域云戍」、麒麟 OS 大赛、「智教模方」在研揭榜等，以赛促学、以赛代练。',
        image: '/media/activity-contest.jpg',
      },
      {
        id: 'kunpeng-ai-migration',
        title: '技术讲座',
        date: '2026-10-29',
        endDate: null,
        body: '华为鲲鹏适配与 AI 迁移技术赋能讲座（科创楼 205，面向全校开放）。',
        image: '/media/activity-lecture.jpg',
      },
      {
        id: 'ai-security-sharing',
        title: '社内分享',
        date: '2026-03-28',
        endDate: null,
        body: 'AI 安全技术分享会——提示词漏洞挖掘，含提示词注入、Agent 安全与信创学习等方向。',
        image: '/media/activity-share.jpg',
      },
      {
        id: 'suiyuan-outreach',
        title: '科普志愿',
        date: '2026-10-13',
        endDate: null,
        body: '「星火·银龄双护课堂」穗园小区免疫健康与防诈科普。',
        // 社区合影含人脸：仅在肖像授权确认后使用 community 原图；当前用讲座现场图占位
        image: '/media/activity-lecture.jpg',
      },
      {
        id: 'school-visits',
        title: '基层调研',
        date: '2026-10-24',
        endDate: '2026-10-25',
        body: '河源维嘉学校、德庆官圩中学走访，把根技术科普触角延伸到县域基层。',
        image: '/media/activity-field.jpg',
      },
    ],
  },
  team: {
    title: '组织架构',
    lead: '2026 年 8 月换届后，协会设会长团、AIGC 部、宣传部。',
    note: '在册约 19 人；2026 届招新进行中。',
    members: [
      { dept: '会长团', role: '会长', name: '谢立人' },
      { dept: '会长团', role: '副会长', name: '陈耀龙' },
      { dept: 'AIGC 部', role: '部长', name: '赵佳仪' },
      { dept: '宣传部', role: '部长', name: '黄尉淇' },
    ],
  },
  links: {
    title: '友情链接',
    headline: '与学校、开源社区与产教伙伴同行',
    body: '以下为协会日常学习、竞赛与科普协作中常参考的公开入口。欢迎相关站点互换友链。',
    application: {
      cta: '申请友链',
      title: '申请友情链接',
      description: '请填写站点资料，带 ',
      requiredHint: ' 为必填项。',
      submit: '提交申请',
      submitHint: '提交后，我们将通过联系邮箱回复审核结果。',
      consent:
        '我同意将上述信息用于友情链接申请审核与联系。联系邮箱仅供协会内部沟通。',
      process: '申请流程',
      processLead: '每份申请都会由协会人工审核。',
      steps: [
        ['填写资料', '提供可访问的网址与联系信息。'],
        ['等待审核', '申请信息将以邮件形式发送给协会。'],
        ['联系与上架', '审核通过后再更新官网友链。'],
      ],
      note: '提交成功表示申请已接收，审核结果以邮件沟通为准。',
      feedback: {
        submitting: {
          title: '正在提交申请',
          description: '请稍候，正在处理您的站点资料。请勿重复提交。',
          detail: '处理中，请耐心等待',
          action: '提交中',
        },
        success: {
          title: '申请已提交',
          description: '我们已收到您的友链申请。请留意联系邮箱，等待人工审核。',
          detail: '申请编号 {id}',
          action: '返回申请表单',
        },
        error: {
          title: '提交失败',
          description:
            '暂时无法发送申请，请检查网络后重试。您的填写内容已保留。',
          detail: '申请内容已保留',
          action: '重新提交',
        },
        rate_limited: {
          title: '请求过于频繁',
          description: '请等待 {seconds} 秒后重试。您的填写内容已保留。',
          detail: '请等待倒计时结束后再提交',
          action: '返回表单',
        },
      },
    },
    items: [
      {
        id: 'school',
        name: '广东技术师范大学',
        blurb: '协会所在学校官网',
        href: 'https://www.gpnu.edu.cn/',
        tag: '学校',
      },
      {
        id: 'openeuler',
        name: 'openEuler',
        blurb: '开放原子开源欧拉社区',
        href: 'https://www.openeuler.org/',
        tag: '开源',
      },
      {
        id: 'kylin',
        name: '银河麒麟',
        blurb: '国产操作系统与信创生态',
        href: 'https://www.kylinos.cn/',
        tag: '开源',
      },
      {
        id: 'harmonyos',
        name: 'HarmonyOS',
        blurb: '鸿蒙操作系统开发者入口',
        href: 'https://developer.huawei.com/consumer/cn/harmonyos/',
        tag: '开源',
      },
      {
        id: 'kunpeng',
        name: '鲲鹏社区',
        blurb: '鲲鹏计算产业与开发者资源',
        href: 'https://www.hikunpeng.com/',
        tag: '产教',
      },
      {
        id: 'openatom',
        name: '开放原子开源基金会',
        blurb: 'openEuler 等开源项目孵化平台',
        href: 'https://www.openatom.org/',
        tag: '开源',
      },
      {
        id: 'expl0rer-ct',
        name: 'Expl0rer.Ct',
        blurb: '网络安全与 CTF 技术博客',
        href: 'https://expl0rer.top/',
        tag: '技术',
      },
    ],
  },
} as const
